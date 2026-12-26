const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);

// 允許任何 https://*.github.io 與本地開發環境跨網域連線
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const PORT = process.env.PORT || 3000;
const SAVES_DIR = path.join(__dirname, 'saves');
if (!fs.existsSync(SAVES_DIR)) fs.mkdirSync(SAVES_DIR, { recursive: true });

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'goodnight-kitchen-host',
    rooms: rooms.size,
    timestamp: new Date().toISOString()
  });
});

const rooms = new Map();

function calcOrdersTotal(day) {
  if (day <= 3) return 3;
  if (day <= 6) return 4;
  if (day <= 11) return 5;
  return 6;
}

function calcPhase(day, coins) {
  if (day >= 12) return 4;
  if (day >= 7 || coins >= 180) return 3;
  if (day >= 4) return 2;
  return 1;
}

function defaultState(roomCode) {
  return {
    schemaVersion: 1,
    roomCode,
    day: 1,
    phase: 1,
    mode: 'cipher',
    coins: 0,
    ordersTotal: 3,
    ordersCompleted: 0,
    currentOrder: {
      guestName: '阿明',
      cipherHint: '暖胃的圓形好朋友配綠葉，最後別忘了金黃太陽',
      recipe: ['noodle', 'broth', 'greens', 'egg'],
      note: '今天加班有點冷，喝完這碗覺得被抱了一下。'
    },
    potState: { prepDone: false, ingredients: [], cooked: false, plated: false },
    unlocked: {
      stations: ['stove_1'],
      ingredients: ['noodle', 'broth', 'greens', 'egg', 'tofu', 'mushroom'],
      decor: []
    },
    notesLog: [],
    darkRecipesLog: []
  };
}

function saveRoom(roomCode, state) {
  const filePath = path.join(SAVES_DIR, `room_${roomCode}.json`);
  fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf-8');
}

function loadRoom(roomCode) {
  const filePath = path.join(SAVES_DIR, `room_${roomCode}.json`);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (_) {}
  }
  return defaultState(roomCode);
}

io.on('connection', (socket) => {
  socket.on('room:join', ({ roomCode }) => {
    const code = String(roomCode || '4829').replace(/\D/g, '').slice(0, 4) || '4829';
    if (socket.data.roomCode && socket.data.roomCode !== code) {
      socket.leave(socket.data.roomCode);
    }
    socket.join(code);
    if (!rooms.has(code)) {
      rooms.set(code, { state: loadRoom(code), roles: {} });
    }
    const room = rooms.get(code);
    const taken = Object.values(room.roles);
    const role = !taken.includes('A') ? 'A' : !taken.includes('B') ? 'B' : 'SPECTATOR';
    room.roles[socket.id] = role;
    socket.data.roomCode = code;

    socket.emit('room:assigned', { roomCode: code, role, state: room.state });
    io.to(code).emit('room:roster', { roles: room.roles });
    console.log(`[Room ${code}] +1 connected as ${role}`);
  });

  socket.on('role:swap', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room) return;
    Object.keys(room.roles).forEach((id) => {
      if (room.roles[id] === 'A') room.roles[id] = 'B';
      else if (room.roles[id] === 'B') room.roles[id] = 'A';
    });
    io.to(code).emit('room:roster', { roles: room.roles });
  });

  socket.on('state:sync', (payload) => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room || !payload) return;
    const nextState = payload.state || payload;
    if (!nextState || typeof nextState !== 'object') return;
    nextState.roomCode = code;
    nextState.phase = calcPhase(nextState.day || 1, nextState.coins || 0);
    nextState.ordersTotal = calcOrdersTotal(nextState.day || 1);
    room.state = nextState;
    saveRoom(code, room.state);
    socket.to(code).emit('state:update', {
      type: 'SYNC',
      state: room.state,
      cutBoardItems: payload.cutBoardItems || [],
      todayCoins: payload.todayCoins || 0,
      todayPerfect: payload.todayPerfect || 0
    });
  });

  socket.on('disconnect', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (room && room.roles[socket.id]) {
      delete room.roles[socket.id];
      io.to(code).emit('room:roster', { roles: room.roles });
      console.log(`[Room ${code}] -1 disconnected`);
    }
  });
});

server.listen(PORT, () => {
  console.log(`🏮 《打烊前兩小時》房主伺服器已啟動：http://localhost:${PORT}`);
  console.log(`📁 存檔資料夾：${SAVES_DIR}`);
  console.log(`🌐 若要讓 github.io 跨網連回這台電腦，請另開終端機執行：`);
  console.log(`   cloudflared tunnel --url http://localhost:${PORT}`);
});
