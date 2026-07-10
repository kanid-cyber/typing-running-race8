const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;
const DEFAULT_DURATION = 120;
const MAX_PLAYERS = 45;
const ADMIN_CODE = '2516'; // รหัสผ่าน admin
const DATA_FILE = path.join(__dirname, 'lessons_data.json'); // ไฟล์บันทึกข้อมูล

// ══════════════════════════════════════════
// DEFAULT LESSONS DATA
// ══════════════════════════════════════════
const DEFAULT_LESSONS = {
  1: {
    name: 'บทที่ 1',
    words: ['ดาว','สาว','หาว','กาด','สวด','หวด','วาด','สาก','สาด','ฟาว','วาว','ฟาก','หกวา','หวาด','หกสาว','หาสาว','กาวหก','สาวสด','สกาว','หาดาว','หาดสาว','กดสาก','ว่าสาว','ว่าวดาว','หากา','กาสาว','หาว่า','หากว่า','ฟาดกา','ดาวหก','สาวสวด','หาสาว'],
    sentences: ['ดาวกวาดหาดสกาวดาว','สาววาวหาดาวฟากหาดสกาวดาว','ดาหาว่าสาวดาววาดหาดหกสาว','หกสาวหาสาววาวหาดดาว'],
  },
  2: {
    name: 'บทที่ 2',
    words: ['สาเก','เก้าห้า','เก้ง','ห้าง','หว่าง','ก้าง','ด้วง','กว้าง','ห้วง','ง้าว','ก้าว','ห้าว','กางเกง','ห้างเก่า','ว้าเหว่','เวหา','เดาว่า','เก่ากว่า','หว่าง','ฟ้าสาง','กาเหว่า','ฟากฟ้า','เสาเก่า','กว้าง','ง่าว','ดาวหาง','หาดงาม','เหว','ฟ้าฟาด','เก้งก้าง','ด้วงกว่าง'],
    sentences: ['สาวเก่งวาดกางเกงหาดเวหา','ฟ้าฟาดสาวเก้งก้างหาดสว่าง','เสาเก่าหาดสกาว','ห้างเก่ากว่าหาดสกาว','ดวงดาวฟาดเวหาสาดห้าเสา','เดาว่าเก่งเก้งก้าง','ฟากฟ้าดวงดาราเก้าดวง','ฟ้าฟาดหาดสว่างเก้งกวางงง'],
  },
  3: {
    name: 'บทที่ 3',
    words: ['สาวดี','สีดา','พระกร','เพราะ','หัวเราะ','เสนาะ','พราง','ระวัง','ดำรง','สงสาร','หัวหด','พร่ำ','พัก','สักวา','กระวี','กระวาด','สะเดา','สะเดาะ','เกาะเก่า','พี่สาว','กี่เพ้า','พรวด','กรวด','งี่เง่า','พรพระ','รักดี','พาหะ','กราด','สาระ','ราวี','พระดี','สะพัด','วารสาร','วารี','วัดวา','เกะกะ','สาวพร','สี่เสา','พราก','กระดก','กี่วา','สะดวก','สะเดา','สร่าง','เหาะ','สีดำ','ระกำ','ระส่ำ','วัว','กี่ก้าว','พัดพา','รำพา','กำพร้า','เดหวี','สะเพร่า'],
    sentences: ['พี่สาวพาดาวหาพระดี','สีดาพาสาวดาวหาวารสาร','พี่ดาพาสาวดาวกวาดหาดสีดา','พี่พรกระวีกระวาดกวาดหาดสกาว','พี่ดาราหาพี่ฟ้าพี่การเกด','พี่พราวพี่สาววีระพาดำรงหาพระดีดี','ระกำพารำพาสรรหากาเหว่าสีดำ','ฟ้ากระวีกระวาดสรรหากระเพรา','ฟ้าสกาวพาพี่สาวหาระกำ','เก่งกำพร้าร่ำหาพี่รำพา','สีดาหัวเราะดังกว่าพี่การะเกด'],
  },
  4: {
    name: 'บทที่ 4',
    words: ['แม่พ่อ','ทำอาหาร','พรานนก','แกะดำ','ทวาร','ทอดแห','ทัดดาว','กรมท่า','ม้าแก่','แก่แดด','อาทร','อิดออด','แร่ดี','เทวดา','สมรส','ระอา','สามวา','แพ้แดด','ทัดดาว','เกื้อ','เอื้อ','มะม่วง','ทหาร','อืดอาด','แวววาว','กระรอก','ทองแดง','แมวดำ','ทองแท้','ทดแทน','แม่แก้ว'],
    sentences: ['อาทรพาพี่พรมาหาอาสีดาหน้าหาดที่สะอาด','ทิดออดทอดแหหาพระที่วัดเดิมสม่ำเสมอ','แม่แสงทองทำแกงมะพร้าวที่เกาะสวาท','เรวดีกะรำพาหาระกำที่กำแพงวัดเก่า','ดอกรักพาพี่วรการมาหาพระที่วัดดิเรก','อาหารรสดีที่วัดม้าแดง'],
  },
  5: {
    name: 'บทที่ 5',
    words: ['ดองหอย','ดอกดิน','เกี่ยวก้อย','เกี่ยวดอง','นักเรียน','เรียบเรียง','ปักป้าย','เป้หมาย','ปรองดอง','ป้อมยาม','พาหนะ','มะยม','มะพร้าว','รอเรือ','เรียกร้อง','เหงาหงอย','ท้าทาย','ท่องเที่ยว','สมปอง','สมหมาย','สงสาร','มะปราง','หอยทอด','เรนิกา','สมาน','เสนาะ','ผัดผ่อน','เผือก','นานๆ','หน้าใส','แน่นอน','ผักสด','เผยอ','ผ่อนผัน','พักผ่อน','สันดาน','สำเนา','ผ้าไทย','เยื้อง','มากมาย','สดใส','ไหว้พระ','ผ่องใส','หวาน','ท่าน้ำ','นางสาว','ยายสม','ย่านาง','ทอผ้า','ท้ายวัด','ป้าไสว','ผกผัน','ปรอท','ผนวก','ผิวผ่อง','ยาหยี','ยี่หวา','เนื่องด้วย','ส่งเสริม','เรืองรอง','ร้องเรียน','พยายาม','ประหยัด','ประเดิม','อยากได้','สวยงาม','น้ายี่หวา','เสมอ','ผสม','ผสาน','ผยอง','กรรมเก่า','กันยายน','พิกัด','พยาน','เหวี่ยง','ยินยอม','สงสัย'],
    sentences: ['นักเรียนไปท่องเที่ยวกินหอยทอดที่ป้อมยาม','ยายสมกับป้าไสวทอผ้าไทยขายที่ท่าน้ำ','สมปองกับสมหมายเกี่ยวก้อยไปกินมะพร้าวที่ท้ายวัด','นางสาวยี่หวาเรียบเรียงเรื่องราวส่งเสริมนักเรียนให้พยายาม','พยานร้องเรียนเรื่องปรองดองกับป้อมยามในเดือนกันยายน','เหงาหงอยนั่งพักผ่อนกินมะยมมะปรางหน้าบ้าน','ย่านางไหว้พระแล้วเดินทอดน่องดูดอกดินสดใส','สมหมายอยากได้พาหนะคันสวยงามไว้ท่องเที่ยว'],
  },
  6: {
    name: 'บทที่ 6',
    words: ['คนดี','คึกคัก','คำนึง','คิดถึง','คุกคาม','อุสา','อึกทึก','ครึ่ง','คำนำ','ถุงเท้า','ถุงนอน','ถอยทัพ','ถกเถียง','ผสาน','งุนงัน','รองรับ','รองเท้า','บ้านใคร','ฝ่าฝืน','มึนเมา','คมคาย','คัดค้าน','ความดี','ปิดเปิด','เบื่อ','ถวาย','กระถิน','บ้าใบ้','ทุกวัน','ผุดผาด','อบรม','คราว','บุหงา','ฝุ่นฟุ้ง','ฝอยทอง','พยุง','ฟันฝ่า','วุ่นวาย','มะรุม','ดุดัน','สะดุ้ง','ดุร้าย','ยุ่งยาก','อรอุมา','ภายใน','ภรรยา','ภัสสร','เภตรา','ภรดี','ส้มตำ','วัตถุ','ตากลม','ไต่ถาม','แตกหัก','ต่างแดน','หลงไหล','อัตรา','อนาคต','อุตส่า','ตัวรอด','ภาคพื้น','ภายนอก','ภาวนา','รางวัล','อภิรดี','เวลา','ภักดี','ตีนผี','คลินิค','ตลิ่ง','ภาระ','ภุมรา','ต้นกล้า','ตับเต่า','ตาไก่','ตับไต','ตะลุง','ตบตา','เตาผิง','ต่อไป','ละคร','สมภาร','การบ้าน','คลุมเคลือ','ดอกเบี้ย','ติดตาม','ตกแต่ง','ปรับปรุง','พื้นบ้าน','มั่นคง','ต้นตาล','ตัวอย่าง','ภาคี','ภราดร','ส่วนรวม','สังคม','เหล่านี้'],
    sentences: ['คนดีย่อมคำนึงถึงส่วนรวมมากกว่าตัวเอง','เธอคิดถึงบ้านทุกวันจนเขียนคำนำจดหมายไม่จบ','พวกเขาถอยทัพกลับมาถกเถียงกันอย่างอึกทึกเกือบครึ่งคืน','รองเท้ากับถุงเท้าคู่นี้รองรับเท้าได้ดีมาก','อย่าฝ่าฝืนกฎ เดี๋ยวจะถูกคนทั้งบ้านคัดค้าน','ภรรยาของเขาภักดีต่อกันมาโดยตลอด','ตับเต่ากับตับไตเป็นเครื่องในที่คนนิยมกินคู่กับส้มตำ','อนาคตของสังคมขึ้นอยู่กับการปรับปรุงตัวอย่างมั่นคง','เขาติดตามข่าวการบ้านทุกวันจนกลายเป็นความเคยชิน','คุณยายนั่งภาวนาอยู่ในบ้านอย่างสงบทุกเวลา'],
  },
  7: {
    name: 'บทที่ 8',
    words: ['การขาย','กระจ่าง','กิจการ','กิจกรรม','ข้างขวา','ข่าวคราว','ขอบเขต','ข้าพเจ้า','ความจริง','จุกจิก','จุไร','จำเลย','จากใจ','จิตใจ','จริงใจ','จำนวน','จัดสรร','แจ่มแจ้ง','ชาติชาย','ชาติไทย','ชอบใจ','ชอบพอ','ชั่วเวลา','ชั่วคราว','ตรวจ','ตำรวจ','ตรอง','ตรึงใจ','ปัจจัย','ประจำใจ','ฝ่ายขวา','ฝ่ายค้าน','ร้ายกาจ','รับจ้าง','เสี่ยง','เสียหาย','สนใจ','ใส่ใจ','สมใจ','เสียใจ','สมสวย','ไก่แจ้','ตำไทย','จำเจ','ชีวิต','ตาข่าย','ฟักไข่','จราจร','ติดขัด','ขาวดำ','ขยัน','ขับร้อง','ยอกย้อน','จาบจ้วง','เจาะลึก','ใฝ่ฝัน','ดวงใจ','จดจำ','จุนเจือ','ชมเชย','ชื่นชม','ชื่นชอบ','ขายของ','กำจาย','ขายไข่','ขายดี','แข่งขัน','ข้าราชการ','ค้าขาย','ควบคุม','คอยชม','ควายถึก','จำปา','เจือจาง','ชิดชอบ','ชวนชื่น','ผ่อนผัน','ผ้าใหม่','มหาราช','อำนาจ'],
    sentences: ['ข้าพเจ้าทำกิจการค้าขายมาตั้งแต่ชั่วเวลาที่ยังเป็นนักเรียน','ตำรวจตรวจตราขอบเขตชายแดนอย่างจริงจังทุกวัน','ข้าราชการฝ่ายขวาและฝ่ายค้านต่างชื่นชมกิจกรรมของชาติไทย','เธอชอบใจไก่แจ้ตัวสมสวยที่ขายดีอยู่ที่ตลาด','ควายถึกตัวนั้นชวนชื่นใจคนดูอยู่ไม่ห่างตาข่าย','จำเลยจดจำความจริงไว้ในจิตใจอย่างจริงใจ','การขับรถฝ่าจราจรติดขัดทำให้เสียเวลาไปชั่วคราว','ข่าวคราวการแข่งขันครั้งนี้ทำให้ประชาชนสนใจและใส่ใจติดตาม','ชาวบ้านจัดสรรปัจจัยและผ้าใหม่ให้ผู้ประสบภัยด้วยจิตใจดี','มหาราชทรงใช้พระราชอำนาจควบคุมกิจการบ้านเมืองอย่างแจ่มแจ้ง'],
  },
};

