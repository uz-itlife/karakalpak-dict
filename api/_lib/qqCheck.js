// Проверка каракалпакского текста после ИИ-перевода.
// Использует скопированный скилл qaraqalpaq-tili (api/_lib/qq, MIT, см. qq/LICENSE).
import { checkText } from './qq/scripts/check.mjs';
import { fix } from './qq/scripts/lib/fix.mjs';
import { toLatin, toKirill, isKirill } from './qq/scripts/lib/translit.mjs';

// Краткая выжимка правил SKILL.md для системного промпта.
export const QQ_RULES = `ПРАВИЛА КАРАКАЛПАКСКОЙ ОРФОГРАФИИ (обязательно):
- Латиница 2016: a á b d e f g ǵ h x ı i j k q l m n ń o ó p r s t u ú v w y z sh c ch. Букв ş ç ğ ä ö ü ý ň ŋ нет.
- ı и i — разные буквы: ı в твёрдых словах, i в мягких (ushın, bılay, biz). Заглавная ı — Í, не I.
- Диакритику á ó ú ǵ ń не терять: qáte, kóp, sóz.
- w пишется там, где слышится, особенно после гласной: awıl, juwap, barıw. В кириллице w — всегда «ў», не «у»: аўыл, жуўап.
- Кириллица: á ә, ǵ ғ, h ҳ, ı ы, i и, q қ, ń ң, ó ө, ú ү, w ў. Казахских і, ұ, һ нет.
- Множественное число только -lar/-ler (kitaplar, sózler, bizler, sizler), не -dar/-tar/-der.
- Отглагольное имя -ıw/-iw (oqıw, jazıw), не -u/-ish/-moq/-mak. Настоящее время -ıp atır, не -yapti/-iyor/jatır.
- НЕ казахские формы: úshin→ushın, nemese→yamasa, qazir→házir, osı→usı, oqushı→oqıwshı, sondıqtan→sonlıqtan, sizder→sizler.
- НЕ узбекские: uchun→ushın, bilan→menen, yaxshi→jaqsı, kerak→kerek, yoki→yamasa, hozir→házir, yangi→jańa, yordam→járdem.
- НЕ турецкие: için→ushın, değil→emes, şimdi→házir, çok→kóp, gibi→sıyaqlı, sonra→keyin.
- Русский язык по-каракалпакски — orısha/орысша.`;

const WORD = /[A-Za-zÁáǴǵÍıŃńÓóÚúİÝýŞşÇçĞğÄäÖöÜüŇňŊŋÑñ'’ʻА-ЯЁӘҒҚҢӨҮЎҲҺІҰа-яёәғқңөүўҳһіұ]+/g;
const MAX_WARN = 20; // ponytail: suggest() сканирует весь словарь, ограничиваем число слов

const MIXED = /(?=.*[А-Яа-яЁёӘәҒғҚқҢңӨөҮүЎўҲҳ])(?=.*[A-Za-zÁáǴǵÍıŃńÓóÚú])/;
const KAZ = { і: 'и', І: 'И', ұ: 'у', Ұ: 'У', һ: 'ҳ', Һ: 'Ҳ' };

// Возвращает { text, fixes:[{from,to}], warnings:[{word, type, ...}] }.
export function qqPostCheck(text) {
  const r = checkText(text);
  const kir = r.script === 'kirill';
  const out = kir ? toKirill : (s) => s;
  const fixes = [];
  let fixed = text;
  // Заимствования правим пословно через fix(): остальной текст не гоняем
  // через латиницу и обратно, чтобы не потерять ь, ё и т.п.
  if (r.hits.length || (kir && (/[іІұҰһҺ]/.test(text) || MIXED.test(text)))) {
    fixed = text.replace(WORD, (w) => {
      const mixed = kir && MIXED.test(w);
      if (!mixed && isKirill(w) !== kir) return w;
      // казахских і, ұ, һ в каракалпакской кириллице нет; латиницу внутри кириллического слова переводим
      const n = kir ? toKirill(w).replace(/[іІұҰһҺ]/g, (c) => KAZ[c]) : w;
      const lat = kir ? toLatin(n) : n;
      const f = fix(lat);
      if (f === lat && n === w) return w;
      const to = f === lat ? n : kir ? toKirill(f) : f;
      fixes.push({ from: w, to });
      return to;
    });
  }
  const after = fixes.length ? checkText(fixed) : r;
  const warnings = [
    // после fix() остаются только заимствования, которые автоматически не правятся
    ...after.hits.map((h) => ({ word: out(h.word), type: 'foreign', lang: h.lang, right: h.right ? out(h.right) : '' })),
    ...after.unknown.slice(0, MAX_WARN)
      .map((u) => ({ word: out(u.word), type: 'unknown', suggest: u.suggest.map(out) })),
  ];
  return { text: fixed, fixes, warnings };
}
