const crypto = require('crypto');
const { WebSocketServer, WebSocket } = require('ws');
const quizService = require('./quiz-service');
const { resolveCategoryId } = require('./quiz-data');

const ROOM_EXPIRY_MS = 2 * 60 * 60 * 1000;
const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[crypto.randomInt(0, chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `QZ${crypto.randomInt(1000, 9999)}`;
}

// Cleanup expired/stale rooms every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > ROOM_EXPIRY_MS) {
      if (room.timerHandle) clearTimeout(room.timerHandle);
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000).unref();

function sanitizeRoomState(room) {
  const currentQ = room.status === 'active' && room.questions[room.currentIndex]
    ? {
        index: room.currentIndex + 1,
        id: room.questions[room.currentIndex].id,
        category: room.questions[room.currentIndex].category,
        subject: room.questions[room.currentIndex].subject,
        topic: room.questions[room.currentIndex].topic || '',
        question: room.questions[room.currentIndex].question,
        options: room.questions[room.currentIndex].options,
        difficulty: room.questions[room.currentIndex].difficulty,
        ...(room.questions[room.currentIndex].imageUrl ? { imageUrl: room.questions[room.currentIndex].imageUrl } : {}),
        ...(room.questions[room.currentIndex].visualType ? { visualType: room.questions[room.currentIndex].visualType } : {}),
        ...(room.questions[room.currentIndex].visualKey ? { visualKey: room.questions[room.currentIndex].visualKey } : {}),
        ...(room.questions[room.currentIndex].memorySequence ? { memorySequence: room.questions[room.currentIndex].memorySequence } : {})
      }
    : null;

  const players = Array.from(room.players.values())
    .map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.id === room.hostPlayerId,
      connected: p.connected,
      score: p.score,
      correctCount: p.correctCount,
      answeredCount: p.answeredCount,
      answeredCurrent: Boolean(room.currentAnswers[p.id] !== undefined)
    }))
    .sort((a, b) => (b.score - a.score) || (b.correctCount - a.correctCount));

  return {
    code: room.code,
    hostPlayerId: room.hostPlayerId,
    hostName: room.hostName,
    category: room.category,
    venueId: room.venueId,
    questionCount: room.questions.length,
    secondsPerQuestion: room.secondsPerQuestion,
    status: room.status,
    phase: room.phase, // 'waiting' | 'question' | 'reveal' | 'finished'
    currentIndex: room.currentIndex,
    questionStartedAt: room.questionStartedAt,
    questionDeadlineAt: room.questionDeadlineAt,
    currentQuestion: currentQ,
    lastReveal: room.phase === 'reveal' ? room.lastReveal : null,
    players
  };
}

function broadcastRoom(room, type = 'room:state', extraPayload = null) {
  const msg = JSON.stringify({
    type,
    room: sanitizeRoomState(room),
    ...(extraPayload || {})
  });
  for (const client of room.sockets) {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(msg);
      } catch (e) {}
    }
  }
}

function revealCurrentQuestion(room) {
  if (room.status !== 'active' || room.phase !== 'question') return;
  if (room.timerHandle) {
    clearTimeout(room.timerHandle);
    room.timerHandle = null;
  }

  const q = room.questions[room.currentIndex];
  if (!q) return;

  room.phase = 'reveal';
  room.lastReveal = {
    questionId: q.id,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation
  };

  broadcastRoom(room, 'question:reveal');

  // Auto advance after 3.5 seconds reveal window
  room.timerHandle = setTimeout(() => {
    advanceOrFinish(room);
  }, 3500);
}

function advanceOrFinish(room) {
  if (room.timerHandle) {
    clearTimeout(room.timerHandle);
    room.timerHandle = null;
  }

  const nextIdx = room.currentIndex + 1;
  if (nextIdx >= room.questions.length) {
    room.status = 'finished';
    room.phase = 'finished';
    room.lastReveal = null;

    if (!room.recordedResult) {
      room.recordedResult = true;
      const summaryPlayers = Array.from(room.players.values()).map((p) => ({
        id: p.id,
        uid: p.uid || null,
        name: p.name,
        score: p.score,
        correctCount: p.correctCount,
        answeredCount: p.answeredCount,
        totalQuestions: room.questions.length
      }));
      quizService.recordVerifiedMultiplayerMatch({
        roomCode: room.code,
        category: room.category,
        venueId: room.venueId,
        players: summaryPlayers,
        startedAt: room.startedAt || room.createdAt
      });
    }

    broadcastRoom(room, 'match:finished');
    return;
  }

  room.currentIndex = nextIdx;
  room.phase = 'question';
  room.currentAnswers = {};
  room.lastReveal = null;
  room.questionStartedAt = Date.now();
  room.questionDeadlineAt = room.questionStartedAt + (room.secondsPerQuestion * 1000);

  broadcastRoom(room, 'question:start');

  room.timerHandle = setTimeout(() => {
    revealCurrentQuestion(room);
  }, room.secondsPerQuestion * 1000);
}