// ══════════════════════════════════════════
// LOAD / SAVE LESSONS (persistent)
// ══════════════════════════════════════════
let LESSONS = {};

function loadLessons() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      LESSONS = JSON.parse(raw);
      console.log(`📂 โหลดข้อมูลบทเรียนจากไฟล์ (${Object.keys(LESSONS).length} บท)`);
    } else {
      LESSONS = JSON.parse(JSON.stringify(DEFAULT_LESSONS));
      saveLessons();
      console.log('📝 สร้างไฟล์ข้อมูลบทเรียนใหม่');
    }
  } catch(e) {
    console.error('ข้อผิดพลาดโหลดข้อมูล:', e.message);
    LESSONS = JSON.parse(JSON.stringify(DEFAULT_LESSONS));
  }
}

function saveLessons() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(LESSONS, null, 2), 'utf8');
  } catch(e) {
    console.error('ข้อผิดพลาดบันทึกข้อมูล:', e.message);
  }
}

loadLessons();

// ══════════════════════════════════════════
// MULTI-TEAM CONFIG
// ══════════════════════════════════════════
const DEFAULT_TEAM_COLORS = [
  '#dc2626','#2563eb','#16a34a','#d97706','#7c3aed',
  '#db2777','#0891b2','#854d0e','#4d7c0f','#374151',
];
const DEFAULT_TEAM_NAMES = [
  'ทีมแดง','ทีมน้ำเงิน','ทีมเขียว','ทีมส้ม',
  'ทีมม่วง','ทีมชมพู','ทีมฟ้า','ทีมน้ำตาล',
  'ทีมเหลือง','ทีมเทา',
];

