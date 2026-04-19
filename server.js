const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;

// Aktive Sessions: code -> sessionState
const sessions = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function createSession() {
  let code;
  do { code = generateCode(); } while (sessions.has(code));
  const session = {
    code,
    cards: [],
    roundActive: false,
    current: null,
    currentTeam: 1,
    scores: { 1: 0, 2: 0 },
    roundScores: { 1: 0, 2: 0 },
    guessed: [],
    skips: 0,
    maxSkips: 3,
    remaining: 60,
    roundTime: 60,
    teamNames: { 1: 'Team 1', 2: 'Team 2' },
    roundMode: 'explain',
    timerInterval: null,
    host: null,
    controllers: new Set()
  };
  sessions.set(code, session);
  // Session nach 4 Stunden automatisch löschen
  setTimeout(() => {
    clearInterval(session.timerInterval);
    sessions.delete(code);
  }, 4 * 60 * 60 * 1000);
  return session;
}

function broadcast(session, target, msg) {
  const str = JSON.stringify(msg);
  if (target === 'host' && session.host && session.host.readyState === 1) {
    session.host.send(str);
  }
  if (target === 'controllers') {
    session.controllers.forEach(ws => { if (ws.readyState === 1) ws.send(str); });
  }
  if (target === 'all') {
    if (session.host && session.host.readyState === 1) session.host.send(str);
    session.controllers.forEach(ws => { if (ws.readyState === 1) ws.send(str); });
  }
}

function pickNext(session) {
  if (session.cards.length === 0) {
    // Keine Karten mehr – Runde beenden und alle benachrichtigen
    session.current = null;
    broadcast(session, 'all', { type: 'noCards' });
    endRound(session);
    return;
  }
  const idx = Math.floor(Math.random() * session.cards.length);
  session.current = session.cards[idx];
}

function endRound(session) {
  clearInterval(session.timerInterval);
  session.timerInterval = null;
  session.roundActive = false;

  // Aktuelle Karte auch aus dem Deck entfernen
  if (session.current) {
    session.cards = session.cards.filter(c => c.term !== session.current.term);
  }

  session.scores[1] += session.roundScores[1];
  session.scores[2] += session.roundScores[2];
  session.roundMode = Math.random() > 0.5 ? 'explain' : 'draw';
  const prevTeam = session.currentTeam;
  session.currentTeam = session.currentTeam === 1 ? 2 : 1;

  broadcast(session, 'all', {
    type: 'roundEnd',
    scores: session.scores,
    roundScores: session.roundScores,
    teamNames: session.teamNames,
    nextTeam: session.currentTeam,
    nextMode: session.roundMode,
    prevTeam
  });

  session.roundScores = { 1: 0, 2: 0 };
  session.guessed = [];
  session.skips = 0;
  session.current = null;
}

function sendFullState(ws, session) {
  ws.send(JSON.stringify({
    type: 'fullState',
    roundActive: session.roundActive,
    current: session.current,
    currentTeam: session.currentTeam,
    scores: session.scores,
    roundScores: session.roundScores,
    teamNames: session.teamNames,
    remaining: session.remaining,
    skips: session.skips,
    maxSkips: session.maxSkips,
    roundMode: session.roundMode,
    guessed: session.guessed,
    code: session.code
  }));
}

// HTTP Server
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost`);
  let filePath;

  if (url.pathname === '/' || url.pathname === '/host') {
    filePath = path.join(__dirname, 'public', 'host.html');
  } else if (url.pathname === '/controller') {
    filePath = path.join(__dirname, 'public', 'controller.html');
  } else {
    filePath = path.join(__dirname, 'public', url.pathname);
  }

  const ext = path.extname(filePath);
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[ext] || 'text/plain' });
    res.end(data);
  });
});

// WebSocket Server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const role = url.searchParams.get('role');
  const code = url.searchParams.get('code');

  // Host erstellt neue Session
  if (role === 'host') {
    const session = createSession();
    session.host = ws;
    ws.session = session;
    ws.role = 'host';
    sendFullState(ws, session);

    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }
      const s = ws.session;
      if (!s) return;

      if (msg.type === 'setCards') {
        s.cards = msg.cards;
      }

      if (msg.type === 'setSettings') {
        if (msg.teamNames) s.teamNames = msg.teamNames;
        if (msg.maxSkips) s.maxSkips = parseInt(msg.maxSkips);
        if (msg.roundTime) { s.roundTime = parseInt(msg.roundTime); s.remaining = parseInt(msg.roundTime); }
        broadcast(s, 'all', { type: 'settings', teamNames: s.teamNames, maxSkips: s.maxSkips, roundTime: s.roundTime });
      }

      if (msg.type === 'startRound') {
        if (!s.cards.length) return;
        s.roundActive = true;
        s.skips = 0;
        s.guessed = [];
        s.roundScores = { 1: 0, 2: 0 };
        s.remaining = s.roundTime;
        pickNext(s);
        clearInterval(s.timerInterval);
        s.timerInterval = setInterval(() => {
          s.remaining--;
          broadcast(s, 'all', { type: 'tick', remaining: s.remaining });
          if (s.remaining <= 0) endRound(s);
        }, 1000);
        broadcast(s, 'all', {
          type: 'roundStart',
          currentTeam: s.currentTeam,
          teamNames: s.teamNames,
          remaining: s.remaining,
          maxSkips: s.maxSkips,
          current: s.current,
          roundMode: s.roundMode
        });
      }

      if (msg.type === 'endRound') {
        endRound(s);
      }
    });

    ws.on('close', () => {
      if (ws.session) {
        clearInterval(ws.session.timerInterval);
        broadcast(ws.session, 'controllers', { type: 'hostLeft' });
      }
    });
    return;
  }

  // Controller tritt Session bei
  if (role === 'controller' && code) {
    const session = sessions.get(code.toUpperCase());
    if (!session) {
      ws.send(JSON.stringify({ type: 'error', message: 'Session nicht gefunden. Prüfe den Code.' }));
      ws.close();
      return;
    }
    session.controllers.add(ws);
    ws.session = session;
    ws.role = 'controller';
    sendFullState(ws, session);

    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }
      const s = ws.session;
      if (!s) return;

      if (msg.type === 'nextCard') {
        if (!s.roundActive || !s.current) return;
        s.cards = s.cards.filter(c => c.term !== s.current.term);
        s.skips++;
        pickNext(s);
        broadcast(s, 'all', {
          type: 'cardUpdate',
          current: s.current,
          skips: s.skips,
          maxSkips: s.maxSkips,
          cardsLeft: s.cards.length
        });
      }

      if (msg.type === 'guessed') {
        if (!s.roundActive || !s.current) return;
        s.guessed.push(s.current.term);
        s.roundScores[s.currentTeam]++;
        s.cards = s.cards.filter(c => c.term !== s.current.term);
        pickNext(s);
        broadcast(s, 'all', {
          type: 'cardUpdate',
          current: s.current,
          guessedCount: s.guessed.length,
          roundScores: s.roundScores,
          cardsLeft: s.cards.length,
          skips: s.skips
        });
      }
    });

    ws.on('close', () => {
      if (ws.session) ws.session.controllers.delete(ws);
    });
    return;
  }

  ws.send(JSON.stringify({ type: 'error', message: 'Ungültige Verbindung.' }));
  ws.close();
});

server.listen(PORT, () => {
  console.log(`✅ Tabu-Server läuft auf Port ${PORT}`);
});
