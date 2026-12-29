export const STORAGE_KEY = 'pocket2008.v1';
export const APPS = [
  { id: 'messages', name: '信息', icon: 'message' },
  { id: 'contacts', name: '通讯录', icon: 'contacts' },
  { id: 'calls', name: '通话记录', icon: 'phone' },
  { id: 'settings', name: '设置', icon: 'settings' },
  { id: 'qq', name: '手机QQ', icon: 'qq' },
  { id: 'games', name: '游戏', icon: 'games' },
  { id: 'media', name: '多媒体', icon: 'media' },
  { id: 'calendar', name: '日历', icon: 'calendar' },
  { id: 'calculator', name: '计算器', icon: 'calculator' },
  { id: 'gallery', name: '图像', icon: 'gallery' },
  { id: 'browser', name: '网络', icon: 'browser' },
  { id: 'alarm', name: '闹钟', icon: 'alarm' },
];
export function defaults() {
  return {
    version: 1, sound: true, alarm: true, wallpaper: 0, nickname: '橘子海', invisible: false,
    contacts: [
      { id: 'mom', name: '妈妈', number: '13800002008' },
      { id: 'desk', name: '同桌阿杰', number: '13900002008' },
      { id: 'service', name: '中国移动', number: '10086' },
    ],
    sms: [
      { id: 'sms1', from: '妈妈', number: '13800002008', text: '放学早点回来，饭在锅里。', time: '18:06', outgoing: false, read: false },
      { id: 'sms2', from: '同桌阿杰', number: '13900002008', text: '明天记得带同学录！最后一页给我留着。', time: '17:42', outgoing: false, read: false },
      { id: 'sms3', from: '中国移动', number: '10086', text: '温馨提示：您还有2条未读信息。', time: '16:00', outgoing: false, read: true },
    ],
    chats: {}, calls: [], notes: [],
    scores: { snake: 0, bricks: 0, flight: 0 },
  };
}
const shortText = (s, max = 500) => typeof s === 'string' ? s.slice(0, max) : '';
export function loadData(raw) {
  const base = defaults();
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!v || typeof v !== 'object' || v.version !== 1) return base;
    for (const key of ['sound', 'alarm', 'invisible']) if (typeof v[key] === 'boolean') base[key] = v[key];
    if ([0, 1, 2].includes(v.wallpaper)) base.wallpaper = v.wallpaper;
    base.nickname = shortText(v.nickname, 16) || base.nickname;
    if (Array.isArray(v.contacts)) base.contacts = v.contacts.filter(c => c && typeof c.name === 'string' && typeof c.number === 'string' && c.name.trim() && /^[+\d][\d\s-]{2,23}$/.test(c.number)).slice(0, 200).map(c => ({ id: shortText(c.id, 80), name: shortText(c.name, 24), number: shortText(c.number, 24) }));
    if (Array.isArray(v.sms)) base.sms = v.sms.filter(m => m && typeof m.text === 'string').slice(0, 200).map(m => ({ id: shortText(m.id, 80), from: shortText(m.from, 24), number: shortText(m.number, 24), text: shortText(m.text), time: shortText(m.time, 5), outgoing: !!m.outgoing, read: !!m.read }));
    if (Array.isArray(v.calls)) base.calls = v.calls.filter(c => c && typeof c.name === 'string').slice(0, 30).map(c => ({ name: shortText(c.name, 24), number: shortText(c.number, 24), time: shortText(c.time, 5) }));
    if (v.chats && typeof v.chats === 'object') for (const id of ['xiaoyu', 'orange', 'ajie', 'class']) {
      if (Array.isArray(v.chats[id])) base.chats[id] = v.chats[id].filter(m => m && typeof m.text === 'string').slice(-80).map(m => ({ me: !!m.me, text: shortText(m.text), time: shortText(m.time, 5) }));
    }
    for (const id of ['snake', 'bricks', 'flight']) if (Number.isFinite(v.scores?.[id])) base.scores[id] = Math.max(0, Math.min(1e7, Math.floor(v.scores[id])));
  } catch { /* Corrupted or unavailable storage starts safely with the demo data. */ }
  return base;
}
export function validateContact(name, number) {
  if (!name.trim()) return '请先输入姓名';
  if (!/^[+\d][\d\s-]{2,23}$/.test(number)) return '请输入3至24位电话号码';
  return '';
}
export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export const ABC = { 1: '.,?!1', 2: 'abc2', 3: 'def3', 4: 'ghi4', 5: 'jkl5', 6: 'mno6', 7: 'pqrs7', 8: 'tuv8', 9: 'wxyz9', 0: ' ' };
export function multiTap(text, key, last = null, now = Date.now()) {
  const chars = ABC[key];
  if (!chars) return { text, last: null };
  const cycle = last?.key === key && now - last.time < 850 && last.length === text.length;
  const index = cycle ? (last.index + 1) % chars.length : 0;
  return { text: `${cycle ? text.slice(0, -1) : text}${chars[index]}`, last: { key, index, time: now, length: cycle ? text.length : text.length + 1 } };
}
const PINYIN = [
  ['nihao', '你好'], ['nihaoma', '你好吗'], ['nihaoa', '你好啊'], ['zaima', '在吗'], ['dengwoyixia', '等我一下'], ['fangxueyiqizou', '放学一起走'], ['fangxue', '放学'], ['mingtianjian', '明天见'], ['mingtian', '明天'], ['wananshuijiao', '晚安睡觉'], ['wanan', '晚安'], ['zaoshanghao', '早上好'], ['huijia', '回家'], ['xiazaijian', '下次见'], ['xiexie', '谢谢'], ['zaian', '在呀'], ['hao', '好'], ['buhao', '不好'], ['woaini', '我爱你'], ['xiangni', '想你'], ['zuoye', '作业'], ['jiaoyou', '交友'], ['qq', 'QQ'], ['xiakeliao', '下课聊'], ['haha', '哈哈'], ['shoudao', '收到'], ['wo', '我'], ['ni', '你'], ['hao', '好'], ['ma', '吗'], ['de', '的'], ['le', '了'], ['shi', '是'], ['zai', '在'], ['bu', '不'], ['you', '有'], ['ren', '人'], ['men', '们'], ['yi', '一'], ['er', '二'], ['san', '三'], ['si', '四'], ['wu', '五'], ['liu', '六'], ['qi', '七'], ['ba', '八'], ['jiu', '九'], ['ling', '零'], ['tian', '天'], ['ming', '明'], ['jian', '见'], ['xia', '下'], ['ke', '课'], ['shang', '上'], ['xue', '学'], ['fang', '放'], ['jia', '家'], ['deng', '等'], ['lai', '来'], ['qu', '去'], ['ai', '爱'], ['xiang', '想'], ['chi', '吃'], ['fan', '饭'], ['wan', '玩'], ['hui', '回'], ['peng', '朋'], ['you', '友'], ['jie', '杰'], ['yu', '宇'], ['hai', '海'], ['zi', '子'], ['xiao', '小'], ['da', '大'], ['li', '李'], ['wang', '王'], ['zhang', '张'], ['chen', '陈'], ['lin', '林'], ['yang', '杨'], ['liu', '刘'], ['sun', '孙'], ['qing', '晴'], ['an', '安'], ['xin', '心'], ['wen', '文'], ['yu', '雨'], ['chen', '晨'], ['guang', '光'], ['he', '和'], ['shu', '书'], ['ji', '机'], ['dian', '电'], ['hua', '话'], ['zhen', '真'], ['mei', '美'], ['bei', '北'], ['nan', '南'], ['dong', '东'], ['xi', '西'], ['zhao', '赵'], ['wu', '吴'], ['zhou', '周'], ['ma', '马'], ['xu', '徐'], ['hu', '胡'],
];
export const t9Digits = word => [...word.toLowerCase()].map(c => Object.keys(ABC).find(k => ABC[k].includes(c)) || '').join('');
export function candidates(digits) {
  if (!digits) return [];
  const hits = PINYIN.filter(([p]) => t9Digits(p).startsWith(digits));
  hits.sort((a, b) => Number(t9Digits(b[0]) === digits) - Number(t9Digits(a[0]) === digits));
  return [...new Set(hits.map(([, text]) => text))].slice(0, 8);
}
export function replyTo(text, id = 'xiaoyu') {
  if (/你好|在吗|在不在|hello|hi\b/i.test(text)) return '在呢！刚写完作业。你呢？';
  if (/游戏|贪吃蛇|打砖|飞行/.test(text)) return '我贪吃蛇又破纪录了，不服下课比一局？';
  if (/作业|上课|老师/.test(text)) return '数学最后一道我也没想出来，明天一起研究下。';
  if (/再见|拜拜|晚安|下了/.test(text)) return '嗯嗯，明天见！记得早点休息。';
  if (/放学|一起|走|等/.test(text)) return '好呀！老地方等你，不见不散。';
  if (/你是谁|真人|机器人|模拟/.test(text)) return '我是这部怀旧手机里的虚拟好友，不是真人哦。';
  if (/哈哈|嘿嘿|笑/.test(text)) return '哈哈哈，隔着屏幕都听到你在笑了。';
  return ({ xiaoyu: '嗯嗯，我在听。那时候能这样聊聊天就很开心了。', orange: '窗外的晚霞好好看。等有空，我们去海边吧。', ajie: '收到！明天课间再跟我慢慢说。', class: '阿杰：都在啊，明天别忘了带同学录！' })[id] || '嗯嗯，明天见面聊！';
}
export function snakeFood(body, random = Math.random, size = 18) {
  const free = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!body.some(p => p.x === x && p.y === y)) free.push({ x, y });
  return free.length ? free[Math.min(free.length - 1, Math.floor(random() * free.length))] : null;
}
export function createSnake(random = Math.random) {
  const body = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
  return { body, dir: { x: 1, y: 0 }, next: { x: 1, y: 0 }, food: snakeFood(body, random), score: 0, over: false, won: false, turned: false };
}
export function turnSnake(s, dir) {
  if (s.turned || dir.x === -s.dir.x && dir.y === -s.dir.y) return;
  s.next = dir; s.turned = true;
}
export function stepSnake(s, random = Math.random) {
  if (s.over) return s;
  const head = { x: s.body[0].x + s.next.x, y: s.body[0].y + s.next.y };
  const eat = s.food && head.x === s.food.x && head.y === s.food.y;
  const collisionBody = eat ? s.body : s.body.slice(0, -1);
  if (head.x < 0 || head.x >= 18 || head.y < 0 || head.y >= 18 || collisionBody.some(p => p.x === head.x && p.y === head.y)) { s.over = true; return s; }
  s.body.unshift(head); s.dir = { ...s.next }; s.turned = false;
  if (eat) { s.score += 10; s.food = snakeFood(s.body, random); if (!s.food) { s.over = true; s.won = true; } }
  else s.body.pop();
  return s;
}
export function createBricks() {
  return { score: 0, lives: 3, paddle: 85, x: 108, y: 185, vx: 1.65, vy: -2.05, launched: false, over: false, won: false,
    bricks: Array.from({ length: 30 }, (_, i) => ({ x: 9 + i % 6 * 34, y: 24 + Math.floor(i / 6) * 13, alive: true, color: Math.floor(i / 6) })) };
}
export function stepBricks(g, movement = 0, dt = 1) {
  if (g.over) return;
  dt = Math.min(2, dt); g.paddle = Math.max(2, Math.min(168, g.paddle + movement * 4 * dt));
  if (!g.launched) { g.x = g.paddle + 23; g.y = 192; return; }
  const oldY = g.y; g.x += g.vx * dt; g.y += g.vy * dt;
  if (g.x < 4 || g.x > 212) { g.vx *= -1; g.x = Math.max(4, Math.min(212, g.x)); }
  if (g.y < 5) { g.vy = Math.abs(g.vy); g.y = 5; }
  if (g.vy > 0 && g.y >= 197 && oldY <= 204 && g.x >= g.paddle - 3 && g.x <= g.paddle + 49) {
    g.vy = -Math.abs(g.vy); g.vx = (g.x - g.paddle - 23) / 14; g.y = 196;
  }
  for (const b of g.bricks) if (b.alive && g.x >= b.x - 3 && g.x <= b.x + 32 && g.y >= b.y - 3 && g.y <= b.y + 12) { b.alive = false; g.score += 10; g.vy *= -1; break; }
  if (!g.bricks.some(b => b.alive)) { g.over = true; g.won = true; }
  if (g.y > 224) { g.lives--; g.launched = false; if (g.lives <= 0) g.over = true; }
}
export function createFlight() { return { score: 0, lives: 3, x: 108, bullets: [], enemies: [], ticks: 0, over: false, invincible: 0, seed: 1 }; }
export function stepFlight(g, movement = 0, dt = 1, random = Math.random) {
  if (g.over) return;
  dt = Math.min(2, dt); g.x = Math.max(12, Math.min(204, g.x + movement * 3 * dt));
  g.ticks += dt; g.invincible = Math.max(0, g.invincible - dt);
  if (g.ticks >= g.seed) { g.enemies.push({ x: 12 + random() * 192, y: -12, speed: 0.6 + random() * 0.5 }); g.seed = g.ticks + Math.max(19, 62 - g.score / 20); }
  for (const b of g.bullets) b.y -= 4 * dt;
  for (const e of g.enemies) {
    e.y += e.speed * dt;
    for (const b of g.bullets) if (!e.dead && !b.dead && Math.abs(e.x - b.x) < 11 && Math.abs(e.y - b.y) < 12) { e.dead = true; b.dead = true; g.score += 20; }
    if (!e.dead && (e.y > 228 || (!g.invincible && Math.abs(e.x - g.x) < 15 && e.y > 182 && e.y < 212))) { e.dead = true; g.lives--; g.invincible = 60; }
  }
  g.enemies = g.enemies.filter(e => !e.dead); g.bullets = g.bullets.filter(b => !b.dead && b.y > -8);
  if (g.lives <= 0) g.over = true;
}