function buildDefaultTeams(count) {
  const teams = {};
  for (let i = 0; i < count; i++) {
    teams[String(i+1)] = {
      id: String(i+1),
      name: DEFAULT_TEAM_NAMES[i] || `ทีม ${i+1}`,
      color: DEFAULT_TEAM_COLORS[i] || '#6b7280',
    };
  }
  return teams;
}

let gameState = {
  phase: 'lobby',
  players: {},
  finalPlayers: {},
  text: '',
  timeLeft: DEFAULT_DURATION,
  gameDuration: DEFAULT_DURATION,
  countdownVal: 3,
  hostConnected: false,
  lesson: null,
  mode: null,
  lessonMode: 'single',
  currentLessonOrder: [],
  currentLessonIdx: 0,
  teams: false,
  teamCount: 2,
  teamConfig: buildDefaultTeams(2),
};

let timerInterval = null;
let countdownInterval = null;
let colorIndex = 0;

const COLORS = [
  '#534AB7','#0F6E56','#993C1D','#993556','#185FA5',
  '#7C3AED','#059669','#DC2626','#D97706','#0891B2',
  '#BE185D','#4D7C0F','#7C2D12','#1E40AF','#A21CAF',
];
const EMOJIS = [
  '🦊','🐱','🐸','🦁','🐧','🐼','🐨','🐯','🐰','🐻',
  '🐶','🐵','🐷','🐮','🐔',
];

