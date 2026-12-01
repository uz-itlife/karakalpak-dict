// Проверки интеграции qaraqalpaq-tili: node --test api/
import test from 'node:test';
import assert from 'node:assert/strict';
import { qqPostCheck, QQ_RULES } from './qqCheck.js';
import { toLatin } from './qq/scripts/lib/translit.mjs';
import handler from '../nllb.js';

test('казахское úshin заменяется на ushın', () => {
  const r = qqPostCheck('Bul kitap úshin jaqsı.');
  assert.equal(r.text, 'Bul kitap ushın jaqsı.');
  assert.deepEqual(r.fixes, [{ from: 'úshin', to: 'ushın' }]);
});

test('кириллица: қандай → qanday', () => {
  assert.equal(toLatin('қандай'), 'qanday');
});

test('кириллица: исправление без потери ь/ә в остальном тексте', () => {
  const r = qqPostCheck('Бул үшин жақсы. Сентябрь айында дәрья.');
  assert.ok(r.text.includes('ушын'), r.text);
  assert.ok(r.text.includes('Сентябрь') && r.text.includes('дәрья'), r.text);
});

test('кириллица: казахская і → и', () => {
  const r = qqPostCheck('Біз аўылға барамыз.');
  assert.ok(r.text.startsWith('Биз '), r.text);
  assert.deepEqual(r.fixes[0], { from: 'Біз', to: 'Биз' });
});

test('кириллица: латиница внутри слова → кириллица', () => {
  assert.equal(qqPostCheck('Биз аўылға барımız.').text, 'Биз аўылға барымыз.');
});

test('узбекские и турецкие слова исправляются', () => {
  assert.match(qqPostCheck('Men bilan yaxshi.').text, /menen jaqsı/);
  assert.match(qqPostCheck('Biz bugün çok.').text, /búgin kóp/);
});

test('правильный текст проходит без изменений', () => {
  const t = 'Men mektepke baraman.';
  const r = qqPostCheck(t);
  assert.equal(r.text, t);
  assert.equal(r.fixes.length, 0);
});

// Обработчик с подменой fetch
async function call(dir, answer) {
  process.env.ANTHROPIC_API_KEY = 'test';
  let sent, out;
  globalThis.fetch = async (_u, o) => {
    sent = JSON.parse(o.body);
    return { ok: true, status: 200, json: async () => ({ content: [{ text: answer }] }) };
  };
  await handler({ method: 'POST', body: { text: 'x', dir } }, { json: (x) => (out = x), status() { return this; } });
  return { sent, out };
}

test('ru2qq: правила в system, результат проверен', async () => {
  const { sent, out } = await call('ru2qq', 'Bul úshin jaqsı');
  assert.ok(sent.system.includes(QQ_RULES));
  assert.equal(out.text, 'Bul ushın jaqsı');
  assert.ok(Array.isArray(out.warnings));
});

test('ru2kk: запрос просит кириллицу', async () => {
  const { sent } = await call('ru2kk', 'Бул жақсы');
  assert.match(sent.messages[0].content, /кириллиц/);
});

test('kk2ru: русский перевод не проверяется', async () => {
  const { out } = await call('kk2ru', 'Это хорошо');
  assert.deepEqual(out, { text: 'Это хорошо' });
});