function startRoomMatch(room) {
  if (room.status !== 'lobby') return;
  room.status = 'active';
  room.startedAt = Date.now();
  room.currentIndex = -1;
  advanceOrFinish(room);
}

// REST: Create Multiplayer Room
async function createRoomEndpoint(req, res) {
  try {
    const decodedUser = await quizService.verifyFirebaseIdToken(req);
    const body = req.body || {};
    const store = quizService.readStore();

    const category = body.category === 'all' ? 'all' : resolveCategoryId(body.category || 'fun-entertainment');
    const classLevel = Number(body.classLevel) || 8;
    const subject = quizService.sanitizeText(body.subject || 'all', 80);
    const difficulty = quizService.sanitizeText(body.difficulty || 'all', 16);
    const venueId = body.venueId ? quizService.sanitizeText(body.venueId, 64) : null;
    const count = Math.max(5, Math.min(20, Number(body.count) || 10));
    const secondsPerQuestion = Math.max(10, Math.min(45, Number(body.secondsPerQuestion) || Number(store.settings?.timers?.multiplayer) || 20));
    const hostName = quizService.sanitizeText(body.hostName || decodedUser?.displayName || 'Host Player', 50) || 'Host Player';
    const hostPlayerId = quizService.sanitizeText(body.playerId || '', 64) || `p_${crypto.randomBytes(4).toString('hex')}`;

    const pool = quizService.buildQuestionPool(store, {
      category,
      classLevel: category === 'education' ? classLevel : undefined,
      subject,
      difficulty,
      mode: 'multiplayer',
      venueId
    });

    if (pool.length === 0) {
      return res.status(404).json({ ok: false, error: 'No questions available for the selected arena and filters.' });
    }

    const questions = quizService.shuffleArray(pool).slice(0, Math.min(count, pool.length));
    const code = generateRoomCode();

    const room = {
      code,
      hostPlayerId,
      hostName,
      category,
      venueId,
      questions,
      secondsPerQuestion,
      status: 'lobby',
      phase: 'waiting',
      currentIndex: 0,
      questionStartedAt: null,
      questionDeadlineAt: null,
      currentAnswers: {},
      lastReveal: null,
      players: new Map(),
      sockets: new Set(),
      timerHandle: null,
      recordedResult: false,
      createdAt: Date.now(),
      startedAt: null
    };

    room.players.set(hostPlayerId, {
      id: hostPlayerId,
      uid: decodedUser?.uid || null,
      name: hostName,
      connected: false,
      score: 0,
      correctCount: 0,
      answeredCount: 0
    });

    rooms.set(code, room);

    return res.status(201).json({
      ok: true,
      roomCode: code,
      hostPlayerId,
      room: sanitizeRoomState(room)
    });
  } catch (err) {
    console.error('[Create Multiplayer Room Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to create multiplayer room.' });
  }
}

function getRoomEndpoint(req, res) {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = rooms.get(code);
  if (!room) {
    return res.status(404).json({ ok: false, error: 'Room not found or has expired.' });
  }
  return res.json({
    ok: true,
    room: sanitizeRoomState(room)
  });
}

function listOpenRoomsEndpoint(req, res) {
  const list = Array.from(rooms.values())
    .filter((r) => r.status === 'lobby' && r.players.size < 25)
    .map((r) => ({
      code: r.code,
      hostName: r.hostName,
      category: r.category,
      venueId: r.venueId,
      questionCount: r.questions.length,
      secondsPerQuestion: r.secondsPerQuestion,
      playerCount: r.players.size,
      createdAt: r.createdAt
    }))
    .slice(0, 20);

  return res.json({ ok: true, rooms: list });
}