let wordBag = [];
let sentenceBag = [];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawFromBag(bag, pool) {
  if (bag.length === 0) {
    const fresh = shuffle(pool);
    bag.push(...fresh);
  }
  return bag.pop();
}

function getNextText() {
  let lessonId = gameState.lesson;
  if (gameState.lessonMode === 'continuous' && gameState.currentLessonOrder.length > 0) {
    lessonId = gameState.currentLessonOrder[gameState.currentLessonIdx % gameState.currentLessonOrder.length];
    gameState.currentLessonIdx++;
  }
  const lesson = LESSONS[lessonId];
  if (!lesson) return 'เลือกบทเรียนก่อนเริ่มเกม';
  if (gameState.mode === 'sentences') {
    return drawFromBag(sentenceBag, lesson.sentences);
  }
  return drawFromBag(wordBag, lesson.words);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
};
// นามสกุลไฟล์ที่แทบไม่เปลี่ยนระหว่างคาบเรียน (รูปภาพ/เสียง) ให้เบราว์เซอร์แคชไว้นานๆ
// กันเด็กรีเฟรชหน้าซ้ำๆ แล้วต้องโหลดรูปพื้นหลัง/ตัวละครใหม่ทุกครั้ง (ตัวการหลักที่ทำให้บางเครื่องโหลดช้า/ไม่ขึ้น)
const LONG_CACHE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.mp3', '.wav', '.ico']);

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let filePath = path.join(__dirname, 'public', urlPath === '/' ? 'index.html' : urlPath);
  // กันเส้นทางหลุดออกนอกโฟลเดอร์ public (path traversal)
  if (!filePath.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403); res.end('Forbidden'); return; }
  const ext = path.extname(filePath);

  fs.stat(filePath, (statErr, stat) => {
    if (statErr || !stat.isFile()) { res.writeHead(404); res.end('Not found'); return; }
    const headers = { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream', 'Content-Length': stat.size };
    if (LONG_CACHE_EXT.has(ext)) {
      headers['Cache-Control'] = 'public, max-age=604800'; // 7 วัน — รูป/เสียงเกมไม่ค่อยเปลี่ยน โหลดครั้งเดียวพอ
    } else {
      headers['Cache-Control'] = 'no-cache'; // html/js/css: เช็คของใหม่ทุกครั้ง กันเด็กติดโค้ดเก่าเวลาโฮสต์อัปเดตเกม
    }
    res.writeHead(200, headers);
    // สตรีมไฟล์แทนการอ่านทั้งไฟล์เข้าหน่วยความจำ ลดภาระตอนมีหลายเครื่องขอไฟล์ใหญ่พร้อมกัน (เช่น พื้นหลัง 30-45 เครื่องพร้อมกัน)
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => { if (!res.headersSent) res.writeHead(500); res.end(); });
    stream.pipe(res);
  });
});

