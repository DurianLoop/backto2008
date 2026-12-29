import {
  APPS, STORAGE_KEY, candidates, createBricks, createFlight, createSnake,
  escapeHTML as esc, loadData, multiTap, replyTo, stepBricks, stepFlight,
  stepSnake, turnSnake, validateContact,
} from './core.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const phone = $('#phone');
const stage = $('#phone-stage');
const powerKey = $('#power-key');
const lcd = $('#lcd');
const screen = $('#screen');
const toastEl = $('#phone-toast');

const ICONS = {
  message: '<svg viewBox="0 0 40 40" fill="none"><path d="M6 9h28v20H18l-9 6v-6H6z" fill="#ecf8ff" stroke="#397fa9" stroke-width="1.6"/><path d="M11 15h18M11 20h14M11 25h10" stroke="#5691b7" stroke-width="1.5" stroke-linecap="round"/></svg>',
  contacts: '<svg viewBox="0 0 40 40" fill="none"><rect x="7" y="5" width="26" height="30" rx="2" fill="#f5fcff" stroke="#4b829c" stroke-width="1.5"/><path d="M11 9h4m-4 5h4m-4 5h4m-4 5h4" stroke="#5495b3" stroke-width="1.4"/><circle cx="23" cy="15" r="5" fill="#9ccbdd" stroke="#38728d"/><path d="M15 28c1-5 3-7 8-7s7 2 8 7" fill="#c0dfeb" stroke="#38728d" stroke-width="1.5"/></svg>',
  qq: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="18" rx="9" ry="12" fill="#1c232a"/><ellipse cx="17" cy="14" rx="2.2" ry="2.7" fill="white"/><ellipse cx="24" cy="14" rx="2.2" ry="2.7" fill="white"/><circle cx="17.4" cy="14.4" r=".8" fill="#1c232a"/><circle cx="24.4" cy="14.4" r=".8" fill="#1c232a"/><path d="M16 20q4 3 8 0l-4 3z" fill="#f4a426"/><path d="M12 22q-7 0-5 4 1 2 7 1m14-5q7 0 5 4-1 2-7 1M14 28q-1 6 6 5l2-3 2 3q7 1 6-5" fill="#1c232a"/></svg>',
  games: '<svg viewBox="0 0 40 40" fill="none"><rect x="4" y="11" width="32" height="20" rx="8" fill="#d9f0ed" stroke="#3b7880" stroke-width="1.5"/><path d="M11 19h8m-4-4v8" stroke="#3c7c84" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="18" r="1.5" fill="#dd7665"/><circle cx="31" cy="22" r="1.5" fill="#dd7665"/><path d="M22 15q3-6 7 0M21 28q5 5 10 0" stroke="#46929a" stroke-width="1.3" stroke-linecap="round"/></svg>',
  phone: '<svg viewBox="0 0 40 40" fill="none"><rect x="10" y="3" width="20" height="34" rx="4" fill="#d7e9f3" stroke="#4b6b81" stroke-width="1.7"/><rect x="13" y="7" width="14" height="21" rx="1" fill="#418bbd"/><path d="M15 24q5-11 10-2v4H15" fill="#8cc9e3"/><circle cx="20" cy="32" r="1.8" fill="#637a8d"/></svg>',
  settings: '<svg viewBox="0 0 40 40" fill="none"><path d="m16 5 2-2h4l2 5 4 2 5-1 2 4-3 4v5l3 4-2 4-5-1-4 2-2 5h-4l-2-5-4-2-5 1-2-4 3-4v-5l-3-4 2-4 5 1z" fill="#e6edf3" stroke="#617d91" stroke-width="1.4"/><circle cx="20" cy="19" r="6" fill="#92bbce" stroke="#4c7087" stroke-width="1.5"/></svg>',
  snake: '<svg viewBox="0 0 40 40" fill="none"><rect x="4" y="5" width="32" height="30" fill="#d5e4c8" stroke="#657d57"/><path d="M10 11h6v5h6v6h6v6h5" stroke="#527d39" stroke-width="4" stroke-linejoin="round" stroke-linecap="square"/><circle cx="32" cy="14" r="2.5" fill="#d27654"/></svg>',
  bricks: '<svg viewBox="0 0 40 40" fill="none"><rect x="7" y="6" width="11" height="6" rx="1" fill="#e59072"/><rect x="21" y="6" width="11" height="6" rx="1" fill="#e8c37b"/><rect x="7" y="15" width="11" height="6" rx="1" fill="#9abe8d"/><rect x="21" y="15" width="11" height="6" rx="1" fill="#8ab3ca"/><path d="M9 31h22" stroke="#51768e" stroke-width="3"/><circle cx="19" cy="25" r="2.5" fill="#4a7291"/></svg>',
  flight: '<svg viewBox="0 0 40 40" fill="none"><path d="m20 4 5 13 10 5v4l-10-2-1 8 4 3v2l-8-2-8 2v-2l4-3-1-8-10 2v-4l10-5z" fill="#f4f5e5" stroke="#647e72" stroke-width="1.5"/><path d="M17 6h6v4h-6z" fill="#df8875"/></svg>',
  media: '<svg viewBox="0 0 40 40" fill="none"><rect x="7" y="4" width="26" height="32" rx="3" fill="#d9edf5" stroke="#4b7187" stroke-width="1.5"/><path d="M14 9h12v14l-3-2-3 2-3-2-3 2z" fill="#5597b8"/><circle cx="20" cy="29" r="3" fill="#7ba6b8"/></svg>',
  calendar: '<svg viewBox="0 0 40 40" fill="none"><rect x="5" y="7" width="30" height="28" rx="2" fill="#f4f8f5" stroke="#507b91" stroke-width="1.5"/><path d="M5 13h30" stroke="#477b9d" stroke-width="6"/><path d="M12 4v7m16-7v7" stroke="#426278" stroke-width="2"/><path d="M11 19h3m5 0h3m5 0h3m-19 6h3m5 0h3m5 0h3m-19 6h3m5 0h3" stroke="#6c90a1" stroke-width="2"/></svg>',
  calculator: '<svg viewBox="0 0 40 40" fill="none"><rect x="7" y="4" width="26" height="32" rx="2" fill="#dce8ee" stroke="#4a7187" stroke-width="1.5"/><rect x="11" y="8" width="18" height="7" fill="#eaf3e6" stroke="#72927f"/><path d="M12 20h4m4 0h4m4 0h1m-17 6h4m4 0h4m4 0h1m-17 6h4m4 0h4m4 0h1" stroke="#5a7888" stroke-width="2" stroke-linecap="round"/></svg>',
  gallery: '<svg viewBox="0 0 40 40" fill="none"><rect x="5" y="6" width="30" height="28" rx="2" fill="#e7f2f7" stroke="#527b8f" stroke-width="1.5"/><circle cx="26" cy="14" r="3" fill="#e5bf6d"/><path d="m8 29 8-9 5 5 4-4 7 8v2H8z" fill="#70a3a5" stroke="#4e828a" stroke-width="1.2"/></svg>',
  browser: '<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="15" fill="#dceef2" stroke="#477b90" stroke-width="1.5"/><path d="M5 20h30M20 5c5 5 7 10 7 15s-2 10-7 15c-5-5-7-10-7-15s2-10 7-15z" stroke="#5688a0" stroke-width="1.3"/><path d="M9 12h22M9 28h22" stroke="#82a9b5"/></svg>',
  alarm: '<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="22" r="13" fill="#e5eff2" stroke="#527689" stroke-width="1.6"/><path d="M20 13v9l6 4" stroke="#477991" stroke-width="2" stroke-linecap="round"/><path d="M8 10 4 5m28 5 4-5" stroke="#6d8896" stroke-width="3" stroke-linecap="round"/></svg>',
  avatar: '<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="16" r="7" fill="#f0c1a4"/><path d="M12 14c0-11 17-12 17 0q-4-3-9-4-2 4-8 4" fill="#3b3b44"/><path d="M7 37q1-14 13-14t13 14" fill="#719bb2"/><path d="M17 16h.5m5 0h.5" stroke="#4c4544" stroke-linecap="round"/><path d="M18 20q2 2 4 0" stroke="#b87266" stroke-linecap="round"/></svg>',
};
const titles = {
  standby: '', menu: '主菜单', messages: '信息', recipients: '选择收件人', smsView: '收件箱', smsDetail: '收到的信息', smsCompose: '写信息',
  contacts: '通讯录', contactDetail: '联系人', addContact: '新增联系人', qq: '手机QQ', qqChat: 'QQ 聊天', games: '游戏', game: '游戏', calls: '通话记录',
  call: '呼叫号码', settings: '设置', wallpaper: '图像', confirm: '请确认', qqLogin: '手机QQ',
  media: '多媒体', calendar: '日历', calculator: '计算器', gallery: '图像', browser: '网络服务', alarm: '闹钟',
};
const ROUTES = new Set([...Object.keys(titles), 'boot']);
let saved = null;
try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* private browsing */ }
const data = loadData(saved);
const state = {
  powered: false,
  route: 'standby',
  selection: {},
  phoneNumber: '',
  contactId: '',
  smsId: '',
  selectedSms: '',
  composeName: '',
  composeReturn: 'messages',
  qqLogged: false,
  qqId: 'xiaoyu',
  typing: false,
  input: null,
  candidateDigits: '',
  candidateChoice: 0,
  pendingTap: null,
  phraseIndex: 0,
  activeGame: 'snake',
  game: null,
  gamePaused: true,
  gameMovement: 0,
  gameTimer: 0,
  gameAccumulator: 0,
  raf: 0,
  lastButton: null,
  toastTimer: 0,
  bootTimeout: 0,
  poweredAt: 0,
  lastClock: '',
  deleteContact: '',
  calc: { display: '0', first: null, op: '+', replace: true },
  calendarShift: 0,
  webPage: '',
  mediaPlaying: false,
  qqTab: 0,
  qqCollapsed: { friends: false, strangers: true, blacklist: true, mobile: true },
  qqCredentials: { account: '', password: '' },
  qqLoginFocus: 0,
  qqPrefs: { remember: false, invisible: false, silent: false, groups: true, blockMedia: true },
};
const buddies = [
  { id: 'xiaoyu', name: '小宇', face: 'avatar', online: true, signature: '下课一起去小卖部吗' },
  { id: 'orange', name: '橘子海', face: 'avatar', online: true, member: true, signature: '先写作业，晚点聊' },
  { id: 'ajie', name: '同桌阿杰', face: 'avatar', online: false, qzone: true, signature: '刚刚上线过' },
  { id: 'class', name: '初中同学群', face: 'message', online: true, signature: '群消息', group: true },
];
const escape = esc;

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; }
  catch { notify('存储空间不足'); return false; }
}
function clock() {
  const start = new Date(2008, 7, 9, 20, 8).getTime();
  const d = new Date(start + (state.poweredAt ? Date.now() - state.poweredAt : 0));
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function currentDate() { return '2008年8月9日 周六'; }
function icon(name) { return ICONS[name] || ICONS.phone; }
function notify(message, duration = 1550) {
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toastEl.classList.remove('visible'), duration);
}
function getAudio() {
  if (!data.sound) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try { const ctx = getAudio.ctx || (getAudio.ctx = new Ctx()); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  catch { return null; }
}
function tone(frequency, duration = .035, volume = .014, type = 'square') {
  const ctx = getAudio(); if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.value = frequency;
  gain.gain.setValueAtTime(.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + .007);
  gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration + .012);
}
function keyTone(key) { tone(({ up: 760, down: 630, left: 590, right: 810, ok: 920, softleft: 850, call: 670 }[key] || 720), .026, .009); }
function bootTone() { tone(615, .085, .017, 'sine'); }
function markSelected(route, total) { return total ? (state.selection[route] || 0) % total : 0; }
function move(route, amount, total) { if (total > 0) state.selection[route] = (markSelected(route, total) + amount + total) % total; }
function id() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`; }
function contactByNumber(number) { return data.contacts.find(c => c.number === number); }
function syncEditor() {
  const field=$('.editor-text'); if(field&&state.input){const limit=state.input.type==='contact'?(state.input.field==='number'?24:16):200;state.input.value=state.input.value.slice(0,limit);field.value=state.input.value;}
  const count=$('.editor-label span:last-child');if(count&&field)count.textContent=`${state.input.value.length}/${state.input.type==='contact'?(state.input.field==='number'?24:16):200}`;
  const candidatesBox=$('.candidate-list');if(candidatesBox)candidatesBox.innerHTML=candidates(state.candidateDigits).map((word,i)=>`<b class="${i===state.candidateChoice?'chosen':''}"><small>${i+1}</small>${escape(word)}</b>`).join('')||'<span class="candidate-empty">按 2–9 输入拼音码</span>';
  const digits=$('.input-status span:last-child');if(digits)digits.textContent=state.candidateDigits||'＃切换';
}
function acceptCandidate() {
  if(!state.input||!state.candidateDigits)return false;
  const list=candidates(state.candidateDigits),word=list[state.candidateChoice]||list[0];
  if(word)state.input.value+=word;else state.input.value+=state.candidateDigits;
  state.candidateDigits='';state.candidateChoice=0;state.pendingTap=null;syncEditor();return !!word;
}
function editDigit(key) {
  const input=state.input;if(!input)return;
  if(input.mode==='pinyin'){
    if(key==='0'){if(!acceptCandidate())input.value+=' ';syncEditor();return;}
    if(key==='1'){if(state.candidateDigits)acceptCandidate();input.value+=['，','。','？','！','、','1'][state.phraseIndex++%6];syncEditor();return;}
    const next=`${state.candidateDigits}${key}`.slice(-7),hits=candidates(next);
    if(!hits.length){if(state.candidateDigits)acceptCandidate();input.value+=key;syncEditor();return;}
    state.candidateDigits=next;state.candidateChoice=0;syncEditor();return;
  }
  if(input.mode==='number'){input.value+=key;syncEditor();return;}
  const result=multiTap(input.value,key,state.pendingTap||null);input.value=result.text;state.pendingTap=result.last;syncEditor();
}
function toggleInputMode(){if(state.candidateDigits)acceptCandidate();state.pendingTap=null;state.input.mode=state.input.mode==='pinyin'?'abc':state.input.mode==='abc'?'number':'pinyin';render();}
function eraseInput(){if(state.candidateDigits)state.candidateDigits=state.candidateDigits.slice(0,-1);else state.input.value=state.input.value.slice(0,-1);state.pendingTap=null;syncEditor();}
function setRoute(route, extra = {}) {
  if (!ROUTES.has(route)) return;
  cancelGame();
  state.input = null; state.candidateDigits = ''; state.pendingTap = null; state.typing = false;
  Object.assign(state, extra); state.route = route;
  state.selection[route] ??= 0;
  render();
}
function home() { cancelGame(); state.route = 'standby'; state.input = null; state.phoneNumber = ''; render(); }
function back() {
  if (state.route === 'standby') { setRoute('menu'); return; }
  if (state.route === 'menu') { home(); return; }
  if(state.route==='browser'&&state.webPage){state.webPage='';renderUtility('browser');return;}
  const destination = {
    contacts: 'menu', contactDetail: 'contacts', addContact: 'contacts',
    messages: 'menu', recipients: 'messages', smsView: 'messages', smsDetail: 'smsView', smsCompose: state.composeReturn || 'messages',
    qq: 'menu', qqLogin: 'menu', qqChat: 'qq', games: 'menu', game: 'games', calls: 'menu', call: 'standby', settings: 'menu', wallpaper: 'settings', confirm: 'contactDetail',
  }[state.route] || 'menu';
  setRoute(destination, state.route === 'call' ? { phoneNumber: '' } : {});
}
function inScreen(title, body, left = '', middle = '', right = '返回', className = '') {
  screen.innerHTML = `<div class="status-bar"><span class="status-left"><span class="signal"><i></i><i></i><i></i><i></i></span><span>中国移动</span></span><span class="status-right"><span>${clock()}</span><span class="battery"><i></i><i></i><i></i></span></span></div>${title ? `<div class="screen-title"><span>${escape(title)}</span><small>G</small></div>` : ''}<div class="screen-body ${className}" id="screen-body">${body}</div><div class="softbar"><span>${escape(left)}</span><span>${escape(middle)}</span><span>${escape(right)}</span></div>`;
}
function renderOff() { lcd.classList.add('is-off'); screen.innerHTML = '<div class="off-screen"></div>'; }
function boot() {
  if (state.powered) return;
  state.powered = true; state.poweredAt = Date.now(); state.route = 'boot'; lcd.classList.remove('is-off'); bootTone(); renderBoot();
  clearTimeout(state.bootTimeout); state.bootTimeout = setTimeout(() => { state.route = 'standby'; render(); }, 1250);
}
function togglePower() {
  if (!state.powered) { boot(); return; }
  state.powered = false; clearTimeout(state.bootTimeout); cancelGame(); renderOff();
}
function renderBoot() { inScreen('', '<div class="boot-screen"><strong>NOKIA</strong><div class="boot-loader"></div><span class="boot-date">2008年8月9日 周六</span></div>', '', '', ''); }
function wallpaper(index) {
  const palettes = [['#4c87b6', '#c3e2f1', '#6da6c8'], ['#497c96', '#bedcce', '#73aaae'], ['#526ca0', '#bbcee9', '#8398c8']];
  const [base, light, mid] = palettes[index] || palettes[0];
  return `<svg class="wallpaper" viewBox="0 0 240 300" preserveAspectRatio="none" aria-hidden="true"><rect width="240" height="300" fill="${base}"/><path d="M-30 254C25 150 161 233 270 76V300H-30Z" fill="${light}"/><path d="M-30 282C74 192 118 304 270 184V300H-30Z" fill="${mid}"/><path d="M-30 253C25 150 161 233 270 76" fill="none" stroke="#eefaff" stroke-opacity=".45" stroke-width="2"/></svg>`;
}
function renderStandby() {
  const unread = data.sms.filter(m => !m.read).length;
  const body = `${wallpaper(data.wallpaper)}<div class="standby-clock">${clock()}</div><div class="standby-date">${currentDate()}</div>${state.phoneNumber ? `<div class="standby-number">${escape(state.phoneNumber)}</div>` : ''}${unread ? `<div class="standby-message">${icon('message')}<span>${unread}条未读信息</span></div>` : ''}`;
  inScreen('', body, '菜单', '选择', '通讯录', 'standby');
}
function appRows(route) {
  if (route === 'contacts') return data.contacts.map(c => ({ label: c.name, sub: c.number, icon: icon('avatar'), action: () => setRoute('contactDetail', { contactId: c.id }) }));
  if (route === 'recipients') return data.contacts.map(c => ({label:c.name,sub:c.number,action:()=>compose(c.name,c.number)}));
  if (route === 'messages') {
    const groups = new Map();
    for (const m of data.sms) { const key = m.number; const old = groups.get(key); if (!old || m.time >= old.last.time) groups.set(key, { name: m.from, number: m.number, last: m }); }
    return [...groups.values()].map(g => ({ label: g.name, sub: `${g.last.time}　${g.last.text}`, action: () => setRoute('smsView', { phoneNumber: g.number }) }));
  }
  if (route === 'qq') return qqRows().filter(row => row.kind === 'friend').map(b => ({ label: b.name, sub: b.signature, icon: icon(b.face), action: () => openChat(b.id) }));
  if (route === 'games') return [
    { label: '贪吃蛇', sub: `纪录 ${data.scores.snake}`, icon: icon('snake'), action: () => startGame('snake') },
    { label: '打砖块', sub: `纪录 ${data.scores.bricks}`, icon: icon('bricks'), action: () => startGame('bricks') },
    { label: '像素飞行', sub: `纪录 ${data.scores.flight}`, icon: icon('flight'), action: () => startGame('flight') },
  ];
  if (route === 'calls') return data.calls.map(c => ({ label: c.name, sub: `${c.time}　${c.number}`, icon: icon('avatar'), action: () => call(c.name, c.number) }));
  if (route === 'gallery') return [0,1,2].map(i => ({ label: `壁纸 ${i+1}`, sub: i===data.wallpaper?'当前壁纸':'设为待机画面', icon: icon('gallery'), action: () => { data.wallpaper=i; save(); render(); } }));
  if (route === 'browser') return [
    { label: '移动梦网', sub: '书签', icon: icon('browser'), action: () => { state.webPage='移动梦网'; render(); } },
    { label: '手机QQ', sub: '书签', icon: icon('qq'), action: () => { state.webPage='手机QQ'; render(); } },
    { label: '同学录', sub: '书签', icon: icon('contacts'), action: () => { state.webPage='同学录'; render(); } },
  ];
  if (route === 'settings') return [
    { label: `提示音　${data.sound ? '开启' : '关闭'}`, icon: data.sound ? '♪' : '♫', action: () => { data.sound = !data.sound; save(); render(); } },
    { label: '壁纸', sub: `蓝色 ${data.wallpaper + 1} / 3`, icon: '▧', action: () => { data.wallpaper = (data.wallpaper + 1) % 3; save(); render(); } },
  ];
  return [];
}
function menuIndex() { return markSelected('menu', APPS.length); }
function renderMenu() {
  const index = menuIndex();
  const current=APPS[index];
  const body = `<div class="app-grid">${APPS.map((app, i) => `<div class="app-cell ${i === index ? 'selected' : ''}" aria-current="${i === index}">${icon(app.icon)}<span>${app.name}</span></div>`).join('')}</div><div class="menu-name">${current.name}　${index+1} / ${APPS.length}</div>`;
  inScreen('主菜单', body, '选择', '', '退出', 'menu-body');
}
function renderCalendar() {
  const date=new Date(2008,7+state.calendarShift,1), year=date.getFullYear(), month=date.getMonth();
  const first=date.getDay(), days=new Date(year,month+1,0).getDate();
  const cells=Array.from({length:42},(_,i)=>{const day=i-first+1;if(day<1||day>days)return '<td></td>';return `<td class="${year===2008&&month===7&&day===9?'today':''}">${day}</td>`;}).join('');
  const rows=Array.from({length:6},(_,r)=>`<tr>${cells.slice(r*0,r*0)}</tr>`);
  const grid=Array.from({length:6},(_,r)=>`<tr>${Array.from({length:7},(_,c)=>{const day=r*7+c-first+1;return day<1||day>days?'<td></td>':`<td class="${year===2008&&month===7&&day===9?'today':''}">${day}</td>`;}).join('')}</tr>`).join('');
  inScreen('日历', `<div class="calendar-heading"><span>◂</span><strong>${year}年${month+1}月</strong><span>▸</span></div><table class="calendar"><thead><tr>${['日','一','二','三','四','五','六'].map(d=>`<th>${d}</th>`).join('')}</tr></thead><tbody>${grid}</tbody></table><div class="calendar-foot">${year===2008&&month===7?'8月9日　星期六':''}</div>`, '选项', '查看', '返回');
}
function renderCalculator() {
  const c=state.calc;
  inScreen('计算器', `<div class="calculator"><div class="calc-memory">${c.first===null?'计算结果':`${c.first} ${c.op}`}</div><div class="calc-display">${escape(c.display)}</div><div class="calc-operators"><span class="chosen">＋</span><span>－</span><span>×</span><span>÷</span></div><div class="calc-help">数字键输入　＃切换运算　中间键计算</div></div>`, '清除', c.op, '返回');
}
function renderUtility(route) {
  if(route==='calendar')return renderCalendar();
  if(route==='calculator')return renderCalculator();
  if(route==='gallery')return renderList('gallery');
  if(route==='browser'&&state.webPage){
    inScreen(state.webPage, `<div class="wap-page"><div class="wap-logo">${state.webPage==='手机QQ'?'QQ':'移动梦网'}</div><div class="wap-address">wap.${state.webPage==='手机QQ'?'qq':'monternet'}.cn</div><div class="screen-empty">无法连接到网络<br>请检查网络设置</div></div>`, '书签', '', '返回');return;
  }
  if(route==='browser')return renderList('browser');
  if(route==='alarm'){
    inScreen('闹钟', `<div class="alarm-clock">${data.alarm?'07:00':'--:--'}</div><div class="alarm-days">${data.alarm?'工作日　重复':'闹钟已关闭'}</div><div class="screen-empty">${data.alarm?'铃声：标准':'左软键开启闹钟'}</div>`, data.alarm?'关闭':'开启', '设置', '返回');return;
  }
  if(route==='media'){
    inScreen('音乐播放器', `<div class="media-cover"><span>♪</span><small>存储卡音乐</small></div><div class="media-track">${state.mediaPlaying?'正在播放':'没有曲目'}</div>`, state.mediaPlaying?'暂停':'播放', '选项', '返回');return;
  }
}
function calculatorKey(key) {
  const c=state.calc;
  if(/^\d$/.test(key)){c.display=c.replace?key:(c.display==='0'?key:c.display+key).slice(0,12);c.replace=false;renderCalculator();return;}
  if(key==='#'){const ops=['+','−','×','÷'];if(c.first===null){c.first=Number(c.display);c.op='+';}else c.op=ops[(ops.indexOf(c.op)+1)%ops.length];c.replace=true;renderCalculator();return;}
  if(key==='*'||key==='softleft'){state.calc={display:'0',first:null,op:'+',replace:true};renderCalculator();return;}
  if(key==='ok'){
    if(c.first===null){c.first=Number(c.display);c.replace=true;renderCalculator();return;}
    const b=Number(c.display), a=c.first, result=c.op==='+'?a+b:c.op==='−'?a-b:c.op==='×'?a*b:b===0?'错误':a/b;
    c.display=String(typeof result==='number'?Number(result.toFixed(8)):result);c.first=null;c.replace=true;renderCalculator();
  }
}
function renderList(route) {
  const rows = appRows(route); const index = markSelected(route, rows.length);
  const markup = rows.length ? rows.map((row, i) => `<div class="list-row ${route === 'games' ? 'game-list-row' : ''} ${i === index ? 'selected' : ''}" aria-current="${i === index}">${row.icon ? `<span class="row-icon">${row.icon}</span>` : ''}<span class="row-label">${escape(row.label)}${row.sub ? `<small>${escape(row.sub)}</small>` : ''}</span><span class="row-arrow">›</span></div>`).join('') : '<div class="screen-empty">这里还没有记录</div>';
  const left = route === 'contacts' ? '新增' : route === 'messages' ? '新建' : route === 'qq' ? '在线' : route === 'games' ? '打开' : route === 'gallery' ? '设为' : route === 'browser' ? (state.webPage?'打开':'选项') : '';
  inScreen(titles[route], markup, left, '选择', '返回');
  $('.list-row.selected', screen)?.scrollIntoView({ block: 'nearest' });
}
const qqTabNames = ['好友', '最近', '群组'];
function qqRows() {
  if (state.qqTab === 1) {
    const recent = buddies.filter(b => data.chats[b.id]?.length).sort((a, b) => {
      const ta = data.chats[a.id]?.at(-1)?.time || '', tb = data.chats[b.id]?.at(-1)?.time || '';
      return tb.localeCompare(ta);
    });
    return recent.map(b => ({ kind: 'friend', ...b }));
  }
  if (state.qqTab === 2) return [{ kind: 'friend', ...buddies.find(b => b.id === 'class') }];
  const rows = [
    { kind: 'section', id: 'friends', label: '我的好友', count: 3 },
    ...(state.qqCollapsed.friends ? [] : buddies.filter(b => !b.group).map(b => ({ kind: 'friend', ...b }))),
    { kind: 'section', id: 'strangers', label: '陌生人' },
    ...(state.qqCollapsed.strangers ? [] : [{ kind: 'empty', label: '暂无陌生人' }]),
    { kind: 'section', id: 'blacklist', label: '黑名单' },
    ...(state.qqCollapsed.blacklist ? [] : [{ kind: 'empty', label: '暂无黑名单联系人' }]),
    { kind: 'section', id: 'mobile', label: '在线手机QQ' },
    ...(state.qqCollapsed.mobile ? [] : buddies.filter(b => b.online).map(b => ({ kind: 'friend', ...b }))),
  ];
  return rows;
}
function renderQQ() {
  const rows = qqRows(), selected = markSelected('qq', rows.length);
  const profile = `<div class="qq-self"><span class="qq-self-icon">${icon('qq')}</span><span class="qq-self-copy"><b>${escape(data.nickname)}</b><small><i class="qq-online-dot"></i>在线　个性签名：今天也要开心</small></span><span class="qq-self-arrow">›</span></div>`;
  const tabs = `<div class="qq-home-tabs">${qqTabNames.map((name, i) => `<span class="${i === state.qqTab ? 'active' : ''}">${name}</span>`).join('')}</div>`;
  let bodyRows;
  if (!rows.length) bodyRows = '<div class="qq-empty">暂无最近联系人<br><small>与好友开始一次聊天后，会显示在这里</small></div>';
  else bodyRows = rows.map((row, i) => {
    const active = i === selected ? 'selected' : '';
    if (row.kind === 'section') return `<div class="qq-group-row ${active}"><span class="qq-disclosure">${state.qqCollapsed[row.id] ? '＋' : '－'}</span><b>${escape(row.label)}</b>${row.count ? `<small>${row.count}</small>` : ''}</div>`;
    if (row.kind === 'empty') return `<div class="qq-empty-row ${active}">${escape(row.label)}</div>`;
    return `<div class="qq-friend-row ${active}"><span class="qq-friend-avatar ${row.online ? 'is-online' : 'is-away'}">${icon(row.face)}</span><span class="qq-friend-copy"><b class="${row.member ? 'qq-member' : ''}">${escape(row.name)}</b><small>${escape(row.signature)}${row.qzone ? '　<span class="qq-qzone">空</span>' : ''}</small></span><i class="qq-presence ${row.online ? 'online' : ''}"></i></div>`;
  }).join('');
  const hint = state.qqTab === 0 ? '* 收起分组　# 展开分组' : '左右切换标签　5 打开消息';
  inScreen('手机QQ', `${profile}${tabs}<div class="qq-home-list" id="qq-home-list">${bodyRows}</div><div class="qq-home-hint">${hint}</div>`, '菜单', '操作', '返回');
  $('.qq-home-list .selected', screen)?.scrollIntoView({ block: 'nearest' });
}
function contactActions(contact) { return [
  { label: '拨打电话', icon: '☎', action: () => call(contact.name, contact.number) },
  { label: '发送信息', icon: icon('message'), action: () => compose(contact.name, contact.number, 'contactDetail') },
  { label: '编辑号码', icon: '✎', action: () => editContact(contact) },
  { label: '删除号码', icon: '−', action: () => setRoute('confirm', { deleteContact: contact.id }) },
]; }
function renderContactDetail() {
  const contact = data.contacts.find(c => c.id === state.contactId); if (!contact) { setRoute('contacts'); return; }
  const body = `<div class="detail-card"><div class="detail-avatar">${icon('avatar')}</div><h3>${escape(contact.name)}</h3><div class="detail-number">${escape(contact.number)}</div></div>${contactActions(contact).map((r,i) => `<div class="list-row ${i === markSelected('contactDetail',4) ? 'selected' : ''}"><span class="row-label">${r.label}</span><span class="row-arrow">›</span></div>`).join('')}`;
  inScreen(titles.contactDetail, body, '呼叫', '选择', '返回');
}
function renderSmsView() {
  const messages = data.sms.filter(m => m.number === state.phoneNumber); if (!messages.length) { setRoute('messages'); return; }
  for (const message of messages) message.read = true; save();
  const rows = messages.map((m,i) => `<div class="list-row ${i === markSelected('smsView',messages.length) ? 'selected' : ''}"><span class="row-label">${m.outgoing ? '我' : escape(m.from)}<small>${m.time}　${escape(m.text)}</small></span><span class="row-arrow">›</span></div>`).join('');
  inScreen('收件箱', `<div class="message-info">${escape(contactByNumber(state.phoneNumber)?.name || messages.at(-1).from)}　${escape(state.phoneNumber)}</div>${rows}`, '回复', '选择', '返回');
}
function renderSmsDetail() {
  const m = data.sms.find(v => v.id === state.smsId); if (!m) { setRoute('messages'); return; }
  inScreen('收到的信息', `<div class="message-info">${escape(m.from)}　${m.time}</div><div class="message-text">${escape(m.text)}</div>`, '回复', '选择', '返回');
}
function renderInput() {
  const input = state.input; if (!input) return;
  const label = input.type === 'contact' ? (input.field === 'name' ? '姓名' : '电话号码') : input.type === 'sms' ? `发送给 ${state.composeName || '好友'}` : 'QQ消息';
  const limit=input.type==='contact'?(input.field==='number'?24:16):200;
  const placeholder=input.field==='number'?'输入电话号码':'可直接键入，或按九宫格输入';
  const choices=candidates(state.candidateDigits);
  const body = `<div class="editor-label"><span>${escape(label)}</span><span class="editor-count">${input.value.length}/${limit}</span></div><textarea id="editor-text" class="editor-text ${input.type==='contact'?'short':''}" aria-label="${escape(label)}" placeholder="${placeholder}" maxlength="${limit}" spellcheck="false">${escape(input.value)}</textarea><div class="input-status"><span>${input.mode==='pinyin'?'拼音 T9':input.mode==='abc'?'abc 多次按键':'123 数字'}</span><span>${escape(state.candidateDigits)}</span></div><div class="candidate-box"><div class="candidate-list">${choices.map((word,i)=>`<b class="${i===state.candidateChoice?'chosen':''}"><small>${i+1}</small>${escape(word)}</b>`).join('')||'<span class="candidate-empty">按 2–9 输入拼音码</span>'}</div><div class="editor-help">中间键选词　0 上屏空格　＃切换输入法</div></div>`;
  const left = input.type==='contact'&&input.field==='name'?'下一项':input.type==='contact'?'保存':'发送';
  inScreen(titles[state.route], body, left, state.candidateDigits?'选词':'', '返回', 'editor-body');
  const field=$('#editor-text');
  field?.addEventListener('input',()=>{if(!state.input)return;state.input.value=field.value.slice(0,limit);state.candidateDigits='';state.candidateChoice=0;state.pendingTap=null;syncEditor();});
}

function initContact(contact = null) {
  setRoute('addContact', { input: { type: 'contact', mode: 'pinyin', value: contact?.name || '', name: contact?.name || '', number: contact?.number || '', field: 'name', existingId: contact?.id || null } });
}
function compose(name, number, from = 'messages') {
  setRoute('smsCompose', { composeName: name, phoneNumber: number, composeReturn: from, input: { type: 'sms', mode: 'pinyin', value: '' } });
}
function openChat(id) {
  state.qqId = id;
  if (!data.chats[id]) data.chats[id] = [];
  save(); setRoute('qqChat');
}
function renderQQLogin() {
  const focus = state.qqLoginFocus;
  const options = [
    ['remember', '记住密码'], ['invisible', '隐身登录'], ['silent', '静音登录'],
    ['groups', '接收群消息'], ['blockMedia', '屏蔽图片语音'],
  ];
  const fields = `<div class="qq-auth-field ${focus === 0 ? 'focused' : ''}"><span>帐号</span><b>${escape(state.qqCredentials.account) || '请输入QQ号码'}</b></div><div class="qq-auth-field ${focus === 1 ? 'focused' : ''}"><span>密码</span><b>${state.qqCredentials.password ? '●'.repeat(Math.min(12, state.qqCredentials.password.length)) : '请输入密码'}</b></div>`;
  const checks = options.map(([key, label], i) => `<div class="qq-auth-option ${focus === i + 2 ? 'focused' : ''}"><i>${state.qqPrefs[key] ? '✓' : ''}</i>${label}</div>`).join('');
  const body = `<div class="qq-auth"><div class="qq-auth-brand"><span>${icon('qq')}</span><b>手机QQ</b><small>2008 Beta2</small></div>${fields}<div class="qq-auth-options">${checks}</div></div>`;
  inScreen('用户登录', body, '切换', '', '登录');
}
function renderChat() {
  const buddy = buddies.find(b => b.id === state.qqId) || buddies[0];
  const messages = data.chats[buddy.id] || [];
  const body = `<div class="qq-chat-person"><span class="qq-friend-avatar ${buddy.online ? 'is-online' : 'is-away'}">${icon(buddy.face)}</span><span><b>${escape(buddy.name)}</b><small>${buddy.group ? '群消息' : buddy.online ? '在线' : '离线'}</small></span><span class="qq-chat-menu">选项　⌄</span></div><div class="qq-chat-record-label">聊天记录</div><div class="chat-log" id="chat-log">${messages.length ? messages.map(m => `<div class="chat-message ${m.me ? 'me' : ''}"><div class="sender">${escape(m.me ? data.nickname : m.from || buddy.name)}　${escape(m.time || '')}</div><div class="chat-text">${escape(m.text)}</div></div>`).join('') : '<div class="qq-no-record">暂无聊天记录</div>'}</div><div class="qq-chat-foot">* 表情　# 常用语</div>`;
  inScreen('手机QQ', body, '写消息', '记录', '返回');
  const log = $('#chat-log'); if (log) log.scrollTop = log.scrollHeight;
}
function beginChatInput() {
  const buddy = buddies.find(b => b.id === state.qqId);
  setRoute('smsCompose', { composeName: buddy?.name || '好友', composeReturn: 'qqChat', input: { type: 'chat', mode: 'pinyin', value: '' } });
}
function sendChat() {
  const text = state.input?.value?.trim(); if (!text) { notify('写一句你想说的话'); return; }
  const id = state.qqId, time = clock(); data.chats[id] ||= [];
  data.chats[id].push({ me: true, text, time }); data.chats[id] = data.chats[id].slice(-80); save();
  state.input = null; state.route = 'qqChat'; render(); notify('消息已发送');
}
function startGame(gameId) {
  state.activeGame = gameId; state.game = gameId === 'snake' ? createSnake() : gameId === 'bricks' ? createBricks() : createFlight();
  state.gamePaused = true; state.gameAccumulator = 0; setRoute('game');
}
function gameKey(key) {
  const g=state.game;if(!g)return;
  if(key==='softright'||key==='end'){setRoute('games');return;}
  if(g.over){if(key==='ok'||key==='5')startGame(state.activeGame);return;}
  if(key==='softleft'){state.gamePaused=!state.gamePaused;render();if(!state.gamePaused)runGame();return;}
  if(state.gamePaused){if(key==='ok'||key==='5'){state.gamePaused=false;if(state.activeGame==='bricks')g.launched=true;render();runGame();}return;}
  if(state.activeGame==='snake'){const d={up:{x:0,y:-1},2:{x:0,y:-1},down:{x:0,y:1},8:{x:0,y:1},left:{x:-1,y:0},4:{x:-1,y:0},right:{x:1,y:0},6:{x:1,y:0}}[key];if(d)turnSnake(g,d);if(key==='ok'||key==='5'){state.gamePaused=true;render();}}
  else if(key==='left'||key==='4')state.gameMovement=-1;
  else if(key==='right'||key==='6')state.gameMovement=1;
  else if(key==='ok'||key==='5'||key==='up'||key==='2'){if(state.activeGame==='bricks')g.launched=true;else if(g.bullets.length<20)g.bullets.push({x:g.x,y:191});}
}
function renderGame() {
  const g = state.game, name = ({ snake: '贪吃蛇', bricks: '打砖块', flight: '像素飞行' })[state.activeGame];
  inScreen(name, `<div class="game-shell"><div class="game-hud"><span>分数 ${g.score}</span><span>纪录 ${data.scores[state.activeGame]}</span><span>${g.lives ?? ''}</span></div><div class="game-canvas-wrap"><canvas id="game-canvas" width="216" height="216" aria-label="${name}"></canvas>${state.gamePaused || g.over ? `<div class="game-overlay"><div class="pixel-art">${state.activeGame === 'snake' ? '▰ · ▣' : state.activeGame === 'bricks' ? '▧ ▧ ▧' : '▲ · ·'}</div><h3>${g.over ? (g.won ? '过关' : '游戏结束') : name}</h3><p>${g.over ? `得分 ${g.score}` : '方向键移动<br>数字键 2/4/6/8 也可以'}</p><span class="press-five">${g.over ? '按 5 再玩' : '按 5 开始'}</span></div>` : ''}</div><div class="game-hint">中间键暂停　挂机键退出</div></div>`, state.gamePaused ? '开始' : '暂停', '选择', '退出');
  drawGame();
}
function drawGame() {
  const canvas = $('#game-canvas'); const g = state.game; if (!canvas || !g) return;
  const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#cfdebf'; ctx.fillRect(0,0,216,216);
  if (state.activeGame === 'snake') {
    ctx.strokeStyle = '#b7c9a7'; ctx.lineWidth = .5;
    for (let i=0;i<=18;i++){ctx.beginPath();ctx.moveTo(i*12,0);ctx.lineTo(i*12,216);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*12);ctx.lineTo(216,i*12);ctx.stroke();}
    if (g.food) { ctx.fillStyle='#ca6f58';ctx.fillRect(g.food.x*12+2,g.food.y*12+2,8,8); }
    g.body.forEach((p,i)=>{ctx.fillStyle=i?'#578045':'#365b3a';ctx.fillRect(p.x*12+1,p.y*12+1,10,10);});
  } else if (state.activeGame === 'bricks') {
    const colors=['#d27865','#deaa5f','#7d9b67','#6c93aa','#9b87a8'];
    for (const b of g.bricks) if (b.alive){ctx.fillStyle=colors[b.color];ctx.fillRect(b.x,b.y,30,9);}
    ctx.fillStyle='#527269';ctx.fillRect(g.paddle,204,48,4);ctx.fillStyle='#567f57';ctx.fillRect(g.x,g.y,5,5);
  } else {
    ctx.fillStyle='#82978e'; for(const e of g.enemies){ctx.beginPath();ctx.moveTo(e.x,e.y+8);ctx.lineTo(e.x-10,e.y-6);ctx.lineTo(e.x,e.y-2);ctx.lineTo(e.x+10,e.y-6);ctx.fill();}
    ctx.fillStyle='#759a83'; for(const b of g.bullets)ctx.fillRect(b.x-1,b.y,2,7);
    ctx.fillStyle='#698c73';ctx.beginPath();ctx.moveTo(g.x,181);ctx.lineTo(g.x-11,205);ctx.lineTo(g.x+11,205);ctx.fill();
  }
}
function runGame() {
  cancelGame(); let last=performance.now();
  const frame=now=>{
    if(state.route!=='game'||state.gamePaused||!state.game||state.game.over)return;
    const elapsed=Math.min(60,now-last),dt=elapsed/16.667;last=now;
    if(state.activeGame==='snake'){state.gameAccumulator+=elapsed;if(state.gameAccumulator>=Math.max(90,165-state.game.score/5)){stepSnake(state.game);state.gameAccumulator=0;}}
    else if(state.activeGame==='bricks')stepBricks(state.game,state.gameMovement,dt);
    else stepFlight(state.game,state.gameMovement,dt);
    if(state.game.score>data.scores[state.activeGame]){data.scores[state.activeGame]=state.game.score;save();}
    const hud=$('.game-hud');
    if(hud){hud.children[0].textContent=`分数 ${state.game.score}`;hud.children[1].textContent=`纪录 ${data.scores[state.activeGame]}`;hud.children[2].textContent=state.game.lives??'';}
    drawGame();
    if(state.game.over){state.gamePaused=true;renderGame();return;}
    state.raf=requestAnimationFrame(frame);
  };
  state.raf=requestAnimationFrame(frame);
}
function cancelGame(){cancelAnimationFrame(state.raf);clearInterval(state.gameTimer);state.gameMovement=0;}
function call(name, number) {
  data.calls.unshift({ name, number, time: clock() }); data.calls=data.calls.slice(0,30); save();
  setRoute('call',{callName:name,phoneNumber:number});
}
function renderCall() {
  inScreen('拨号中', `<div class="call-screen">${icon('avatar')}<div class="call-name">${escape(state.callName || '未命名号码')}</div><div class="call-number">${escape(state.phoneNumber)}</div><div class="call-label">正在呼叫</div></div>`, '', '挂机', '挂机');
}
function editContact(contact) {
  setRoute('addContact',{input:{type:'contact',mode:'pinyin',value:contact.name,name:contact.name,number:contact.number,field:'name',existingId:contact.id}});
}
function saveContact() {
  const v=state.input;
  if(v.field==='name'){
    if(!v.value.trim()){notify('先输入姓名');return;}
    v.name=v.value.trim();v.value=v.number;v.field='number';v.mode='number';render();return;
  }
  const error=validateContact(v.name,v.value.trim());if(error){notify(error);return;}
  if(v.existingId){const c=data.contacts.find(x=>x.id===v.existingId);if(c)Object.assign(c,{name:v.name,number:v.value.trim()});}
  else data.contacts.push({id:id(),name:v.name,number:v.value.trim()});
  save();setRoute('contacts');notify('联系人已保存');
}
function saveSms() {
  const text=state.input?.value?.trim();if(!text){notify('写一句你想说的话');return;}
  data.sms.unshift({id:id(),from:state.composeName||'好友',number:state.phoneNumber||data.contacts[0]?.number||'13900002008',text,time:clock(),outgoing:true,read:true});
  save();setRoute(state.composeReturn==='contactDetail'?'contactDetail':'messages');notify('信息已发送');
}
function openQQHome() {
  state.qqLogged = true;
  state.qqTab = 0;
  setRoute('qq');
}
function toggleQQLoginOption() {
  const key = ['remember', 'invisible', 'silent', 'groups', 'blockMedia'][state.qqLoginFocus - 2];
  if (!key) return;
  state.qqPrefs[key] = !state.qqPrefs[key];
  renderQQLogin();
}
function selectQQRow() {
  const rows = qqRows(), row = rows[markSelected('qq', rows.length)];
  if (!row) return;
  if (row.kind === 'section') {
    state.qqCollapsed[row.id] = !state.qqCollapsed[row.id];
    renderQQ();
  } else if (row.kind === 'friend') openChat(row.id);
}
function toggleQQGroup(expand) {
  const row = qqRows()[markSelected('qq', qqRows().length)];
  if (row?.kind !== 'section') return;
  state.qqCollapsed[row.id] = !expand;
  renderQQ();
}
function confirmAction() {
  if(state.route==='menu'){
    const app=APPS[menuIndex()];if(!app)return;
    if(app.id==='qq'&&!state.qqLogged){setRoute('qqLogin');return;}
    setRoute(app.id);return;
  }
  if(state.route==='qqLogin'){
    if(state.qqLoginFocus >= 2 && state.qqLoginFocus <= 6) toggleQQLoginOption();
    else openQQHome();
    return;
  }
  if(state.route==='qq'){selectQQRow();return;}
  if(['contacts','messages','recipients','qq','games','calls','settings','gallery','browser'].includes(state.route)){
    const row=appRows(state.route)[markSelected(state.route,appRows(state.route).length)];row?.action?.();return;
  }
  if(state.route==='contactDetail'){
    const c=data.contacts.find(x=>x.id===state.contactId);if(!c)return;
    const action=contactActions(c)[markSelected('contactDetail',4)];action?.action?.();return;
  }
  if(state.route==='smsView'){
    const msg=data.sms.filter(m=>m.number===state.phoneNumber)[markSelected('smsView',data.sms.filter(m=>m.number===state.phoneNumber).length)];if(msg){state.smsId=msg.id;setRoute('smsDetail');}return;
  }
  if(state.route==='smsDetail'){compose(contactByNumber(state.phoneNumber)?.name||'',state.phoneNumber);return;}
  if(state.route==='smsCompose'){state.input?.type==='chat'?sendChat():saveSms();return;}
  if(state.route==='addContact'){saveContact();return;}
  if(state.route==='qqChat'){beginChatInput();return;}
  if(state.route==='call'){home();return;}
  if(state.route==='game'){
    if(state.game.over){startGame(state.activeGame);return;}
    state.gamePaused=!state.gamePaused;render();if(!state.gamePaused)runGame();return;
  }
  if(state.route==='browser'&&state.webPage){notify('无法连接到网络');return;}
  if(state.route==='confirm'){
    if(markSelected('confirm',2)===0){data.contacts=data.contacts.filter(c=>c.id!==state.deleteContact);save();setRoute('contacts');notify('联系人已删除');}
    else setRoute('contactDetail',{contactId:state.deleteContact});return;
  }
  if(state.route==='standby')setRoute('menu');
}
function softLeft() {
  if(state.route==='standby'){setRoute('menu');return;}
  if(state.route==='contacts'){initContact();return;}
  if(state.route==='messages'){setRoute('recipients');return;}
  if(state.route==='contactDetail'){const c=data.contacts.find(x=>x.id===state.contactId);if(c)call(c.name,c.number);return;}
  if(state.route==='smsView'||state.route==='smsDetail'){compose(contactByNumber(state.phoneNumber)?.name||'',state.phoneNumber);return;}
  if(state.route==='qqLogin'){if(state.qqLoginFocus>=2&&state.qqLoginFocus<=6)toggleQQLoginOption();return;}
  if(state.route==='qq'){selectQQRow();return;}
  if(state.route==='qqChat'){beginChatInput();return;}
  if(state.route==='game'){state.gamePaused=!state.gamePaused;render();if(!state.gamePaused)runGame();return;}
  if(state.route==='calculator'){state.calc={display:'0',first:null,op:'+',replace:true};renderCalculator();return;}
  if(state.route==='alarm'){data.alarm=!data.alarm;save();renderUtility('alarm');return;}
  if(state.route==='media'){state.mediaPlaying=!state.mediaPlaying;renderUtility('media');return;}
  if(state.route==='smsCompose'){state.input?.type==='chat'?sendChat():saveSms();return;}
  if(state.route==='addContact'){saveContact();return;}
  confirmAction();
}
function handleKey(key) {
  if (key === 'power') { togglePower(); return; }
  if (!state.powered || state.route === 'boot') return;
  tone(({up:760,down:630,left:590,right:810,ok:920,softleft:850,call:670}[key]||720),.025,.008);
  if(state.route==='game'){gameKey(key);return;}
  if(state.route==='calculator'){if(key==='softright'){back();return;}if(key==='end'){home();return;}calculatorKey(key);return;}
  if(state.route==='alarm'&&key==='softleft'){data.alarm=!data.alarm;save();renderUtility('alarm');return;}
  if(state.route==='media'&&key==='softleft'){state.mediaPlaying=!state.mediaPlaying;renderUtility('media');return;}
  if(state.input&&['addContact','smsCompose'].includes(state.route)){
    if(key==='softleft'){if(state.candidateDigits)acceptCandidate();if(state.route==='addContact')saveContact();else state.input?.type==='chat'?sendChat():saveSms();return;}
    if(key==='softright'){back();return;}
    if(key==='end'){home();return;}
    if(/^[0-9]$/.test(key))editDigit(key);
    else if(key==='#')toggleInputMode();
    else if(key==='*'){if(state.candidateDigits)acceptCandidate();state.input.value+=['，','。','？','！','、','1'][state.phraseIndex++%6];syncEditor();}
    else if(key==='left')eraseInput();
    else if((key==='right'||key==='down')&&state.candidateDigits){const n=candidates(state.candidateDigits).length;if(n)state.candidateChoice=(state.candidateChoice+1)%n;syncEditor();}
    else if(key==='up'&&state.candidateDigits){const n=candidates(state.candidateDigits).length;if(n)state.candidateChoice=(state.candidateChoice+n-1)%n;syncEditor();}
    else if(key==='ok'){if(state.candidateDigits)acceptCandidate();else $('#editor-text')?.focus();}
    return;
  }
  if(state.route==='qqLogin'){
    if(key==='end'){home();return;}
    if(key==='softright'){openQQHome();return;}
    if(key==='softleft'){if(state.qqLoginFocus>=2)toggleQQLoginOption();return;}
    if(key==='up'||key==='left'){state.qqLoginFocus=(state.qqLoginFocus+6)%7;renderQQLogin();return;}
    if(key==='down'||key==='right'){state.qqLoginFocus=(state.qqLoginFocus+1)%7;renderQQLogin();return;}
    if(key==='ok'){confirmAction();return;}
    if(/^\d$/.test(key)&&state.qqLoginFocus<2){
      const field=state.qqLoginFocus===0?'account':'password';
      state.qqCredentials[field]=(state.qqCredentials[field]+key).slice(0,24);renderQQLogin();return;
    }
    if(key==='*'&&state.qqLoginFocus<2){const field=state.qqLoginFocus===0?'account':'password';state.qqCredentials[field]=state.qqCredentials[field].slice(0,-1);renderQQLogin();return;}
    if(key==='#'){state.qqLoginFocus=(state.qqLoginFocus+1)%2;renderQQLogin();return;}
    return;
  }
  if(state.route==='qq'){
    if(key==='end'){home();return;}
    if(key==='softright'){back();return;}
    if(key==='softleft'||key==='ok'){selectQQRow();return;}
    if(key==='left'||key==='right'){
      state.qqTab=(state.qqTab+(key==='left'?2:1))%3;state.selection.qq=0;renderQQ();return;
    }
    if(key==='up'||key==='down'){move('qq',key==='up'?-1:1,qqRows().length);renderQQ();return;}
    if(key==='*'){toggleQQGroup(false);return;}
    if(key==='#'){toggleQQGroup(true);return;}
    if(key==='5'){const row=qqRows()[markSelected('qq',qqRows().length)];if(row?.kind==='friend')openChat(row.id);return;}
    return;
  }
  if(state.route==='qqChat'&&key==='call'){beginChatInput();return;}
  if(key==='end'){home();return;}
  if(key==='softright'){if(state.route==='standby')setRoute('contacts');else back();return;}
  if(key==='softleft'){softLeft();return;}
  if(key==='ok'){confirmAction();return;}
  if(key==='call'){
    if(state.route==='standby'){if(state.phoneNumber)call(contactByNumber(state.phoneNumber)?.name||'未命名号码',state.phoneNumber);else setRoute('calls');}
    else if(state.route==='qqChat')beginChatInput();
    else if(state.route==='contactDetail'){const c=data.contacts.find(x=>x.id===state.contactId);if(c)call(c.name,c.number);}
    return;
  }
  if(state.route==='standby'&&/^[0-9]$/.test(key)){state.phoneNumber=(state.phoneNumber+key).slice(0,24);renderStandby();return;}
  if(state.route==='menu'&&['up','down','left','right'].includes(key)){
    const offset=(key==='up'||key==='down')?(key==='up'?-3:3):(key==='left'?-1:1);
    move('menu',offset,APPS.length);renderMenu();return;
  }
  if(['up','down'].includes(key)&&['qqChat','smsDetail'].includes(state.route)){
    const scrollBox=state.route==='qqChat'?$('#chat-log'):$('#screen-body');
    scrollBox?.scrollBy({top:key==='up'?-100:100,behavior:'instant'});return;
  }
  if(state.route==='calendar'&&(key==='left'||key==='right')){state.calendarShift+=key==='left'?-1:1;renderCalendar();return;}
  if(state.route==='qqChat'&&key==='ok'){beginChatInput();return;}
  if(['up','down','left','right'].includes(key)){
    const rows=appRows(state.route);if(rows.length){const horizontal=key==='left'||key==='right';const step=state.route==='menu'?(horizontal?(key==='left'?-1:1):(key==='up'?-3:3)):(key==='up'||key==='left'?-1:1);move(state.route,step,rows.length);render();return;}
    if(state.route==='smsView'){const count=data.sms.filter(m=>m.number===state.phoneNumber).length;move('smsView',key==='up'||key==='left'?-1:1,count);renderSmsView();return;}
    if(state.route==='contactDetail'){move('contactDetail',key==='up'||key==='left'?-1:1,4);renderContactDetail();return;}
    if(state.route==='confirm'){move('confirm',key==='up'||key==='left'?-1:1,2);renderConfirm();return;}
  }
  if(/^[0-9]$/.test(key)&&state.route==='menu'){
    const index=Number(key)-1;if(APPS[index]){state.selection.menu=index;confirmAction();}return;
  }
  if(state.input&&key==='*'){state.input.value+='。';syncEditor();}
}
function renderConfirm(){
  const contact=data.contacts.find(c=>c.id===state.deleteContact);
  const rows=[{label:'删除联系人',action:()=>{data.contacts=data.contacts.filter(c=>c.id!==state.deleteContact);save();setRoute('contacts');}},{label:'取消',action:()=>setRoute('contactDetail',{contactId:state.deleteContact})}];
  const body=`<div class="message-text">确定删除 ${escape(contact?.name||'联系人')}？</div>${rows.map((r,i)=>`<div class="list-row ${i===markSelected('confirm',2)?'selected':''}"><span class="row-label">${r.label}</span></div>`).join('')}`;
  inScreen('确认删除',body,'确认','选择','返回');
}
function render(){
  if(!state.powered){renderOff();return;}
  lcd.classList.remove('is-off');
  if(state.route==='boot'){renderBoot();return;}
  if(state.route==='standby')return renderStandby();
  if(state.route==='menu')return renderMenu();
  if(state.route==='browser'&&state.webPage)return renderUtility('browser');
  if(state.route==='qq')return renderQQ();
  if(['messages','contacts','games','calls','settings','recipients','gallery','browser'].includes(state.route))return renderList(state.route);
  if(['media','calendar','calculator','alarm'].includes(state.route))return renderUtility(state.route);
  if(state.route==='contactDetail')return renderContactDetail();
  if(state.route==='smsView')return renderSmsView();
  if(state.route==='smsDetail')return renderSmsDetail();
  if(state.route==='smsCompose'||state.route==='addContact')return renderInput();
  if(state.route==='qqLogin')return renderQQLogin();
  if(state.route==='qqChat')return renderChat();
  if(state.route==='game')return renderGame();
  if(state.route==='call')return renderCall();
  if(state.route==='confirm')return renderConfirm();
  requestRoute('menu');
}
function fitPhone() {
  const w=Math.max(1,phone.offsetWidth),h=Math.max(1,phone.offsetHeight);
  const css=getComputedStyle(document.documentElement);
  const x=(parseFloat(css.getPropertyValue('--safe-x'))||0)*2;
  const top=parseFloat(css.getPropertyValue('--safe-top'))||0;
  const bottom=parseFloat(css.getPropertyValue('--safe-bottom'))||0;
  const viewport=window.visualViewport;
  const vw=viewport?.width||window.innerWidth;
  const vh=viewport?.height||window.innerHeight;
  const handset=Math.min(vw,vh)<=600;
  const margin=handset?4:10;
  const ceiling=handset?1.8:1;
  const scale=Math.min(ceiling,Math.max(.35,(vw-x-margin*2)/w),Math.max(.35,(vh-top-bottom-margin*2)/h));
  phone.style.transform=`scale(${scale})`;stage.style.width=`${w*scale}px`;stage.style.height=`${h*scale}px`;
}
let powerTimer=0;
powerKey.addEventListener('pointerdown',e=>{e.preventDefault();powerKey.classList.add('pressed');clearTimeout(powerTimer);powerKey.setPointerCapture?.(e.pointerId);powerTimer=setTimeout(togglePower,550);});
function release(){clearTimeout(powerTimer);clearInterval(state.gameTimer);state.gameTimer=0;powerKey.classList.remove('pressed');state.lastButton?.classList.remove('pressed');state.lastButton=null;state.gameMovement=0;}
powerKey.addEventListener('pointerup',release);powerKey.addEventListener('pointercancel',release);
document.addEventListener('pointerdown',e=>{const key=e.target.closest('.hardware');if(!key||key===powerKey)return;const action=key.dataset.key;if(!action)return;key.classList.add('pressed');state.lastButton=key;if(state.route==='game'&&['left','right','4','6'].includes(action)){clearInterval(state.gameTimer);state.gameTimer=setInterval(()=>gameKey(action),105);}});
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
document.querySelectorAll('.hardware:not(#power-key)').forEach(key=>key.addEventListener('click',()=>handleKey(key.dataset.key)));
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const editor=$('#editor-text');
  if(editor&&e.target===editor){if(e.key==='Escape'){editor.blur();e.preventDefault();}return;}
  const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',Escape:'end',Backspace:'left'};
  const action=map[e.key]||(/^[0-9]$/.test(e.key)||['*','#'].includes(e.key)?e.key:null);
  if(action){e.preventDefault();handleKey(action);}
});

powerKey.addEventListener('click',e=>e.preventDefault());
window.addEventListener('resize',fitPhone,{passive:true});window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(fitPhone),{passive:true});window.addEventListener('orientationchange',()=>requestAnimationFrame(fitPhone),{passive:true});
window.addEventListener('blur',()=>{release();if(state.route==='game'&&!state.game?.over){state.gamePaused=true;render();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.route==='game'&&!state.game?.over){release();state.gamePaused=true;render();}});
$('#phone').addEventListener('contextmenu',e=>e.preventDefault());
renderOff();fitPhone();