function attachQuizRealtimeServer(httpServer) {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const reqUrl = new URL(request.url || '', 'http://localhost');
      if (reqUrl.pathname === '/ws/quiz-arena') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
      }
    } catch (e) {
      socket.destroy();
    }
  });

  wss.on('connection', (ws) => {
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(String(raw || ''));
      } catch (e) {
        return ws.send(JSON.stringify({ type: 'error', error: 'Invalid JSON frame.' }));
      }

      const type = String(msg.type || '');
      if (type === 'ping') {
        return ws.send(JSON.stringify({ type: 'pong', ts: Date.now() }));
      }

      if (type === 'join') {
        const code = String(msg.roomCode || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          return ws.send(JSON.stringify({ type: 'error', error: `Room "${code}" not found or expired.` }));
        }

        const playerId = quizService.sanitizeText(msg.playerId || '', 64) || `p_${crypto.randomBytes(4).toString('hex')}`;
        const playerName = quizService.sanitizeText(msg.playerName || 'Challenger', 50) || 'Challenger';
        const uid = msg.uid ? quizService.sanitizeText(msg.uid, 128) : null;

        ws.roomCode = code;
        ws.playerId = playerId;
        room.sockets.add(ws);

        if (room.players.has(playerId)) {
          const existing = room.players.get(playerId);
          existing.connected = true;
          if (playerName) existing.name = playerName;
        } else {
          if (room.players.size >= 40) {
            return ws.send(JSON.stringify({ type: 'error', error: 'Room is full (max 40 players).' }));
          }
          room.players.set(playerId, {
            id: playerId,
            uid,
            name: playerName,
            connected: true,
            score: 0,
            correctCount: 0,
            answeredCount: 0
          });
        }

        // Send personalized self ack first, then broadcast updated lobby state to room
        ws.send(JSON.stringify({
          type: 'joined',
          playerId,
          room: sanitizeRoomState(room)
        }));
        broadcastRoom(room, 'room:state');
        return;
      }

      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room) {
        return ws.send(JSON.stringify({ type: 'error', error: 'Not joined to an active room.' }));
      }

      if (type === 'start') {
        if (ws.playerId !== room.hostPlayerId) {
          return ws.send(JSON.stringify({ type: 'error', error: 'Only the room host can start the match.' }));
        }
        startRoomMatch(room);
        return;
      }

      if (type === 'answer') {
        if (room.status !== 'active' || room.phase !== 'question') return;
        const q = room.questions[room.currentIndex];
        if (!q || msg.questionId !== q.id) return;

        const player = room.players.get(ws.playerId);
        if (!player) return;

        // Idempotent: one answer per player per round
        if (room.currentAnswers[ws.playerId] !== undefined) return;

        const chosen = Number(msg.optionIndex);
        if (!Number.isInteger(chosen) || chosen < 0 || chosen > 3) return;

        room.currentAnswers[ws.playerId] = chosen;
        player.answeredCount += 1;

        if (chosen === q.correctAnswer) {
          player.correctCount += 1;
          // Speed tie-breaker bonus up to +50ms/point? Keep +10 pts base + up to +5 speed bonus for live leaderboard excitement
          const totalWindowMs = room.secondsPerQuestion * 1000;
          const remainingMs = Math.max(0, room.questionDeadlineAt - Date.now());
          const speedBonus = Math.round((remainingMs / totalWindowMs) * 5);
          player.score += 10 + speedBonus;
        }

        ws.send(JSON.stringify({
          type: 'answer:ack',
          questionId: q.id,
          optionIndex: chosen
        }));

        // Check if every connected player has answered -> reveal immediately!
        const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
        const allAnswered = connectedPlayers.length > 0 && connectedPlayers.every((p) => room.currentAnswers[p.id] !== undefined);
        if (allAnswered) {
          revealCurrentQuestion(room);
        } else {
          broadcastRoom(room, 'room:state');
        }
      }
    });

    ws.on('close', () => {
      if (ws.roomCode && rooms.has(ws.roomCode)) {
        const room = rooms.get(ws.roomCode);
        room.sockets.delete(ws);
        if (ws.playerId && room.players.has(ws.playerId)) {
          room.players.get(ws.playerId).connected = false;
        }
        broadcastRoom(room, 'room:state');
      }
    });
  });

  // WebSocket heartbeat
  const hb = setInterval(() => {
    for (const client of wss.clients) {
      if (client.isAlive === false) {
        client.terminate();
        continue;
      }
      client.isAlive = false;
      client.ping();
    }
  }, 30000);
  hb.unref();

  return wss;
}

module.exports = {
  createRoomEndpoint,
  getRoomEndpoint,
  listOpenRoomsEndpoint,
  attachQuizRealtimeServer
};