const wss = new WebSocket.Server({ server });

function broadcast(msg) {
  const data = JSON.stringify(msg);
  wss.clients.forEach(c => { if (c.readyState === WebSocket.OPEN) c.send(data); });
}

function sendTo(ws, msg) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

function sanitizedState() {
  return {
    phase: gameState.phase,
    players: gameState.players,
    finalPlayers: gameState.finalPlayers,
    playerCount: Object.keys(gameState.players).length,
    maxPlayers: MAX_PLAYERS,
    text: gameState.text,
    timeLeft: gameState.timeLeft,
    gameDuration: gameState.gameDuration,
    countdownVal: gameState.countdownVal,
    hostConnected: gameState.hostConnected,
    lesson: gameState.lesson,
    mode: gameState.mode,
    lessonMode: gameState.lessonMode,
    teams: gameState.teams,
    teamCount: gameState.teamCount,
    teamConfig: gameState.teamConfig,
    lessons: Object.entries(LESSONS).map(([id, l]) => ({ id: Number(id), name: l.name })),
  };
}

function startCountdown() {
  gameState.phase = 'countdown';
  gameState.countdownVal = 3;
  broadcast({ type: 'state', state: sanitizedState() });
  countdownInterval = setInterval(() => {
    gameState.countdownVal--;
    broadcast({ type: 'state', state: sanitizedState() });
    if (gameState.countdownVal <= 0) { clearInterval(countdownInterval); startRace(); }
  }, 1000);
}

