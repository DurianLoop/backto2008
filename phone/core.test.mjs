import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABC, candidates, createBricks, createFlight, createSnake, defaults,
  escapeHTML, loadData, multiTap, replyTo, snakeFood, stepBricks, stepFlight,
  stepSnake, turnSnake, validateContact,
} from './core.mjs';

test('default phone data contains local demo contacts and no credentials', () => {
  const d = defaults();
  assert.equal(d.version, 1);
  assert.ok(d.contacts.some(c => c.name === '妈妈'));
  assert.equal(JSON.stringify(d).includes('password'), false);
});

test('corrupt storage falls back to the local demo safely', () => {
  assert.deepEqual(loadData('{nope'), defaults());
  assert.deepEqual(loadData(null), defaults());
});

test('stored user data is constrained and keeps only supported safe fields', () => {
  const v = loadData(JSON.stringify({ version: 1, nickname: '<img>', contacts: [{ name: 'A', number: '123456' }, { name: 8, number: '000' }, { name: 'B', number: '2' }], wallpaper: 99, scores: { snake: -10, flight: Infinity, bricks: 12.7 }, sms: [{ text: '<script>', from: 'B', number: '123456', id: 'x', time: '10:00', read: false, outgoing: false }] }));
  assert.equal(v.nickname, '<img>');
  assert.deepEqual(v.contacts, [{ id: '', name: 'A', number: '123456' }]);
  assert.equal(v.wallpaper, 0);
  assert.equal(v.scores.snake, 0);
  assert.equal(v.scores.bricks, 12);
  assert.equal(v.sms[0].text, '<script>');
});

test('traditional keypad multi-tap cycles letters and commits a new key', () => {
  assert.deepEqual(ABC[2], 'abc2');
  let a = multiTap('', '2', null, 100);
  assert.equal(a.text, 'a');
  a = multiTap(a.text, '2', a.last, 200);
  assert.equal(a.text, 'b');
  a = multiTap(a.text, '3', a.last, 300);
  assert.equal(a.text, 'bd');
  a = multiTap(a.text, '2', a.last, 2000);
  assert.equal(a.text, 'bda');
});

test('pinyin digit conversion and basic candidates are available offline', () => {
  assert.equal(candidates('64')[0], '你');
  assert.ok(candidates('64426').includes('你好'));
  assert.equal(candidates('6442662')[0], '你好吗');
  assert.equal(candidates('92462')[0], '在吗');
  assert.equal(candidates('92626')[0], '晚安');
});

test('contact form validation accepts local phone numbers only after a name is supplied', () => {
  assert.equal(validateContact('', '13900002008'), '请先输入姓名');
  assert.equal(validateContact('同桌', '13900002008'), '');
  assert.match(validateContact('同桌', 'not-a-number'), /电话号码/);
});

test('dynamic strings are escaped before HTML rendering', () => {
  assert.equal(escapeHTML(`<img src="x" onerror='1'>&`), '&lt;img src=&quot;x&quot; onerror=&#39;1&#39;&gt;&amp;');
});

test('snake moves, eats safely and ends at its walls', () => {
  const g = createSnake(() => 0);
  assert.deepEqual(g.food, { x: 0, y: 0 });
  g.food = { x: 9, y: 9 };
  stepSnake(g, () => 0);
  assert.equal(g.score, 10);
  assert.equal(g.body.length, 4);
  for (let i = 0; i < 9 && !g.over; i++) stepSnake(g);
  assert.equal(g.over, true);
});

test('snake cannot reverse direction and food never spawns on its body', () => {
  const g = createSnake(() => 0.5);
  turnSnake(g, { x: -1, y: 0 });
  assert.deepEqual(g.next, { x: 1, y: 0 });
  assert.equal(g.body.some(p => p.x === g.food.x && p.y === g.food.y), false);
  assert.equal(snakeFood(Array.from({ length: 18 * 18 }, (_, i) => ({ x: i % 18, y: Math.floor(i / 18) }))), null);
});

test('brick game can serve, move its paddle and brick collisions award points', () => {
  const g = createBricks();
  g.paddle = 60; stepBricks(g, 0, 1);
  assert.equal(g.x, 83);
  g.launched = true; g.x = 20; g.y = 25; g.vx = 0; g.vy = -2;
  stepBricks(g, 0, 1);
  assert.equal(g.score, 10);
});

test('flight game fires, scores and loses a life when an obstacle passes', () => {
  const g = createFlight();
  g.bullets.push({ x: 60, y: 40 }); g.enemies.push({ x: 60, y: 44, speed: 0.6 });
  stepFlight(g, 1, 1, () => 0.5);
  assert.equal(g.score, 20);
  g.enemies.push({ x: 15, y: 228, speed: 1 });
  stepFlight(g, 0, 1, () => 0.5);
  assert.equal(g.lives, 2);
});

test('offline chat simulation responds without needing accounts or network', () => {
  assert.match(replyTo('在吗'), /在呢/);
  assert.match(replyTo('你是真人吗？'), /虚拟好友/);
});