function startRace() {
  wordBag = [];
  sentenceBag = [];
  gameState.currentLessonIdx = 0;
  if (gameState.lessonMode === 'continuous') {
    gameState.currentLessonOrder = shuffle(Object.keys(LESSONS).map(Number));
  }
  gameState.phase = 'racing';
  gameState.text = getNextText();
  gameState.timeLeft = gameState.gameDuration;
  Object.values(gameState.players).forEach(p => {
    p.score = 0; p.wpm = 0; p.accuracy = 100;
  });
  broadcast({ type: 'state', state: sanitizedState() });
  timerInterval = setInterval(() => {
    gameState.timeLeft--;
    broadcast({ type: 'tick', timeLeft: gameState.timeLeft });
    if (gameState.timeLeft <= 0) { clearInterval(timerInterval); endRace(); }
  }, 1000);
}

function endRace() {
  gameState.phase = 'result';
  gameState.finalPlayers = JSON.parse(JSON.stringify(gameState.players));
  broadcast({ type: 'state', state: sanitizedState() });
}

function resetGame() {
  clearInterval(timerInterval);
  clearInterval(countdownInterval);
  gameState.phase = 'lobby';
  gameState.text = '';
  gameState.timeLeft = gameState.gameDuration;
  gameState.lesson = null;
  gameState.mode = null;
  gameState.finalPlayers = {};
  Object.values(gameState.players).forEach(p => { p.score = 0; p.wpm = 0; p.accuracy = 100; });
  broadcast({ type: 'state', state: sanitizedState() });
}

// รีเซ็ตทั้งหมด: ล้างคะแนน ล้างผู้เข้าแข่งขันทุกคน และพาทุกคนกลับไปหน้าแรก
function fullReset() {
  clearInterval(timerInterval);
  clearInterval(countdownInterval);
  gameState.phase = 'lobby';
  gameState.players = {};
  gameState.finalPlayers = {};
  gameState.text = '';
  gameState.timeLeft = gameState.gameDuration;
  gameState.lesson = null;
  gameState.mode = null;
  gameState.hostConnected = false;
  broadcast({ type: 'state', state: sanitizedState() });
  broadcast({ type: 'full-reset' });
  // ตัดการเชื่อมต่อทุกคน (host + ผู้เล่น) เพื่อล้างสถานะฝั่ง server ทั้งหมด
  // ฝั่ง client จะ auto-reconnect กลับเข้าห้องที่ว่างเปล่าโดยอัตโนมัติ
  wss.clients.forEach(c => {
    if (c.readyState === WebSocket.OPEN) {
      setTimeout(() => c.close(), 50);
    }
  });
}

wss.on('connection', (ws) => {
  let playerId = null;
  let isHost = false;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    if (msg.type === 'join-host') {
      if (gameState.hostConnected) { sendTo(ws, { type: 'error', message: 'มีผู้ควบคุมเกมอยู่แล้ว' }); return; }
      isHost = true;
      gameState.hostConnected = true;
      sendTo(ws, { type: 'joined-host' });
      broadcast({ type: 'state', state: sanitizedState() });
      return;
    }

    if (msg.type === 'join') {
      if (Object.keys(gameState.players).length >= MAX_PLAYERS) { sendTo(ws, { type: 'error', message: `ห้องเต็ม (${MAX_PLAYERS}/${MAX_PLAYERS})` }); return; }
      if (gameState.phase !== 'lobby') { sendTo(ws, { type: 'error', message: 'เกมกำลังดำเนินอยู่' }); return; }
      const name = (msg.name || '').trim().slice(0, 15);
      if (!name) return;
      if (Object.values(gameState.players).find(p => p.name === name)) { sendTo(ws, { type: 'error', message: 'ชื่อนี้มีอยู่แล้ว' }); return; }
      playerId = 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      const ci = colorIndex % COLORS.length; colorIndex++;
      // balance across all teams
      let team = null;
      if (gameState.teams) {
        const tids = Object.keys(gameState.teamConfig);
        const counts = {};
        tids.forEach(t => { counts[t] = 0; });
        Object.values(gameState.players).forEach(p => { if (p.team && counts[p.team] !== undefined) counts[p.team]++; });
        team = tids.reduce((m, t) => counts[t] < (counts[m] || Infinity) ? t : m, tids[0]);
      }
      const emoji = msg.emoji || EMOJIS[ci % EMOJIS.length];
      const backImg = msg.backImg || null;
      const frontImg = msg.frontImg || null;
      const color = msg.color || COLORS[ci];
      const playerTeam = msg.team && gameState.teamConfig[msg.team] ? msg.team : team;
      gameState.players[playerId] = { name, score: 0, wpm: 0, accuracy: 100, color, emoji, backImg, frontImg, team: playerTeam };
      sendTo(ws, { type: 'joined', playerId });
      broadcast({ type: 'state', state: sanitizedState() });
      return;
    }

    // ══════════════════════════════════════════
    // ADMIN COMMANDS (require admin code)
    // ══════════════════════════════════════════
    if (msg.type === 'admin-verify') {
      if (msg.code === ADMIN_CODE) {
        sendTo(ws, { type: 'admin-ok', lessons: LESSONS });
      } else {
        sendTo(ws, { type: 'admin-fail' });
      }
      return;
    }

    if (msg.type === 'admin-cmd') {
      if (msg.code !== ADMIN_CODE) { sendTo(ws, { type: 'error', message: 'รหัสผ่านไม่ถูกต้อง' }); return; }

      const cmd = msg.cmd;

      if (cmd === 'get-lessons') {
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'add-lesson') {
        const newId = String(Math.max(0, ...Object.keys(LESSONS).map(Number)) + 1);
        const name = (msg.name || `บทที่ ${newId}`).slice(0, 30);
        LESSONS[newId] = { name, words: [], sentences: [] };
        saveLessons();
        broadcast({ type: 'state', state: sanitizedState() });
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'delete-lesson') {
        const lid = String(msg.lessonId);
        if (!LESSONS[lid]) { sendTo(ws, { type: 'error', message: 'ไม่พบบทเรียน' }); return; }
        delete LESSONS[lid];
        saveLessons();
        broadcast({ type: 'state', state: sanitizedState() });
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'rename-lesson') {
        const lid = String(msg.lessonId);
        if (!LESSONS[lid]) { sendTo(ws, { type: 'error', message: 'ไม่พบบทเรียน' }); return; }
        LESSONS[lid].name = (msg.name || LESSONS[lid].name).slice(0, 30);
        saveLessons();
        broadcast({ type: 'state', state: sanitizedState() });
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'add-word') {
        const lid = String(msg.lessonId);
        if (!LESSONS[lid]) { sendTo(ws, { type: 'error', message: 'ไม่พบบทเรียน' }); return; }
        const word = (msg.word || '').trim().slice(0, 50);
        if (!word) { sendTo(ws, { type: 'error', message: 'กรุณาใส่คำ' }); return; }
        const type = msg.wordType === 'sentence' ? 'sentences' : 'words';
        if (!LESSONS[lid][type].includes(word)) {
          LESSONS[lid][type].push(word);
          saveLessons();
        }
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'delete-word') {
        const lid = String(msg.lessonId);
        if (!LESSONS[lid]) { sendTo(ws, { type: 'error', message: 'ไม่พบบทเรียน' }); return; }
        const type = msg.wordType === 'sentence' ? 'sentences' : 'words';
        LESSONS[lid][type] = LESSONS[lid][type].filter(w => w !== msg.word);
        saveLessons();
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'edit-word') {
        const lid = String(msg.lessonId);
        if (!LESSONS[lid]) { sendTo(ws, { type: 'error', message: 'ไม่พบบทเรียน' }); return; }
        const type = msg.wordType === 'sentence' ? 'sentences' : 'words';
        const idx = LESSONS[lid][type].indexOf(msg.oldWord);
        if (idx >= 0) {
          const newWord = (msg.newWord || '').trim().slice(0, 50);
          if (newWord) { LESSONS[lid][type][idx] = newWord; saveLessons(); }
        }
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'bulk-add-words') {
        const lid = String(msg.lessonId);
        if (!LESSONS[lid]) { sendTo(ws, { type: 'error', message: 'ไม่พบบทเรียน' }); return; }
        const type = msg.wordType === 'sentence' ? 'sentences' : 'words';
        const words = (msg.text || '').split('\n').map(w => w.trim()).filter(w => w && !LESSONS[lid][type].includes(w));
        LESSONS[lid][type].push(...words);
        saveLessons();
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      if (cmd === 'reset-lessons') {
        LESSONS = JSON.parse(JSON.stringify(DEFAULT_LESSONS));
        saveLessons();
        broadcast({ type: 'state', state: sanitizedState() });
        sendTo(ws, { type: 'admin-lessons', lessons: LESSONS });
        return;
      }

      sendTo(ws, { type: 'error', message: 'คำสั่งไม่รู้จัก' });
      return;
    }

    if (isHost) {
      if (msg.type === 'set-lesson') {
        gameState.lesson = msg.lesson;
        gameState.mode = msg.mode;
        broadcast({ type: 'state', state: sanitizedState() });
      }
      if (msg.type === 'set-duration') {
        gameState.gameDuration = Math.max(60, Math.min(600, Number(msg.duration) || 120));
        gameState.timeLeft = gameState.gameDuration;
        broadcast({ type: 'state', state: sanitizedState() });
      }
      if (msg.type === 'set-lesson-mode') {
        gameState.lessonMode = msg.lessonMode === 'continuous' ? 'continuous' : 'single';
        broadcast({ type: 'state', state: sanitizedState() });
      }
      if (msg.type === 'set-teams') {
        gameState.teams = !!msg.teams;
        if (msg.teamCount) {
          const count = Math.max(2, Math.min(10, Number(msg.teamCount)));
          gameState.teamCount = count;
          const newCfg = buildDefaultTeams(count);
          if (gameState.teamConfig) {
            Object.keys(newCfg).forEach(tid => {
              if (gameState.teamConfig[tid]) {
                newCfg[tid].name = gameState.teamConfig[tid].name;
                newCfg[tid].color = gameState.teamConfig[tid].color;
              }
            });
          }
          gameState.teamConfig = newCfg;
        }
        if (msg.teamConfig) {
          Object.entries(msg.teamConfig).forEach(([tid, cfg]) => {
            if (gameState.teamConfig[tid]) {
              if (cfg.name) gameState.teamConfig[tid].name = cfg.name.slice(0, 20);
              if (cfg.color) gameState.teamConfig[tid].color = cfg.color;
            }
          });
        }
        if (gameState.teams) {
          const tids = Object.keys(gameState.teamConfig);
          let idx = 0;
          Object.values(gameState.players).forEach(p => { p.team = tids[idx % tids.length]; idx++; });
        } else {
          Object.values(gameState.players).forEach(p => { p.team = null; });
        }
        broadcast({ type: 'state', state: sanitizedState() });
      }
      if (msg.type === 'host-start' && gameState.phase === 'lobby') {
        if (Object.keys(gameState.players).length >= 1 && gameState.lesson && gameState.mode) startCountdown();
      }
      if (msg.type === 'restart' && gameState.phase === 'result') resetGame();
      if (msg.type === 'full-reset') fullReset();
      return;
    }

    if (!playerId || !gameState.players[playerId]) return;

    if (msg.type === 'score' && gameState.phase === 'racing') {
      const p = gameState.players[playerId];
      p.score = msg.score; p.wpm = msg.wpm; p.accuracy = msg.accuracy;
      broadcast({ type: 'scores', players: gameState.players });
    }
    if (msg.type === 'next-text' && gameState.phase === 'racing') {
      sendTo(ws, { type: 'next-text', text: getNextText() });
    }
  });

  ws.on('close', () => {
    if (isHost) { gameState.hostConnected = false; broadcast({ type: 'state', state: sanitizedState() }); return; }
    if (playerId && gameState.players[playerId]) {
      delete gameState.players[playerId];
      broadcast({ type: 'state', state: sanitizedState() });
    }
  });

  sendTo(ws, { type: 'state', state: sanitizedState() });
});

server.listen(PORT, () => {
  console.log(`\n🏁 Typing Race Server v10 running!`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://<your-ip>:${PORT}`);
  console.log(`   Admin code: ${ADMIN_CODE}\n`);
});
