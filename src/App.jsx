import { useState, useCallback, useEffect, useRef } from "react";
import initSqlJs from "sql.js";
import ShaderBackground from "./ShaderBackground";
import QqWarnings from "./QqWarnings";

// ── Alphabets ──────────────────────────────────────────────────────────────
const KK_ALPHA = ['А','Ә','Б','В','Г','Ғ','Д','Е','Ж','З','И','Й','К','Қ','Л','М','Н','Ң','О','Ө','П','Р','С','Т','У','Ү','Ў','Х','Ҳ','Ц','Ч','Ш','Щ','Ы','Э','Ю','Я'];
const RU_ALPHA  = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');

const KK_KB_ROWS = [
  ['А','Ә','Б','В','Г','Ғ','Д','Е','Ж','З'],
  ['И','Й','К','Қ','Л','М','Н','Ң','О','Ө'],
  ['П','Р','С','Т','У','Ү','Ў','Х','Ҳ','Ы'],
  ['Ц','Ч','Ш','Э','Ю','Я','⌫'],
];
const RU_KB_ROWS = [
  ['Й','Ц','У','К','Е','Н','Г','Ш','Щ','З','Х'],
  ['Ф','Ы','В','А','П','Р','О','Л','Д','Ж','Э'],
  ['Я','Ч','С','М','И','Т','Ь','Б','Ю','Ё','⌫'],
];

const LAT_ALPHA = ['A','Á','B','D','E','F','G','Ǵ','H','I','J','K','Q','L','M','N','Ń','O','Ó','P','R','S','T','U','Ú','V','W','X','Y','Z'];
const LAT_KB_ROWS = [
  ['A','Á','B','D','E','F','G','Ǵ','H','I'],
  ['J','K','Q','L','M','N','Ń','O','Ó','P'],
  ['R','S','T','U','Ú','V','W','X','Y','Z'],
  ['Ch','Sh','Ts','⌫'],
];

const KK_EX  = ['НАМЫС','БАТЫРЛЫҚ','ҚУЎАНЫШ','МИЙРИМ','ЖИГЕР'];
const RU_EX  = ['счастье','мужество','совесть','милосердие','достоинство'];
const LAT_EX = ['namıs','baxıtlı','quwanısh','miyrim','jiger'];

// ── Latin ↔ Cyrillic conversion ─────────────────────────────────────────────
const LAT_TO_CYR = [
  ['Ch','Ч'],['ch','ч'],['SH','Ш'],['Sh','Ш'],['sh','ш'],
  ['Ts','Ц'],['ts','ц'],['Yu','Ю'],['yu','ю'],['Ya','Я'],['ya','я'],
  ['Ye','Е'],['ye','е'],
  ['Á','Ə'],['á','ə'],['Ǵ','Ғ'],['ǵ','ғ'],['Ń','Ң'],['ń','ң'],
  ['Ó','Ө'],['ó','ө'],['Ú','Ү'],['ú','ү'],
  ['Q','Қ'],['q','қ'],['W','Ұ'],['w','ұ'],['H','Ҳ'],['h','ҳ'],
  ['A','А'],['a','а'],['B','Б'],['b','б'],['V','В'],['v','в'],
  ['G','Г'],['g','г'],['D','Д'],['d','д'],['E','Е'],['e','е'],
  ['F','Ф'],['f','ф'],['I','И'],['i','и'],['J','Ж'],['j','ж'],
  ['K','К'],['k','к'],['L','Л'],['l','л'],['M','М'],['m','м'],
  ['N','Н'],['n','н'],['O','О'],['o','о'],['P','П'],['p','п'],
  ['R','Р'],['r','р'],['S','С'],['s','с'],['T','Т'],['t','т'],
  ['U','У'],['u','у'],['X','Х'],['x','х'],['Y','Й'],['y','й'],
  ['Z','З'],['z','з'],
];
const CYR_TO_LAT = [
  ['Ч','Ch'],['ч','ch'],['Ш','Sh'],['ш','sh'],['Ц','Ts'],['ц','ts'],
  ['Ю','Yu'],['ю','yu'],['Я','Ya'],['я','ya'],['Э','E'],['э','e'],
  ['Ə','Á'],['ə','á'],['Ả','Á'],['Ғ','Ǵ'],['ғ','ǵ'],['Ң','Ń'],['ң','ń'],
  ['Ə','Á'],['ə','á'],['Ә','Á'],['ə','á'],
  ['Ө','Ó'],['ө','ó'],['Ү','Ú'],['ү','ú'],
  ['Қ','Q'],['қ','q'],['Ұ','W'],['ұ','w'],['Ҳ','H'],['ҳ','h'],
  ['А','A'],['а','a'],['Б','B'],['б','b'],['В','V'],['в','v'],
  ['Г','G'],['г','g'],['Д','D'],['д','d'],['Е','E'],['е','e'],
  ['Ж','J'],['ж','j'],['З','Z'],['з','z'],['И','I'],['и','i'],
  ['Й','Y'],['й','y'],['К','K'],['к','k'],['Л','L'],['л','l'],
  ['М','M'],['м','m'],['Н','N'],['н','n'],['О','O'],['о','o'],
  ['П','P'],['п','p'],['Р','R'],['р','r'],['С','S'],['с','s'],
  ['Т','T'],['т','t'],['У','U'],['у','u'],['Ф','F'],['ф','f'],
  ['Х','X'],['х','x'],['Ы','I'],['ы','ı'],
  ['Ь',''],['Ъ',''],['Щ','Shsh'],['щ','shsh'],
];
const applyMap = (text, map) => { let r = text; for (const [a,b] of map) r = r.split(a).join(b); return r; };
const latinToCyrillic = (t) => applyMap(t, LAT_TO_CYR);
const cyrillicToLatin = (t) => applyMap(t, CYR_TO_LAT);
// Нормализация KK-латиницы к ASCII для сравнения (ı→i, á→a и т.д.)
const asciiLat = (s) => s.replace(/ı/g,'i').replace(/á/g,'a').replace(/ó/g,'o').replace(/ú/g,'u').replace(/ǵ/g,'g').replace(/ń/g,'n');

// Конвертация кириллицы → латиница под формат sozlik.db
const CYR_TO_DB_LAT = [
  ['ш','sh'],['ч','ch'],['щ','shsh'],['ц','ts'],
  ['ю','yu'],['я','ya'],['э','e'],
  ['ə','á'],['ə','á'],['ə','á'],  // разные Unicode-точки для Ə
  ['ə','á'],['ə','á'],
  ['ғ','ǵ'],['ң','ń'],['ө','ó'],['ү','ú'],['қ','q'],['ұ','w'],['ў','w'],['ҳ','h'],
  ['а','a'],['б','b'],['в','v'],['г','g'],['д','d'],['е','e'],['ж','j'],
  ['з','z'],['и','i'],['й','y'],['к','k'],['л','l'],['м','m'],['н','n'],
  ['о','o'],['п','p'],['р','r'],['с','s'],['т','t'],['у','u'],['ф','f'],
  ['х','x'],['ы','ı'],
];
const cyrToDbLat = (t) => applyMap(t.toLowerCase().normalize('NFC')
  .replace(/[ӘәƏə]/g, 'ə')
  .replace(/[Ўў]/g, 'ў'), CYR_TO_DB_LAT);

// ── Storage helpers ────────────────────────────────────────────────────────
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ── Themes ─────────────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    bg:'transparent', bgBlur:'rgba(10,8,20,0.92)',
    surface:'rgba(20,16,32,0.80)', surface2:'rgba(28,22,44,0.86)',
    border:'rgba(90,70,140,0.38)', gold:'#c9a84c', goldDim:'#8a6e2a',
    text:'#e8e0d0', textDim:'#9a9080', textMuted:'#5a5448',
    kk:'#8ac4dc', ru:'#d4a0a0', accent:'#d4874e',
    cardBg:'rgba(16,13,28,0.78)', errorBg:'rgba(212,100,80,0.06)',
    errorBorder:'rgba(212,100,80,0.2)', errorText:'#d48080',
  },
  light: {
    bg:'#f5f0e8', bgBlur:'rgba(245,240,232,0.88)', surface:'#ffffff', surface2:'#f0ebe0',
    border:'#d8cdb8', gold:'#9a6e20', goldDim:'#b8902c',
    text:'#2a2520', textDim:'#5a5040', textMuted:'#9a8878',
    kk:'#2a6888', ru:'#8a3030', accent:'#a04820',
    cardBg:'#ffffff', errorBg:'rgba(180,60,40,0.05)',
    errorBorder:'rgba(180,60,40,0.2)', errorText:'#a04040',
  }
};

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme]   = useState(() => load('kk_theme','dark'));
  const [fs, setFs]         = useState(() => load('kk_fs', 15));       // font-size
  const [mode, setMode]     = useState('kk');
  const [query, setQuery]   = useState('');
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => load('kk_hist',[]));
  const [bookmarks, setBookmarks] = useState(() => load('kk_bm',[]));
  const [showKb, setShowKb] = useState(false);
  const [tab, setTab]       = useState('search'); // search | history | bookmarks | cards | convert | translate
  const [transInput, setTransInput]   = useState('');
  const [transDir, setTransDir]       = useState('kk2ru');
  const [transResult, setTransResult] = useState('');
  const [transCheck, setTransCheck]   = useState(null); // { fixes, warnings } из api/nllb
  const [transLoading, setTransLoading] = useState(false);
  const [transCooldown, setTransCooldown] = useState(false);
  const [convertInput, setConvertInput]   = useState('');
  const [convertDir, setConvertDir]       = useState('lat2cyr'); // lat2cyr | cyr2lat
  const [dbInstance, setDbInstance]       = useState(null);
  const [dbStatus, setDbStatus]           = useState('loading'); // loading | ready | error
  const [kkBase, setKkBase]               = useState([]);        // kk_base.json
  const [kkBaskakov, setKkBaskakov]       = useState([]);        // kk_baskakov_clean.json
  const [kkTurabaev, setKkTurabaev]       = useState([]);        // turabaev_full_ru_kk.json
  const [dilmashEx, setDilmashEx]         = useState({});        // dilmash_examples.json
  // pdfVolumes: { [tomName]: { text, pages, size } }
  const [pdfVolumes, setPdfVolumes] = useState({});
  const [pdfLoading, setPdfLoading] = useState({}); // { tomName: 'loading'|'done'|'error' }
  // pdfText = объединённый текст всех томов для поиска
  const [pdfText, setPdfText] = useState('');
  const [pdfStatus, setPdfStatus] = useState('');
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const inputRef   = useRef(null);

  const cursorPos  = useRef(0);   // сохраняем позицию курсора между нажатиями кнопок клавиатуры
  const T = THEMES[theme];

  // persist
  useEffect(() => save('kk_theme', theme), [theme]);
  useEffect(() => save('kk_fs', fs),       [fs]);
  useEffect(() => save('kk_hist', history),[history]);
  useEffect(() => save('kk_bm', bookmarks),[bookmarks]);

  // ── Загрузка kk_base.json ─────────────────────────────────────────────────
  useEffect(() => {
    fetch('/kk_base.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        // поддерживаем и массив [], и {words: [...]}
        const arr = Array.isArray(data) ? data : (data.words || []);
        setKkBase(arr);
      })
      .catch(() => {});
  }, []);

  // ── Загрузка kk_baskakov_clean.json ──────────────────────────────────────
  useEffect(() => {
    fetch('/kk_baskakov_clean.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const arr = Array.isArray(data) ? data : (data.words || []);
        setKkBaskakov(arr);
      })
      .catch(() => {});
  }, []);

  // ── Загрузка dilmash_examples.json ───────────────────────────────────────
  useEffect(() => {
    fetch('/dilmash_examples.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setDilmashEx(data); })
      .catch(() => {});
  }, []);

  // ── Загрузка turabaev_full_ru_kk.json (РУ→КК) ───────────────────────────
  useEffect(() => {
    fetch('/turabaev_full_ru_kk.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const arr = Array.isArray(data) ? data : (data.words || []);
        setKkTurabaev(arr);
      })
      .catch(() => {});
  }, []);

  // ── Загрузка sozlik.db в фоне ─────────────────────────────────────────────
  useEffect(() => {
    initSqlJs({ locateFile: () => '/sql-wasm.wasm' })
      .then(SQL => fetch('/sozlik.db').then(r => r.arrayBuffer()).then(buf => {
        const db = new SQL.Database(new Uint8Array(buf));
        setDbInstance(db);
        setDbStatus('ready');
      }))
      .catch(() => setDbStatus('error'));
  }, []);

  // ── Авто-загрузка сохранённого PDF текста ────────────────────────────────
  useEffect(() => {
    fetch('/dictionary-data.json')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.text) {
          setPdfText(data.text);
          setPdfVolumes({ 'dictionary-data.json (авто)': { text: data.text, pages: data.pages || 0, size: 0 } });
        }
      })
      .catch(() => {});
  }, []);

  // ── Загрузка PDF.js ───────────────────────────────────────────────────────
  const loadPDFJS = useCallback(async () => {
    if (window.pdfjsLib) return;
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    document.head.appendChild(script);
    await new Promise(r => { script.onload = r; });
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }, []);

  // ── Извлечение текста из одного PDF ───────────────────────────────────────
  const extractPDF = useCallback(async (file, onProgress) => {
    await loadPDFJS();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      if (i % 30 === 0) onProgress(i, pdf.numPages);
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      text += tc.items.map(it => it.str).join(' ') + '\n';
    }
    return { text, pages: pdf.numPages };
  }, [loadPDFJS]);

  // ── Загрузка нескольких томов ──────────────────────────────────────────────
  const handlePDF = useCallback(async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      const name = file.name;
      setPdfLoading(prev => ({ ...prev, [name]: 'loading' }));
      try {
        const { text, pages } = await extractPDF(file, (cur, total) => {
          setPdfLoading(prev => ({ ...prev, [name]: `стр ${cur}/${total}` }));
        });
        setPdfVolumes(prev => {
          const updated = { ...prev, [name]: { text, pages, size: file.size } };
          // Обновляем объединённый текст
          const combined = Object.values(updated).map(v => v.text).join('\n');
          setPdfText(combined);
          return updated;
        });
        setPdfLoading(prev => ({ ...prev, [name]: 'done' }));
      } catch {
        setPdfLoading(prev => ({ ...prev, [name]: 'error' }));
      }
    }
    // сбросить input чтобы можно было загрузить те же файлы снова
    e.target.value = '';
  }, [extractPDF]);

  // ── Удалить том ────────────────────────────────────────────────────────────
  const removePdfVolume = useCallback((name) => {
    setPdfVolumes(prev => {
      const updated = { ...prev };
      delete updated[name];
      const combined = Object.values(updated).map(v => v.text).join('\n');
      setPdfText(combined);
      return updated;
    });
    setPdfLoading(prev => { const u = {...prev}; delete u[name]; return u; });
  }, []);

  // ── Сохранить PDF текст как JSON (для авто-загрузки) ──────────────────────
  const savePdfJson = useCallback(() => {
    const pages = Object.values(pdfVolumes).reduce((s, v) => s + (v.pages || 0), 0);
    const data = JSON.stringify({ text: pdfText, pages });
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'dictionary-data.json'; a.click();
    URL.revokeObjectURL(url);
  }, [pdfText, pdfVolumes]);

  // ── Поиск полной словарной статьи в PDF ──────────────────────────────────
  // PDF текст извлекается как сплошной текст с пробелами (не переносы строк).
  // Стратегия: найти СЛОВО + пробел + (ат|кел|ф...) и взять ~2000 символов до следующей статьи.
  const searchInPDF = useCallback((word) => {
    if (!pdfText) return null;
    const upper = word.toUpperCase().trim();

    // Ищем точное слово с последующим пробелом и/или меткой части речи
    // Паттерн 1: СЛОВО + пробел + часть речи (ат. кел. ф. и т.д.)
    const posTypes = '(ат|кел|ф|р|сан|ал|к\.с|т\.с)';
    const escaped = upper.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // PDF может содержать пробелы внутри слова из-за OCR — ищем несколько вариантов
    let idx = -1;

    // Попытка 1: точное совпадение СЛОВО + пробел + метка части речи
    const re1 = new RegExp(escaped + '\s+(ат|кел|ф|р|сан|ал)\.', 'i');
    const m1 = re1.exec(pdfText);
    if (m1) idx = m1.index;

    // Попытка 2: СЛОВО просто в тексте (может быть заголовком)
    if (idx === -1) {
      idx = pdfText.indexOf(upper);
    }

    // Попытка 3: поиск без учёта регистра
    if (idx === -1) {
      const lowerPdf = pdfText.toLowerCase();
      idx = lowerPdf.indexOf(upper.toLowerCase());
    }

    if (idx === -1) return null;

    // Берём текст начиная от найденного слова
    const fragment = pdfText.slice(idx, idx + 2500);

    // Находим конец статьи: следующее ЗАГЛАВНОЕ СЛОВО (2+ букв) + пробел + часть речи
    // В сплошном тексте следующая статья выглядит как: "...текст. СЛЕДСЛОВО ат. ..."
    const nextArticleRe = /[А-ЯӘҒҚҢӨҮҰҲ]{2,}\s+(ат|кел|ф|р|сан|ал)\./;
    // Ищем после самого слова (пропускаем первые upper.length+10 символов)
    const afterWord = fragment.slice(upper.length + 5);
    const nextM = nextArticleRe.exec(afterWord);

    const articleText = nextM
      ? fragment.slice(0, upper.length + 5 + nextM.index)
      : fragment.slice(0, 1800);

    return articleText.trim();
  }, [pdfText]);

  // ── Поиск в kk_base.json ──────────────────────────────────────────────────
  const searchInBase = useCallback((word) => {
    if (!kkBase.length) return null;
    const normDash = (s) => s.replace(/[–—­‐‑‒―﹘﹣－]/g, '-');
    const wn   = normDash(word.trim().toUpperCase());
    const wLown = normDash(word.trim().toLowerCase());
    const wLatN = asciiLat(wLown);
    let found = kkBase.find(e =>
      (e.kk  && normDash(e.kk.toUpperCase())  === wn) ||
      (e.lat && asciiLat(normDash(e.lat.toLowerCase())) === wLatN)
    ) || null;
    // Составные слова типа АБЫР-САБЫР хранятся под корнем (АБЫР) — ищем по первому компоненту
    if (!found && wn.includes('-')) {
      const root = wn.split('-')[0];
      found = kkBase.find(e => e.kk && normDash(e.kk.toUpperCase()) === root) || null;
    }
    return found;
  }, [kkBase]);

  // ── Поиск в kk_baskakov_clean.json ───────────────────────────────────────
  const searchInBaskakov = useCallback((word, searchMode) => {
    if (!kkBaskakov.length) return null;
    const normDash = (s) => s.replace(/[–—­‐‑‒―﹘﹣－]/g, '-');
    const wn   = normDash(word.trim().toUpperCase());
    const wLown = normDash(word.trim().toLowerCase());
    // Для РУ режима ищем по ru полю
    if (searchMode === 'ru') {
      return kkBaskakov.find(e =>
        e.ru && e.ru.toLowerCase().split(/[;,\s]+/).some(part => part.trim() === wLown)
      ) || null;
    }
    // Для КК режима ищем по kk и lat (с ASCII-нормализацией для kk_lat)
    const wLatN = asciiLat(wLown);
    let found = kkBaskakov.find(e =>
      (e.kk  && normDash(e.kk.toUpperCase())  === wn) ||
      (e.lat && asciiLat(normDash(e.lat.toLowerCase())) === wLatN)
    ) || null;
    // Составные слова типа АБЫР-САБЫР хранятся под корнем (АБЫР) — ищем по первому компоненту
    if (!found && wn.includes('-')) {
      const root = wn.split('-')[0];
      found = kkBaskakov.find(e => e.kk && normDash(e.kk.toUpperCase()) === root) || null;
    }
    return found;
  }, [kkBaskakov]);

  // ── Поиск в turabaev_full_ru_kk.json ────────────────────────────────────
  // Этот словарь РУ→КК: ищем по полю ru (русское слово)
  const searchInTurabaev = useCallback((word) => {
    if (!kkTurabaev.length) return null;
    const w = word.trim().toUpperCase();
    const wLow = word.trim().toLowerCase();
    return kkTurabaev.find(e =>
      (e.ru  && e.ru.toUpperCase()  === w) ||
      (e.ru  && e.ru.toLowerCase()  === wLow)
    ) || null;
  }, [kkTurabaev]);

  // ── Поиск в sozlik.db ─────────────────────────────────────────────────────
  const searchInDb = useCallback((word, searchMode) => {
    if (!dbInstance) return null;
    const type = (searchMode === 'kk' || searchMode === 'kk_lat') ? 1 : 2;
    const normDash = (s) => s.replace(/[–—­‐‑‒―﹘﹣－]/g, '-');
    // Для KK-режимов конвертируем кириллицу в латиницу формата DB
    const w = (searchMode === 'kk')
      ? cyrToDbLat(normDash(word))
      : normDash(word).toLowerCase().trim();
    // Exact match
    let res = dbInstance.exec('SELECT id,word,raw_word,type,translation FROM dictionary WHERE word=? AND type=? LIMIT 1', [w, type]);
    // kk_lat fallback: пользователь мог набрать "i" вместо "ı" (dotless)
    if (!res[0]?.values?.length && searchMode === 'kk_lat') {
      const wDot = w.replace(/i/g, 'ı');
      if (wDot !== w) {
        res = dbInstance.exec('SELECT id,word,raw_word,type,translation FROM dictionary WHERE word=? AND type=? LIMIT 1', [wDot, type]);
        if (!res[0]?.values?.length) {
          res = dbInstance.exec('SELECT id,word,raw_word,type,translation FROM dictionary WHERE word LIKE ? AND type=? LIMIT 1', [wDot + '%', type]);
        }
      }
    }
    // Prefix match fallback
    if (!res[0]?.values?.length) {
      res = dbInstance.exec('SELECT id,word,raw_word,type,translation FROM dictionary WHERE word LIKE ? AND type=? LIMIT 1', [w + '%', type]);
    }
    const row = res[0]?.values?.[0];
    if (!row) return null;
    const [, , rawWord, , translation] = row;
    // Для ru_lat: headword = первое каракалпакское слово из перевода → латиница
    // Для kk: используем введённое кириллическое слово, не latin rawWord из БД
    let headword = (searchMode === 'kk') ? word : (rawWord || word);
    if (searchMode === 'ru_lat') {
      const clean = translation.replace(/<[^>]*>/g, ' ').trim()
        .replace(/\([^)]*\)/g, ' ')                    // убираем (мн. небеса), (самка...) и т.д.
        .replace(/[а-яёА-ЯЁ]+\.\s*\d*\.\s*/g, ' ')   // убираем ж. 1. / м. 1.
        .replace(/в\s+разн?\.\s*знач\.\s*/gi, ' ')     // убираем "в разн. знач."
        .replace(/в\s+знач\.\s*/gi, ' ')
        .replace(/\d+[).]\s*/g, ' ')
        .replace(/\s+/g, ' ').trim();
      // Берём первое слово длиннее 1 символа
      const firstKK = clean.split(/[;,\s]+/).find(w =>
        w.length >= 2 && /[а-яёəәғқңөүұҳА-ЯЁ]/.test(w) &&
        !/^[а-яёА-ЯЁ]\.?$/.test(w) &&  // не одиночная буква-сокращение
        !/^\*/.test(w)                   // не спецсимвол
      );
      if (firstKK) headword = cyrillicToLatin(firstKK.replace(/[.,:;!?]+$/, ''));
    }
    const transText = translation;
    return {
      found: true,
      source: 'db',
      headword,
      pos: null,
      definitions: [{ num: 1, text: transText, examples: [] }],
      synonyms: null,
      antonyms: null,
    };
  }, [dbInstance]);

  // ── API вызов ──────────────────────────────────────────────────────────────
  // ЯЗЫКОВАЯ ЗАЩИТА — добавляется автоматически ко всем запросам
  const LANG_GUARD = `⚠️ КРИТИЧЕСКИ ВАЖНО — ЯЗЫК:
Ты работаешь СТРОГО с КАРАКАЛПАКСКИМ языком (қарақалпақ тили).
Каракалпакский — это ОТДЕЛЬНЫЙ тюркский язык, НЕ казахский и НЕ узбекский.
ЗАПРЕЩЕНО: давать казахские, узбекские или туркменские варианты вместо каракалпакских.
Все слова, примеры и переводы — ТОЛЬКО из каракалпакского языка.\n\n`;

  const callAPI = useCallback(async (system, user) => {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system: LANG_GUARD + system, user }),
    });
    const data = await res.json();
    const raw = data.text || '{}';
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  }, []);

  // ── Поиск слова ────────────────────────────────────────────────────────────
  const lookupWord = useCallback(async (word) => {
    if (!word.trim() || loading) return;
    const w = word.trim().toUpperCase();
    setLoading(true); setTab('search'); setShowKb(false);
    setQuery(w);

    const pdfArticle = searchInPDF(w);
    const hasPDF = !!pdfArticle;

    try {
      let parsed;

      // ── 0. kk_base.json — наивысший приоритет ────────────────────────────
      // Для РУ→КК сначала ищем в Тураеве (РУ→КК словарь)
      const turabaevEntry = mode === 'ru' ? searchInTurabaev(w) : null;
      const baseEntry = turabaevEntry || searchInBase(w) || searchInBaskakov(w, mode);
      if (baseEntry) {
        // Конвертируем примеры: [{kk,ru}] → ["kk — ru"]
        const mapExamples = (exs) => {
          if (!exs?.length) return [];
          return exs.map(e =>
            typeof e === 'string' ? e : `${e.kk || ''} — ${e.ru || ''}`.trim()
          );
        };
        // Краткий русский перевод для заголовка КК→РУ и QQ→RU
        let short_ru = null;
        if ((mode === 'kk' || mode === 'kk_lat') && baseEntry.ru) {
          let src = baseEntry.ru;
          if (/^см\.\s/i.test(src)) {
            const ref = src.replace(/^см\.\s+/i, '').split(/[;,\s]/)[0].toUpperCase();
            const refE = searchInBase(ref) || searchInBaskakov(ref, 'kk');
            if (refE?.ru) src = refE.ru;
          }
          const clean = src.replace(/<[^>]*>/g, '').split(';')[0].trim();
          const ruParts = clean.split(',').map(p => p.trim()).filter(p => p.length >= 2 && /^[а-яёА-ЯЁ\s]+$/.test(p));
          short_ru = (ruParts.slice(0, 2).join(', ') || clean).slice(0, 32) || null;
        }
        const parsed = {
          found: true,
          source: 'base',
          headword:    baseEntry.kk   || w,
          headword_latin: baseEntry.lat || null,
          pos:         baseEntry.pos_ru || baseEntry.pos || null,
          definitions: baseEntry.ru
            ? [{
                num: 1,
                text: baseEntry.ru,
                text_ru: baseEntry.definition_ru || null,
                examples: mapExamples(baseEntry.examples),
              }]
            : (baseEntry.definitions || []),
          synonyms:  Array.isArray(baseEntry.synonyms) ? baseEntry.synonyms.join(', ') : (baseEntry.synonyms || null),
          antonyms:  Array.isArray(baseEntry.antonyms) ? baseEntry.antonyms.join(', ') : (baseEntry.antonyms || null),
          related:   baseEntry.related || null,
          etymology:   baseEntry.etymology   || null,
          phraseology: baseEntry.phraseology || null,
          original_fragment: baseEntry.definition_kk || baseEntry.original_fragment || null,
          note:        baseEntry.note || null,
          short_ru,
        };
        setLoading(false);
        setResult({ type:'entry', data:parsed, word:w });
        setHistory(prev => [{ word:w, mode, ts:Date.now() }, ...prev.filter(h=>!(h.word===w&&h.mode===mode))].slice(0,30));
        return;
      }

      // ── 1. sozlik.db ──────────────────────────────────────────────────────
      const dbResult = searchInDb(w, mode);
      if (dbResult) {
        if (mode === 'ru' || mode === 'ru_lat') {
          // RU→KK: type=2 каракалпакский перевод — показываем напрямую
          setLoading(false);
          setResult({ type:'entry', data:dbResult, word:w });
          setHistory(prev => [{ word:w, mode, ts:Date.now() }, ...prev.filter(h=>!(h.word===w&&h.mode===mode))].slice(0,30));
          return;
        } else {
          // KK→RU: type=1 английский → Claude переводит на русский
          setLoadMsg('Нашёл в базе, перевожу на русский...');
          const engText = (dbResult.definitions[0]?.text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g,' ').trim();
          try {
            const res = await fetch('/api/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                system: LANG_GUARD + `Ты переводчик каракалпакско-русского словаря. Переведи английское определение КАРАКАЛПАКСКОГО слова на русский язык. Ответь ТОЛЬКО JSON без markdown:\n{"found":true,"source":"db","headword":"СЛОВО","pos":"часть речи","definitions":[{"num":1,"text":"значение на русском","examples":[]}],"synonyms":null}`,
                user: `Каракалпакское слово: "${dbResult.headword}"\nАнглийский перевод: "${engText}"`,
              }),
            });
            const data = await res.json();
            const raw = (data.text || '{}').replace(/```json|```/g,'').trim();
            let parsed = null;
            try { parsed = JSON.parse(raw); } catch { /* fallback below */ }
            if (!parsed || !parsed.found) {
              // Если JSON не распарсился — строим объект из DB + сырого текста
              parsed = { ...dbResult, definitions: [{ num:1, text: raw.includes('{') ? engText : raw, examples:[] }] };
            }
            parsed.source = 'db';
            parsed.headword = w;
            if (parsed.definitions?.[0]?.text) {
              const clean = parsed.definitions[0].text.replace(/<[^>]*>/g, '').split(';')[0].trim();
              const ruParts = clean.split(',').map(p => p.trim()).filter(p => p.length >= 2 && /^[а-яёА-ЯЁ\s]+$/.test(p));
              parsed.short_ru = (ruParts.slice(0, 2).join(', ') || clean).slice(0, 32) || null;
            }
            setLoading(false);
            setResult({ type:'entry', data:parsed, word:w });
            setHistory(prev => [{ word:w, mode, ts:Date.now() }, ...prev.filter(h=>!(h.word===w&&h.mode===mode))].slice(0,30));
            return;
          } catch {
            // Сеть/сервер упал — показываем DB напрямую
            const raw2 = dbResult.definitions?.[0]?.text;
            if (raw2) {
              const clean2 = raw2.replace(/<[^>]*>/g, '').split(';')[0].trim();
              const ru2 = clean2.split(',').map(p => p.trim()).filter(p => p.length >= 2 && /^[а-яёА-ЯЁ\s]+$/.test(p));
              dbResult.short_ru = (ru2.slice(0, 2).join(', ') || clean2).slice(0, 32) || null;
            }
            dbResult.headword = w;
            setLoading(false);
            setResult({ type:'entry', data:dbResult, word:w });
            setHistory(prev => [{ word:w, mode, ts:Date.now() }, ...prev.filter(h=>!(h.word===w&&h.mode===mode))].slice(0,30));
            return;
          }
        }
      }

      if (mode === 'kk') {
        // ── Каракалпакча → Русча ──────────────────────────────────────────────
        if (hasPDF) {
          // PDF найден — Claude ТОЛЬКО переводит и структурирует реальный текст
          setLoadMsg(`Найдено в PDF, перевожу...`);
          parsed = await callAPI(
            `Ты лингвист-переводчик. Тебе дан ТОЧНЫЙ текст словарной статьи из "Толкового словаря каракалпакского языка".
ТВОЯ ЗАДАЧА: структурировать и перевести ТОЛЬКО то что написано в статье. НЕ добавляй ничего от себя. НЕ придумывай примеры или значения которых нет в тексте.
Если информации нет в тексте — ставь null.
Ответ ТОЛЬКО JSON без markdown:
{
  "found": true,
  "source": "pdf",
  "headword": "слово из статьи",
  "pos": "часть речи на русском",
  "definitions": [{"num":1,"text":"перевод значения на русский","examples":["пример на каракалп — перевод (Автор если указан)"]}],
  "synonyms": "синонимы если есть в тексте или null",
  "antonyms": "антонимы если есть или null",
  "phraseology": "фразеологизмы если есть или null",
  "original_fragment": "первые 200 символов оригинального текста статьи дословно"
}`,
            `Вот текст статьи из PDF словаря:

${pdfArticle}`
          );
        } else {
          // PDF не загружен или слово не найдено — используем знания Claude с предупреждением
          setLoadMsg(`Ищу в базе знаний...`);
          parsed = await callAPI(
            `Ты эксперт по каракалпакскому языку. Знаешь 7-томный "Толковый словарь каракалпакского языка" (2023).
ВАЖНО: отвечай ТОЛЬКО если уверен что слово есть в словаре. Не придумывай значения.
Если слово редкое или сомневаешься — честно укажи это в поле "note".
Ответ ТОЛЬКО JSON без markdown:
{
  "found": true/false,
  "source": "knowledge",
  "headword": "СЛОВО",
  "pos": "часть речи",
  "definitions": [{"num":1,"text":"значение на русском","examples":["пример — перевод (Автор)"]}],
  "synonyms": "синонимы или null",
  "antonyms": "антонимы или null",
  "phraseology": "фразеологизмы или null",
  "etymology": "этимология или null",
  "related": ["однокоренные слова"],
  "original_fragment": "фрагмент из словаря на каракалпакском если знаешь точно или null",
  "note": "предупреждение если не уверен в точности или null"
}`,
            `Статья для слова: "${w}"`
          );
        }

      } else {
        // ── Русча → Каракалпакча ──────────────────────────────────────────────
        if (hasPDF) {
          setLoadMsg(`Найдено в PDF, обрабатываю...`);
          parsed = await callAPI(
            `Ты лингвист. Тебе дан текст из каракалпакского толкового словаря.
Структурируй ТОЛЬКО то что есть в тексте. НЕ добавляй ничего от себя.
Ответ ТОЛЬКО JSON без markdown:
{
  "found": true,
  "source": "pdf",
  "headword": "каракалп слово",
  "headword_latin": "латиница",
  "pos": "часть речи",
  "russian_word": "${w.toLowerCase()}",
  "definitions": [{"num":1,"text":"объяснение на каракалпакском из статьи","text_ru":"перевод на русский","examples":["пример из статьи"]}],
  "synonyms_kk": "синонимы или null",
  "original_fragment": "первые 200 символов оригинала дословно"
}`,
            `Текст из PDF:

${pdfArticle}`
          );
        } else {
          setLoadMsg(`Ищу в базе знаний...`);
          parsed = await callAPI(
            `Ты эксперт по каракалпакскому языку. Найди каракалпакский эквивалент русского слова из 7-томного словаря.
ВАЖНО: отвечай только если уверен. Не придумывай.
Ответ ТОЛЬКО JSON без markdown:
{
  "found": true/false,
  "source": "knowledge",
  "headword": "КК_СЛОВО",
  "headword_latin": "латиница",
  "pos": "часть речи",
  "russian_word": "${w.toLowerCase()}",
  "definitions": [{"num":1,"text":"объяснение на каракалпакском","text_ru":"перевод","examples":["пример"]}],
  "synonyms_kk": "синонимы или null",
  "note": "предупреждение если не уверен или null"
}`,
            `Русское слово: "${w.toLowerCase()}"`
          );
        }
      }

      // Latin modes — use Claude with Latin script context
      if (mode === 'kk_lat') {
        setLoadMsg('Searching in Latin Karakalpak...');
        parsed = await callAPI(
          `You are an expert in Karakalpak language (Latin script). The user is searching in Latin Karakalpak.
Return ONLY JSON without markdown:
{"found":true/false,"source":"knowledge","headword":"WORD in Latin","pos":"part of speech","definitions":[{"num":1,"text":"meaning in Russian","examples":["example — translation"]}],"synonyms":null,"note":null}`,
          `Latin Karakalpak word: "${w}"`
        );
      } else if (mode === 'ru_lat') {
        setLoadMsg('Поиск каракалпакского эквивалента (латиница)...');
        parsed = await callAPI(
          `Ты эксперт по каракалпакскому языку (латинский алфавит). Найди каракалпакский эквивалент русского слова и запиши его латиницей.
ВАЖНО: поле "text" в definitions — ТОЛЬКО на русском языке. Примеры — на каракалпакской латинице.
Ответ ТОЛЬКО JSON без markdown:
{"found":true/false,"source":"knowledge","headword":"СЛОВО_НА_КАРАКАЛП_ЛАТЫНИЦЕ","pos":"часть речи","russian_word":"${w.toLowerCase()}","definitions":[{"num":1,"text":"значение на русском языке","examples":["латинский пример — перевод на русский"]}],"note":null}`,
          `Русское слово: "${w.toLowerCase()}"`
        );
      }

      // Добавляем флаг источника для отображения
      if (parsed) parsed._pdfLoaded = hasPDF;
      setResult({ type:'entry', data:parsed, word:w });
      setHistory(prev => {
        const entry = { word:w, mode, ts: Date.now() };
        return [entry, ...prev.filter(h => !(h.word===w && h.mode===mode))].slice(0,30);
      });

    } catch(e) {
      setResult({ type:'error', msg:`Ошибка при поиске «${w}». Попробуйте снова.` });
    }
    setLoading(false);
  }, [mode, loading, callAPI, searchInPDF]);

  // ── Semantic search ────────────────────────────────────────────────────────
  const semanticSearch = useCallback(async (desc) => {
    if (!desc.trim() || loading) return;
    setLoading(true); setLoadMsg('Ищу по значению...');
    setTab('semantic');
    try {
      const parsed = await callAPI(
        `⚠️ СТРОГО КАРАКАЛПАКСКИЙ язык (қарақалпақ тили). НЕ казахский, НЕ узбекский, НЕ туркменский, НЕ другие тюркские.
Только слова из каракалпакского языка по словарю Баскакова 1958 и 7-томному словарю 2023.
Найди 6-8 КАРАКАЛПАКСКИХ слов по описанию значения.
Ответ ТОЛЬКО JSON массив без markdown:
[{"word":"СЛОВО","pos":"ат/кел/ф","brief":"краткое значение на русском"}]`,
        `Описание: "${desc}"`
      );
      setResult({ type:'semantic', data:Array.isArray(parsed)?parsed:[], query:desc });
    } catch {
      setResult({ type:'error', msg:'Ошибка семантического поиска.' });
    }
    setLoading(false);
  }, [loading, callAPI]);

  // ── Browse by letter ───────────────────────────────────────────────────────
  const browseByLetter = useCallback(async (letter) => {
    if (loading) return;
    setLoading(true); setLoadMsg(`Слова на «${letter}»...`);
    setQuery(letter); setTab('search');
    try {
      const sys = mode === 'kk'
        ? `Дай 14 каракалпакских слов на букву "${letter}". ТОЛЬКО JSON массив:
[{"word":"СЛОВО","pos":"ат/кел/ф/р","brief":"значение по-русски 3-5 слов"}]`
        : `Дай 14 русских слов на "${letter}" из каракалпакского словаря. ТОЛЬКО JSON массив:
[{"word":"СЛОВО","pos":"сущ/прил/гл","brief":"каракалп эквивалент"}]`;
      const parsed = await callAPI(sys, `Буква: ${letter}`);
      setResult({ type:'browse', data:Array.isArray(parsed)?parsed:[], letter });
    } catch {
      setResult({ type:'error', msg:'Ошибка загрузки списка.' });
    }
    setLoading(false);
  }, [mode, loading, callAPI]);

  // ── Bookmarks ──────────────────────────────────────────────────────────────
  const toggleBookmark = (word, entry) => {
    setBookmarks(prev => {
      const has = prev.find(b => b.word === word && b.mode === mode);
      if (has) return prev.filter(b => !(b.word === word && b.mode === mode));
      return [...prev, { word, mode, entry, ts: Date.now() }];
    });
  };
  const isBookmarked = (word) => !!bookmarks.find(b => b.word === word && b.mode === mode);

  // ── Audio ──────────────────────────────────────────────────────────────────
  const speak = (text, lang) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'kk' ? 'kk-KZ' : 'ru-RU';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  // ── Copy ───────────────────────────────────────────────────────────────────
  const copyEntry = (entry) => {
    const text = entry ? JSON.stringify(entry, null, 2) : '';
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  // ── Сохраняем позицию курсора (вызывается из onSelect/onKeyUp/onClick на input) ──
  const saveCursor = () => {
    const el = inputRef.current;
    if (el) cursorPos.current = el.selectionStart ?? query.length;
  };

  // ── Клавиатура: вставка в сохранённую позицию курсора ─────────────────────
  const kbPress = (ch) => {
    const pos = cursorPos.current;
    let newVal, newPos;
    if (ch === '⌫') {
      if (pos > 0) {
        newVal = query.slice(0, pos - 1) + query.slice(pos);
        newPos = pos - 1;
      } else {
        newVal = query;
        newPos = 0;
      }
    } else {
      newVal = query.slice(0, pos) + ch + query.slice(pos);
      newPos = pos + ch.length;
    }
    cursorPos.current = newPos;
    setQuery(newVal);
    // фокус и позиция курсора после ре-рендера
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) { el.focus(); el.setSelectionRange(newPos, newPos); }
    });
  };

  // ── Исправление символов при вставке ──────────────────────────────────────
  // Только безопасные Unicode-замены (неверные кодовые точки → правильные)
  const fixKKText = (text) => {
    return text.normalize('NFC')
      .replace(/Ң/g,'Ң').replace(/ң/g,'ң')
      .replace(/Ń/g,'Ң').replace(/ń/g,'ң')
      .replace(/Ñ/g,'Ң').replace(/ñ/g,'ң')
      .replace(/Ә/g,'Ә').replace(/ә/g,'ә')
      .replace(/Ғ/g,'Ғ').replace(/ғ/g,'ғ')
      .replace(/Қ/g,'Қ').replace(/қ/g,'қ')
      .replace(/Ө/g,'Ө').replace(/ө/g,'ө')
      .replace(/Ү/g,'Ү').replace(/ү/g,'ү')
      .replace(/Ұ/g,'Ұ').replace(/ұ/g,'ұ')
      .replace(/Һ/g,'Ҳ').replace(/һ/g,'ҳ');
  };

  // ── Ручная замена OCR-ошибок ────────────────────────────────────────────────
  // Пользователь выбирает какую букву заменить на какую (Ц→Ң, Ш→Ң и т.д.)
  const applyOcrFix = (from, to) => {
    setQuery(q => q.split(from).join(to));
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    // Диагностика: коды символов
    const fixed = mode === 'kk' ? fixKKText(pasted.trim()) : pasted.trim();
    e.preventDefault();
    const el = inputRef.current;
    const start = el?.selectionStart ?? 0;
    const end   = el?.selectionEnd   ?? query.length;
    // Если выделен весь текст (или поле не пустое и нет выделения) — заменяем полностью
    const replaceAll = (start === 0 && end === query.length) || end === start;
    const newVal = replaceAll ? fixed : query.slice(0, start) + fixed + query.slice(end);
    const newPos = replaceAll ? fixed.length : start + fixed.length;
    cursorPos.current = newPos;
    setQuery(newVal);
    requestAnimationFrame(() => {
      if (el) { el.focus(); el.setSelectionRange(newPos, newPos); }
    });
  };

  // ── Card mode ──────────────────────────────────────────────────────────────
  const cardWords = bookmarks.length > 0 ? bookmarks : history.slice(0,20);

  // ── Styles (theme-aware) ───────────────────────────────────────────────────
  const s = makeStyles(T, fs);

  const alpha    = mode === 'kk' ? KK_ALPHA : mode === 'kk_lat' ? LAT_ALPHA : mode === 'ru_lat' ? RU_ALPHA : RU_ALPHA;
  const examples = mode === 'kk' ? KK_EX   : mode === 'kk_lat' ? LAT_EX   : RU_EX;
  const isLatin  = mode === 'kk_lat' || mode === 'ru_lat';
  const kbRows   = isLatin ? LAT_KB_ROWS : KK_KB_ROWS;

  return (
    <div style={s.root}>
      {theme === 'dark' && <ShaderBackground />}
      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes flipIn { from{transform:rotateY(90deg);opacity:0} to{transform:rotateY(0);opacity:1} }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-7px)} }
        * { box-sizing:border-box; }
        input::placeholder, textarea::placeholder { color:${T.textMuted}; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:${T.border}; border-radius:3px; }
        .kk-search:focus { border-color:${T.gold} !important; box-shadow:0 0 0 3px rgba(201,168,76,0.15) !important; }
        .kk-textarea:focus { border-color:${T.gold} !important; box-shadow:0 0 0 3px rgba(201,168,76,0.12) !important; }
        @media (prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:0.01ms !important; transition-duration:0.01ms !important; } }
      `}</style>

      <div style={s.container}>

        {/* ── HEADER ── */}
        <header style={s.header}>
          <div style={s.headerRow}>
            <span style={s.headerIcon}>📖</span>
            <div style={{ flex:1, minWidth:180 }}>
              <h1 style={s.title}>Қарақалпақша – Орысша сөзлик</h1>
              <div style={s.subtitle}>
                Русско-каракалпакский словарь · Baskakov · Turaev · PDF · 7 томов
                {' · '}
                {dbStatus==='loading' && <span style={{color:'#c9a84c'}}>⏳ sozlik.db...</span>}
                {dbStatus==='ready'   && <span style={{color:'#8aabff'}}>🗄️ sozlik.db ✓</span>}
                {dbStatus==='error'   && <span style={{color:'#d48080'}}>⚠️ sozlik.db</span>}
              </div>
            </div>
            <div style={s.controls}>
              {/* Font size */}
              <div style={s.controlGroup}>
                <button style={s.ctrlBtn} onClick={() => setFs(f => Math.max(12,f-1))} title="Меньше">А-</button>
                <button style={s.ctrlBtn} onClick={() => setFs(f => Math.min(20,f+1))} title="Больше">А+</button>
              </div>
              {/* Theme */}
              <button style={s.ctrlBtn} onClick={() => setTheme(t => t==='dark'?'light':'dark')} title="Тема">
                {theme==='dark'?'☀️':'🌙'}
              </button>
            </div>
          </div>

          {/* Mode tabs */}
          <div style={s.modeTabs}>
            {[
              {id:'kk',     label:'Қарақалпақша → Орысша',   dot:T.kk},
              {id:'ru',     label:'Орысша → Қарақалпақша',   dot:T.ru},
              {id:'kk_lat', label:'Qaraqalpaqsha → Orısha',  dot:'#7ab8d4'},
              {id:'ru_lat', label:'Orısha → Qaraqalpaqsha',  dot:'#d4a0a0'},
            ].map(t => (
              <button key={t.id} onClick={() => { setMode(t.id); setResult(null); setQuery(''); }}
                style={{ ...s.modeTab, ...(mode===t.id?{background:T.surface2,color:t.dot,borderColor:t.dot,boxShadow:`0 0 0 1px ${t.dot}40`}:{}) }}>
                <span style={{ width:7,height:7,borderRadius:'50%',background:t.dot,flexShrink:0 }} />
                {t.label}
              </button>
            ))}
          </div>
        </header>

        {/* ── NAV TABS ── */}
        <div style={s.navTabs}>
          {[
            {id:'search', icon:'🔍', label:'Перевод слов'},
            {id:'semantic', icon:'💡', label:'По смыслу'},
            {id:'history', icon:'🕐', label:`История (${history.length})`},
            {id:'bookmarks', icon:'⭐', label:`Закладки (${bookmarks.length})`},
            {id:'cards', icon:'🃏', label:'Карточки'},
            {id:'convert', icon:'🔄', label:'Конвертация'},
            {id:'translate', icon:'🌐', label:'Перевод предложений'},
          ].map(nt => (
            <button key={nt.id} onClick={() => { if (tab==='translate'&&nt.id!=='translate'){setTransInput('');setTransResult('');} setTab(nt.id); }}
              style={{ ...s.navTab, ...(tab===nt.id?{color:T.gold,borderBottom:`2px solid ${T.gold}`,background:T.surface2}:{}) }}>
              <span>{nt.icon}</span><span style={{display:'none'}}> {nt.label}</span>
              <span style={{fontSize:10,marginTop:2,display:'block'}}>{nt.label}</span>
            </button>
          ))}
        </div>

        {/* ── SEARCH TAB ── */}
        {tab === 'search' && (
          <>
            {/* Search input */}
            <div style={s.searchSection}>
              <div style={s.searchWrap}>
                <input ref={inputRef} className="kk-search" style={s.searchInput}
                  value={query}
                  onChange={e => { saveCursor(); setQuery(mode==='kk' ? fixKKText(e.target.value) : e.target.value); }}
                  onKeyUp={saveCursor}
                  onClick={saveCursor}
                  onSelect={saveCursor}
                  onKeyDown={e => { saveCursor(); if (e.key==='Enter') lookupWord(query); }}
                  onPaste={handlePaste}
                  placeholder={mode==='kk'?'Сөзди жазың... (қарақалпақша)':mode==='kk_lat'?'Sózdi jazıń... (latın)':'Введите слово на русском...'}
                  spellCheck={false} autoComplete="off"
                />
                <div style={s.searchActions}>
                  {mode === 'kk' && (
                    <button style={s.iconBtn} onClick={() => setShowKb(v=>!v)} title="Каракалпакская клавиатура">⌨️</button>
                  )}
                  <button style={s.iconBtn} onClick={() => query && speak(query, mode)} title="Произнести">🔊</button>
                  <button style={s.searchBtn} onClick={() => lookupWord(query)}>🔍</button>
                </div>
              </div>
              <div style={s.hints}>
                <span style={{color:T.textMuted}}>Мысалы:</span>
                {examples.map(ex => (
                  <span key={ex} style={s.hintTag} onClick={() => lookupWord(ex)}>{ex}</span>
                ))}
              </div>
              {/* OCR fix bar — появляется когда в поле есть Ц или Ш которые могут быть Ң */}
              {query && (query.includes('Ц') || query.includes('ц') || query.includes('Ш') || query.includes('ш')) && (
                <div style={{marginTop:8,padding:'8px 12px',background:'rgba(201,168,76,0.07)',border:`1px solid ${T.goldDim}`,borderRadius:6,display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                  <span style={{fontSize:11,color:T.textMuted}}>🔧 OCR-исправление:</span>
                  {query.includes('Ц') && <button onClick={()=>applyOcrFix('Ц','Ң')} style={{padding:'3px 10px',background:T.surface2,border:`1px solid ${T.goldDim}`,borderRadius:5,cursor:'pointer',fontSize:12,color:T.gold,fontFamily:'monospace'}}>Ц → Ң</button>}
                  {query.includes('ц') && <button onClick={()=>applyOcrFix('ц','ң')} style={{padding:'3px 10px',background:T.surface2,border:`1px solid ${T.goldDim}`,borderRadius:5,cursor:'pointer',fontSize:12,color:T.gold,fontFamily:'monospace'}}>ц → ң</button>}
                  {query.includes('Ш') && <button onClick={()=>applyOcrFix('Ш','Ң')} style={{padding:'3px 10px',background:T.surface2,border:`1px solid ${T.goldDim}`,borderRadius:5,cursor:'pointer',fontSize:12,color:T.gold,fontFamily:'monospace'}}>Ш → Ң</button>}
                  {query.includes('ш') && <button onClick={()=>applyOcrFix('ш','ң')} style={{padding:'3px 10px',background:T.surface2,border:`1px solid ${T.goldDim}`,borderRadius:5,cursor:'pointer',fontSize:12,color:T.gold,fontFamily:'monospace'}}>ш → ң</button>}
                  {query.includes('Н') && <button onClick={()=>applyOcrFix('Н','Ң')} style={{padding:'3px 10px',background:T.surface2,border:`1px solid ${T.goldDim}`,borderRadius:5,cursor:'pointer',fontSize:12,color:T.gold,fontFamily:'monospace'}}>Н → Ң</button>}
                  <span style={{fontSize:10,color:T.textMuted}}>вставлен текст из сканированного PDF?</span>
                </div>
              )}

            </div>

            {/* KK/Latin Keyboard */}
            {showKb && (mode === 'kk' || mode === 'kk_lat') && (
              <div style={s.keyboard}>
                {kbRows.map((row, ri) => (
                  <div key={ri} style={s.kbRow}>
                    {row.map(ch => (
                      <button key={ch} style={ch==='⌫'?{...s.kbKey,...s.kbDel}:s.kbKey} onClick={() => kbPress(ch)}>{ch}</button>
                    ))}
                  </div>
                ))}
                <button style={s.kbEnter} onClick={() => lookupWord(query)}>Поиск ↵</button>
              </div>
            )}

            {/* Alphabet */}
            <div style={s.alphaSection}>
              <div style={s.alphaLabel}>{mode==='kk'?'Әлипбе (қарақалпақша)':mode==='kk_lat'?'Álipbe (latın)':mode==='ru_lat'?'Алфавит (Русский)':'Алфавит (Русский)'}</div>
              <div style={s.alphaGrid}>
                {alpha.map(l => (
                  <button key={l} style={s.alphaBtn}
                    onMouseEnter={e => { e.target.style.background=T.surface2; e.target.style.color=T.gold; e.target.style.borderColor=T.goldDim; }}
                    onMouseLeave={e => { e.target.style.background=T.surface; e.target.style.color=T.textDim; e.target.style.borderColor=T.border; }}
                    onClick={() => kbPress(l)}>{l}</button>
                ))}
                <button style={{...s.alphaBtn, background:'rgba(212,100,80,0.08)', color:'#d48080', borderColor:'rgba(212,100,80,0.25)', minWidth:38}}
                  onMouseEnter={e => { e.target.style.background='rgba(212,100,80,0.18)'; }}
                  onMouseLeave={e => { e.target.style.background='rgba(212,100,80,0.08)'; }}
                  onClick={() => kbPress('⌫')} title="Удалить">⌫</button>
              </div>
            </div>

            {/* Results */}
            <div style={s.resultArea}>
              {loading && <LoadingState T={T} msg={loadMsg} />}
              {!loading && !result && <EmptyState T={T} />}
              {!loading && result?.type === 'error' && <div style={s.errorBox}>⚠️ {result.msg}</div>}
              {!loading && result?.type === 'browse' && (
                <BrowseList T={T} s={s} data={result.data} letter={result.letter} mode={mode} onSelect={lookupWord} />
              )}
              {!loading && result?.type === 'semantic' && (
                <SemanticResult T={T} s={s} data={result.data} query={result.query} onSelect={lookupWord} mode={mode} />
              )}
              {!loading && result?.type === 'entry' && (
                <EntryCard T={T} s={s} fs={fs}
                  entry={result.data} word={result.word} mode={mode}
                  dilmashEx={dilmashEx}
                  bookmarked={isBookmarked(result.word)}
                  onBookmark={() => toggleBookmark(result.word, result.data)}
                  onSpeak={() => speak(result.data?.headword || result.word, mode==='kk'?'kk':'ru')}
                  onCopy={() => copyEntry(result.data)}
                />
              )}
            </div>
          </>
        )}

        {/* ── SEMANTIC TAB ── */}
        {tab === 'semantic' && (
          <SemanticTab T={T} s={s} onSearch={semanticSearch} loading={loading} loadMsg={loadMsg} result={result} onSelect={lookupWord} mode={mode} />
        )}

        {/* ── HISTORY TAB ── */}
        {tab === 'history' && (
          <div style={s.listTab}>
            <div style={s.listHeader}>
              <span style={{fontSize:14,color:T.textDim}}>История поиска</span>
              {history.length > 0 && (
                <button style={s.clearBtn} onClick={() => setHistory([])}>Очистить</button>
              )}
            </div>
            {history.length === 0 && <div style={s.listEmpty}>История пуста</div>}
            {history.map((h, i) => (
              <div key={i} style={s.listItem} onClick={() => { setMode(h.mode); lookupWord(h.word); setTab('search'); }}
                onMouseEnter={e => e.currentTarget.style.background=T.surface2}
                onMouseLeave={e => e.currentTarget.style.background=T.surface}>
                <span style={{fontSize:16,fontWeight:700,color:h.mode==='kk'?T.kk:T.ru}}>{h.word}</span>
                <span style={{fontSize:11,color:T.textMuted,marginLeft:'auto'}}>{h.mode==='kk'?'КК→РУ':'РУ→КК'} · {new Date(h.ts).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}

        {/* ── BOOKMARKS TAB ── */}
        {tab === 'bookmarks' && (
          <div style={s.listTab}>
            <div style={s.listHeader}>
              <span style={{fontSize:14,color:T.textDim}}>⭐ Закладки</span>
              {bookmarks.length > 0 && (
                <button style={s.clearBtn} onClick={() => setBookmarks([])}>Очистить</button>
              )}
            </div>
            {bookmarks.length === 0 && <div style={s.listEmpty}>Нет закладок. Нажмите ⭐ в словарной статье.</div>}
            {bookmarks.map((b, i) => (
              <div key={i} style={s.listItem} onClick={() => { setMode(b.mode); setResult({type:'entry',data:b.entry,word:b.word}); setTab('search'); }}
                onMouseEnter={e => e.currentTarget.style.background=T.surface2}
                onMouseLeave={e => e.currentTarget.style.background=T.surface}>
                <span style={{fontSize:16,fontWeight:700,color:b.mode==='kk'?T.kk:T.ru}}>{b.word}</span>
                <div style={{marginLeft:'auto',display:'flex',gap:8,alignItems:'center'}}>
                  <span style={{fontSize:11,color:T.textMuted}}>{b.mode==='kk'?'КК→РУ':'РУ→КК'}</span>
                  <button style={s.miniBtn} onClick={e => { e.stopPropagation(); setBookmarks(prev=>prev.filter((_,j)=>j!==i)); }}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── CARDS TAB ── */}
        {tab === 'cards' && (
          <CardsTab T={T} s={s} words={cardWords} cardIdx={cardIdx} setCardIdx={setCardIdx}
            cardFlipped={cardFlipped} setCardFlipped={setCardFlipped} onLookup={lookupWord} setTab={setTab} />
        )}

        {/* ── CONVERT TAB ── */}
        {tab === 'convert' && (
          <ConvertTab T={T} s={s}
            input={convertInput} setInput={setConvertInput}
            dir={convertDir} setDir={setConvertDir}
          />
        )}

        {/* ── TRANSLATE TAB ── */}
        {tab === 'translate' && (
          <div style={{padding:'20px 0'}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,marginBottom:16}}>
              {[
                ['kk2ru','Қарақалпақша → Орысша'],
                ['ru2kk','Орысша → Қарақалпақша'],
                ['qq2ru','Qaraqalpaqsha → Orısha'],
                ['ru2qq','Orısha → Qaraqalpaqsha'],
              ].map(([v,l]) => (
                <button key={v} onClick={() => { setTransDir(v); setTransResult(''); }}
                  style={{padding:'10px 8px',borderRadius:9,border:`1px solid ${transDir===v?T.gold:T.border}`,background:transDir===v?T.surface2:T.surface,color:transDir===v?T.gold:T.textDim,cursor:'pointer',fontSize:12,fontFamily:'Georgia,serif',transition:'all 0.18s',boxShadow:transDir===v?`0 0 0 1px ${T.gold}40`:'none'}}>
                  {l}
                </button>
              ))}
            </div>
            <textarea
              className="kk-textarea"
              value={transInput}
              onChange={e => setTransInput(e.target.value.slice(0, 500))}
              placeholder={transDir==='kk2ru'?'Қарақалпақша текст жазың...':transDir==='qq2ru'?'Qaraqalpaqsha tekst jazıń...':'Введите текст на русском...'}
              rows={5}
              maxLength={500}
              style={{width:'100%',padding:'14px 16px',background:T.surface,border:`2px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:fs,fontFamily:'Georgia,serif',resize:'vertical',outline:'none',boxSizing:'border-box',lineHeight:1.6,transition:'border-color 0.2s'}}
            />
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:10,gap:12}}>
              <span style={{fontSize:11,color:transInput.length>=490?'#d48080':T.textMuted,flexShrink:0}}>{transInput.length}/500</span>
              <button
                onClick={async () => {
                  if (!transInput.trim()) return;
                  setTransLoading(true); setTransResult(''); setTransCheck(null);
                  try {
                    const r = await fetch('/api/nllb', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({text:transInput, dir:transDir}) });
                    const d = await r.json();
                    if (d.loading) { setTransResult(`⏳ Модель NLLB загружается (~${Math.ceil(d.wait||30)} сек), попробуйте снова.`); return; }
                    if (d.error === 'no_token') { setTransResult('⚙️ Нужен токен HuggingFace:\n1. huggingface.co → Settings → Access Tokens → New token\n2. Тип: Fine-grained\n3. ✅ включите "Make calls to the serverless Inference Providers"\n4. Vercel → karakalpak-dict → Settings → Environment Variables → HF_TOKEN'); return; }
                    if (d.error === 'token_permission') { setTransResult('⚙️ Ваш HF токен не имеет нужных прав.\nПересоздайте токен:\n1. huggingface.co → Settings → Access Tokens → New token\n2. Тип: Fine-grained\n3. ✅ "Make calls to the serverless Inference Providers"\n4. Обновите HF_TOKEN в Vercel → Environment Variables'); return; }
                    setTransResult(d.text || d.error || 'Ошибка');
                    if (d.text) setTransCheck({ fixes: d.fixes, warnings: d.warnings });
                  } catch(e) { setTransResult('Ошибка: ' + (e.message || 'нет соединения')); }
                  finally { setTransLoading(false); setTransCooldown(true); setTimeout(() => setTransCooldown(false), 3000); }
                }}
                disabled={transLoading || transCooldown}
                style={{padding:'11px 32px',background:T.gold,color:'#1a1814',border:'none',borderRadius:9,cursor:(transLoading||transCooldown)?'not-allowed':'pointer',fontFamily:'Georgia,serif',fontSize:14,fontWeight:700,opacity:(transLoading||transCooldown)?0.65:1,transition:'opacity 0.15s',flexShrink:0}}>
                {transLoading ? 'Переводим...' : transCooldown ? 'Подождите...' : 'Перевести →'}
              </button>
            </div>
            {transLoading && (
              <div style={{marginTop:16,padding:20,background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,display:'flex',gap:8,alignItems:'center',justifyContent:'center'}}>
                {[0,1,2].map(i=>(
                  <span key={i} style={{width:9,height:9,borderRadius:'50%',background:T.gold,display:'inline-block',animation:`bounce 1.2s ease-in-out ${i*0.2}s infinite`}}/>
                ))}
              </div>
            )}
            {!transLoading && transResult && (
              <div style={{marginTop:16,padding:'16px 20px',background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,color:T.text,fontSize:fs,fontFamily:'Georgia,serif',lineHeight:1.7,whiteSpace:'pre-wrap',boxShadow:'0 2px 8px rgba(0,0,0,0.07)',animation:'fadeUp 0.25s ease'}}>
                {transResult}
                <QqWarnings T={T} check={transCheck} />
                <div style={{marginTop:12,paddingTop:10,borderTop:`1px solid ${T.border}`,display:'flex',justifyContent:'flex-end'}}>
                  <button onClick={() => navigator.clipboard?.writeText(transResult).catch(()=>{})}
                    style={{padding:'5px 14px',background:'transparent',border:`1px solid ${T.border}`,borderRadius:6,cursor:'pointer',fontSize:11,color:T.textDim,fontFamily:'Georgia,serif'}}>
                    📋 Копировать
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PDF TAB (disabled) ── */}
        {false && (
          <div style={s.listTab}>
            <div style={{...s.listHeader,marginBottom:4}}>
              <span style={{fontSize:14,color:T.textDim}}>📄 Тома словаря</span>
              <span style={{fontSize:11,color:T.textMuted}}>
                {Object.keys(pdfVolumes).length > 0
                  ? `${Object.keys(pdfVolumes).length} том(а) загружено · ${(pdfText.length/1000).toFixed(0)}K символов`
                  : 'не загружено'}
              </span>
            </div>

            {/* Инструкция */}
            <div style={{fontSize:12,color:T.textMuted,lineHeight:1.7,marginBottom:16,padding:'10px 14px',background:T.surface,border:`1px solid ${T.border}`,borderRadius:7}}>
              Загрузите PDF-файлы всех 7 томов словаря. Поиск будет работать точно по тексту книги.<br/>
              <strong style={{color:T.textDim}}>Файлы:</strong> Қарақалпақ_тилиниң_түсиндирме_сөзлиги_1_том.pdf ... _7_том.pdf
            </div>

            {/* Кнопка загрузки — множественный выбор */}
            <label style={{...s.uploadBtn, display:'inline-flex', alignItems:'center', gap:8}}>
              📂 Выбрать PDF файлы (можно сразу все 7)
              <input type="file" accept=".pdf" multiple style={{display:'none'}} onChange={handlePDF} />
            </label>

            {/* Список загруженных томов */}
            {Object.keys(pdfVolumes).length > 0 && (
              <div style={{marginTop:16}}>
                <div style={{fontSize:11,color:T.textMuted,letterSpacing:'0.08em',textTransform:'uppercase',marginBottom:8}}>Загруженные тома</div>
                {Object.entries(pdfVolumes).map(([name, vol]) => (
                  <div key={name} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',background:T.surface,border:`1px solid rgba(80,180,80,0.2)`,borderRadius:6,marginBottom:5}}>
                    <span style={{fontSize:14}}>📗</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,color:T.text,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{name}</div>
                      <div style={{fontSize:10,color:T.textMuted,marginTop:1}}>{vol.pages} стр · {(vol.size/1024/1024).toFixed(1)} МБ · {(vol.text.length/1000).toFixed(0)}K символов</div>
                    </div>
                    <span style={{fontSize:11,color:'#80c080'}}>✓</span>
                    <button onClick={()=>removePdfVolume(name)} style={{background:'transparent',border:`1px solid ${T.border}`,borderRadius:4,padding:'2px 7px',cursor:'pointer',fontSize:11,color:T.textMuted}}>✕</button>
                  </div>
                ))}
              </div>
            )}

            {/* Тома в процессе загрузки */}
            {Object.entries(pdfLoading).filter(([,s])=>s!=='done'&&s!=='error').map(([name,status])=>(
              <div key={name} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 12px',background:T.surface,border:`1px solid ${T.goldDim}`,borderRadius:6,marginBottom:5,marginTop:5}}>
                <div style={{width:16,height:16,borderRadius:'50%',border:`2px solid ${T.border}`,borderTopColor:T.gold,animation:'spin 0.8s linear infinite',flexShrink:0}}/>
                <div style={{flex:1,fontSize:12,color:T.textDim,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{name}</div>
                <span style={{fontSize:10,color:T.gold}}>{status}</span>
              </div>
            ))}

            {/* Ошибки */}
            {Object.entries(pdfLoading).filter(([,s])=>s==='error').map(([name])=>(
              <div key={name} style={{padding:'8px 12px',background:'rgba(212,80,80,0.06)',border:'1px solid rgba(212,80,80,0.2)',borderRadius:6,fontSize:12,color:'#d48080',marginTop:5}}>
                ⚠️ Ошибка загрузки: {name}
              </div>
            ))}

            {/* Статус поиска */}
            {pdfText && Object.keys(pdfVolumes).length > 0 && (
              <div style={{marginTop:14,padding:'10px 14px',background:'rgba(80,180,80,0.06)',border:'1px solid rgba(80,180,80,0.2)',borderRadius:6,fontSize:12,color:'#80c080',lineHeight:1.6}}>
                ✓ Готово к поиску. При поиске слов результат берётся из текста PDF.
                <button onClick={savePdfJson} style={{marginLeft:12,background:'rgba(80,180,80,0.15)',border:`1px solid rgba(80,180,80,0.4)`,borderRadius:4,padding:'3px 10px',cursor:'pointer',fontSize:11,color:'#80c080',fontWeight:600}}>
                  💾 Сохранить JSON (для авто-загрузки)
                </button>
                <button onClick={()=>{setPdfVolumes({});setPdfText('');setPdfLoading({});}} style={{marginLeft:8,background:'transparent',border:`1px solid rgba(80,180,80,0.3)`,borderRadius:4,padding:'2px 8px',cursor:'pointer',fontSize:11,color:'#80c080'}}>Очистить всё</button>
              </div>
            )}

            {/* Диагностика символов */}
            {pdfText && <PdfDiagnostics T={T} text={pdfText} />}
          </div>
        )}

        <footer style={s.footer}>
          <div style={{fontSize:11,color:T.textMuted}}>Baskakov · Turaev · sozlik.db · PDF</div>
          <div style={{fontSize:11,color:T.goldDim}}>Claude AI · Sonnet 4.6</div>
          <div style={{fontSize:11,color:T.textMuted}}>Разработал <span style={{color:T.gold}}>Bahrom9791</span></div>
        </footer>
      </div>
    </div>
  );
}

// ── Entry Card ─────────────────────────────────────────────────────────────
function EntryCard({ T, s, fs, entry: e, word, mode, dilmashEx = {}, bookmarked, onBookmark, onSpeak, onCopy }) {
  // Ищем примеры из dilmash по русскому слову
  const dilmashSentences = (() => {
    const ruWord = (mode === 'ru' || mode === 'ru_lat')
      ? (e?.russian_word || word).toUpperCase()
      : (e?.short_ru || '').split(/[,;\s]/)[0].trim().toUpperCase();
    return ruWord ? (dilmashEx[ruWord] || []) : [];
  })();
  if (!e?.found) return (
    <div style={{...s.card,animation:'fadeUp 0.3s ease'}}>
      <div style={s.cardHeader}>
        <span style={{...s.headword,color:mode==='kk'?T.kk:T.ru}}>{word.toUpperCase()}</span>
      </div>
      <div style={s.cardBody}>
        <div style={{fontSize:fs-1,color:T.textDim,lineHeight:1.6}}>
          Слово <strong>«{word}»</strong> не найдено. Попробуйте другое написание.
        </div>
      </div>
    </div>
  );

  return (
    <div style={{...s.card,animation:'fadeUp 0.3s ease'}}>
      <div style={s.cardHeader}>
        <div style={{flex:1,flexWrap:'wrap',display:'flex',alignItems:'baseline',gap:8}}>
          {(mode==='kk'||mode==='kk_lat') ? (
            <>
              <span style={{...s.headword,color:T.kk}}>{e.headword||word.toUpperCase()}</span>
              {e.short_ru && <>
                <span style={{color:T.textMuted,fontSize:16}}>→</span>
                <span style={{fontSize:20,fontWeight:700,color:T.ru}}>{e.short_ru}</span>
              </>}
              {e.note && <span style={{fontSize:11,color:T.accent,fontStyle:'italic'}}>{e.note}</span>}
            </>
          ) : (
            <>
              <span style={{...s.headword,color:T.ru}}>{e.russian_word||word}</span>
              <span style={{color:T.textMuted,fontSize:16}}>→</span>
              <span style={{fontSize:20,fontWeight:700,color:T.kk}}>{e.headword||'—'}</span>
              {e.headword_latin&&<span style={{fontSize:12,color:T.textMuted}}>[{e.headword_latin}]</span>}
            </>
          )}
        </div>
        <div style={{display:'flex',gap:6,alignItems:'center',flexShrink:0,flexWrap:'wrap',justifyContent:'flex-end'}}>
          {/* Значок источника */}
          {e.source==='base'
            ? <span style={{fontSize:10,padding:'2px 7px',background:'rgba(120,200,120,0.15)',border:'1px solid rgba(120,200,120,0.4)',borderRadius:4,color:'#7fc87f',letterSpacing:'0.05em'}}>📚 База данных</span>
            : e.source==='db'
            ? <span style={{fontSize:10,padding:'2px 7px',background:'rgba(100,140,255,0.12)',border:'1px solid rgba(100,140,255,0.3)',borderRadius:4,color:'#8aabff',letterSpacing:'0.05em'}}>🗄️ sozlik.db</span>
            : e.source==='turabaev'
            ? <span style={{fontSize:10,padding:'2px 7px',background:'rgba(180,140,80,0.12)',border:'1px solid rgba(180,140,80,0.3)',borderRadius:4,color:'#c8a04a',letterSpacing:'0.05em'}}>📘 Тураев 2010</span>
            : e.source==='pdf'
            ? <span style={{fontSize:10,padding:'2px 7px',background:'rgba(80,180,80,0.12)',border:'1px solid rgba(80,180,80,0.3)',borderRadius:4,color:'#80c080',letterSpacing:'0.05em'}}>📄 PDF</span>
            : <span style={{fontSize:10,padding:'2px 7px',background:'rgba(201,168,76,0.1)',border:`1px solid ${T.goldDim}`,borderRadius:4,color:T.gold,letterSpacing:'0.05em'}}>🧠 Claude AI</span>
          }
          {e.volume && <span style={{fontSize:11,color:T.textMuted}}>Т.{e.volume}{e.page?` с.${e.page}`:''}</span>}
          {e.pos && <span style={s.posTag}>{e.pos}</span>}
          <button style={s.iconBtn} onClick={onSpeak} title="Произнести">🔊</button>
          <button style={{...s.iconBtn,color:bookmarked?T.gold:T.textMuted}} onClick={onBookmark} title="Закладка">{bookmarked?'⭐':'☆'}</button>
          <button style={s.iconBtn} onClick={onCopy} title="Копировать">📋</button>
        </div>
      </div>


      <div style={s.cardBody}>

        {/* Definitions */}
        <div style={s.sectionLabel}>{(mode==='kk'||mode==='kk_lat')?'Значение (на русском)':'Қарақалпақша түсиндирме'}</div>
        {(e.definitions||[]).map(d => (
          <div key={d.num} style={{marginBottom:10}}>
            <div style={s.defText}>
              {e.source==='db'
                ? <span dangerouslySetInnerHTML={{__html: d.text}} />
                : <>{(e.definitions?.length||0)>1 && <span style={{color:T.gold,fontWeight:600,marginRight:4}}>{d.num}.</span>}
                   {mode==='ru'?<span style={{color:T.textDim}}>{d.text}</span>:d.text}</>
              }
            </div>
            {d.text_ru && d.text_ru !== d.text && <div style={{fontSize:fs-3,color:T.textMuted,fontStyle:'italic',marginTop:2}}>(перевод: {d.text_ru})</div>}
            {d.examples?.length>0 && (
              <div style={s.exBox}>
                {d.examples.map((ex,i)=><div key={i} style={s.exLine}>— {ex}</div>)}
              </div>
            )}
          </div>
        ))}

        {/* Synonyms */}
        {(e.synonyms||e.synonyms_kk) && (
          <><div style={{...s.sectionLabel,marginTop:14}}>Синонимы</div>
          <div style={{fontSize:fs-1,color:T.kk}}>{e.synonyms||e.synonyms_kk}</div></>
        )}

        {/* Antonyms */}
        {e.antonyms && (
          <><div style={{...s.sectionLabel,marginTop:14}}>Антонимы</div>
          <div style={{fontSize:fs-1,color:T.ru}}>{e.antonyms}</div></>
        )}

        {/* Related */}
        {e.related?.length>0 && (
          <><div style={{...s.sectionLabel,marginTop:14}}>Однокоренные слова</div>
          <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
            {e.related.map(r=>(
              <span key={r} style={{...s.chip}} onClick={()=>{}}>{r}</span>
            ))}
          </div></>
        )}

        {/* Etymology */}
        {e.etymology && (
          <><div style={{...s.sectionLabel,marginTop:14}}>Этимология</div>
          <div style={{fontSize:fs-2,color:T.textDim,lineHeight:1.6,fontStyle:'italic'}}>{e.etymology}</div></>
        )}

        {/* Phraseology */}
        {e.phraseology && (
          <><div style={{...s.sectionLabel,marginTop:14}}>Фразеологизмы</div>
          <div style={{fontSize:fs-1,color:T.textDim,lineHeight:1.6}}>{e.phraseology}</div></>
        )}

        {/* Original fragment */}
        {e.original_fragment && (
          <><div style={{...s.sectionLabel,marginTop:14}}>Из словаря (на каракалпакском)</div>
          <div style={s.origBox}>{e.original_fragment}</div></>
        )}

        {/* Dilmash examples */}
        {dilmashSentences.length > 0 && (
          <><div style={{...s.sectionLabel,marginTop:14}}>
            Примеры предложений <span style={{fontSize:10,color:T.textMuted,fontWeight:400}}>(dilmash)</span>
          </div>
          <div style={s.exBox}>
            {dilmashSentences.map((ex, i) => (
              <div key={i} style={{marginBottom: i < dilmashSentences.length-1 ? 8 : 0}}>
                <div style={{...s.exLine, color: T.kk, fontStyle:'normal'}}>{ex.kk}</div>
                <div style={{...s.exLine, color: T.textDim, fontSize: fs-3}}>{ex.ru}</div>
              </div>
            ))}
          </div></>
        )}
      </div>
    </div>
  );
}

// ── Browse List ────────────────────────────────────────────────────────────
function BrowseList({ T, s, data, letter, mode, onSelect }) {
  if (!data?.length) return <div style={s.errorBox}>Слова на «{letter}» не найдены.</div>;
  return (
    <div style={{animation:'fadeUp 0.3s ease'}}>
      <div style={{fontSize:12,color:T.textMuted,marginBottom:12}}>
        Слова на <strong style={{color:T.text}}>«{letter}»</strong> · {data.length} слов
      </div>
      <div style={s.browseGrid}>
        {data.map((w,i)=>(
          <div key={i} style={s.browseItem} onClick={()=>onSelect(w.word)}
            onMouseEnter={e=>{e.currentTarget.style.background=T.surface2;e.currentTarget.style.borderColor=T.goldDim;}}
            onMouseLeave={e=>{e.currentTarget.style.background=T.surface;e.currentTarget.style.borderColor=T.border;}}>
            <div>
              <div style={{fontWeight:700,fontSize:14,color:mode==='kk'?T.kk:T.ru}}>{w.word}</div>
              <div style={{fontSize:11,color:T.textMuted,marginTop:2}}>{w.brief}</div>
            </div>
            <span style={{fontSize:10,color:T.textMuted,flexShrink:0}}>{w.pos}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Semantic Result ────────────────────────────────────────────────────────
function SemanticResult({ T, s, data, query, onSelect, mode }) {
  if (!data?.length) return <div style={s.errorBox}>Ничего не найдено по запросу «{query}».</div>;
  return (
    <div style={{animation:'fadeUp 0.3s ease'}}>
      <div style={{fontSize:12,color:T.textMuted,marginBottom:12}}>
        По смыслу «<strong style={{color:T.text}}>{query}</strong>» · {data.length} слов
      </div>
      <div style={s.browseGrid}>
        {data.map((w,i)=>(
          <div key={i} style={s.browseItem} onClick={()=>onSelect(w.word)}
            onMouseEnter={e=>{e.currentTarget.style.background=T.surface2;e.currentTarget.style.borderColor=T.goldDim;}}
            onMouseLeave={e=>{e.currentTarget.style.background=T.surface;e.currentTarget.style.borderColor=T.border;}}>
            <div>
              <div style={{fontWeight:700,fontSize:14,color:mode==='kk'?T.kk:T.ru}}>{w.word}</div>
              <div style={{fontSize:11,color:T.textMuted,marginTop:2}}>{w.brief}</div>
            </div>
            <span style={{fontSize:10,color:T.textMuted,flexShrink:0}}>{w.pos}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Semantic Tab ───────────────────────────────────────────────────────────
function SemanticTab({ T, s, onSearch, loading, loadMsg, result, onSelect, mode }) {
  const [q, setQ] = useState('');
  const [semLang, setSemLang] = useState('ru');
  const [showKb, setShowKb] = useState(false);

  const kbRows = semLang === 'kk' ? KK_KB_ROWS : semLang === 'kk_lat' ? LAT_KB_ROWS : RU_KB_ROWS;
  const kbPress = (ch) => {
    if (ch === '⌫') setQ(p => p.slice(0, -1));
    else setQ(p => p + ch);
  };

  const EXAMPLES = {
    ru:     ['честь уважение', 'радость счастье', 'вода река', 'мужество храбрость', 'красота'],
    kk:     ['намыс ҳүрмет', 'шаттық қуўаныш', 'суў дәрья', 'батырлық жигерлик', 'сулыўлық'],
    kk_lat: ['namıs húrmet', 'shattıq quwanısh', 'suw dárya', 'batırlıq jigerlilik', 'sulıwlıq'],
  };

  const LANGS = [
    { id:'ru',     label:'Русский' },
    { id:'kk',     label:'Қарақалпақша' },
    { id:'kk_lat', label:'Qaraqalpaqsha' },
  ];

  const PLACEHOLDERS = {
    ru:     '"честь, уважение, авторитет"',
    kk:     '"намыс, ҳүрмет, беделлилик"',
    kk_lat: '"namıs, húrmet, bedellilik"',
  };

  const HINTS = {
    ru:     '💡 Опишите значение на русском — найдём каракалпакские слова',
    kk:     '💡 Қарақалпақ тилинде мәнисти жазың — сөз табамыз',
    kk_lat: '💡 Qaraqalpaq tilinde mánisti jazıń — sóz tabamız',
  };

  return (
    <div style={{padding:'20px 0'}}>
      {/* Переключатель языка */}
      <div style={{display:'flex', gap:6, marginBottom:14, flexWrap:'wrap'}}>
        {LANGS.map(lang => (
          <button key={lang.id}
            style={{padding:'5px 14px', borderRadius:6, cursor:'pointer', fontSize:12, fontFamily:'Georgia,serif',
              background: semLang===lang.id ? T.gold : T.surface2,
              color:      semLang===lang.id ? '#1a1814' : T.textDim,
              border:     `1px solid ${semLang===lang.id ? T.gold : T.border}`,
              fontWeight: semLang===lang.id ? 700 : 400,
            }}
            onClick={() => { setSemLang(lang.id); setQ(''); setShowKb(false); }}>
            {lang.label}
          </button>
        ))}
      </div>

      <div style={{fontSize:13,color:T.textDim,marginBottom:10,lineHeight:1.6}}>
        {HINTS[semLang]}
      </div>

      {/* Поле ввода */}
      <div style={s.searchWrap}>
        <input style={s.searchInput} value={q} onChange={e=>setQ(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&onSearch(q)}
          placeholder={PLACEHOLDERS[semLang]} />
        <div style={s.searchActions}>
          <button style={s.iconBtn} title="Клавиатура" onClick={() => setShowKb(v=>!v)}>⌨️</button>
          <button style={s.searchBtn} onClick={()=>onSearch(q)}>🔍</button>
        </div>
      </div>

      {/* Экранная клавиатура */}
      {showKb && (
        <div style={{...s.keyboard, marginTop:8}}>
          {kbRows.map((row, ri) => (
            <div key={ri} style={s.kbRow}>
              {row.map(ch => (
                <button key={ch} style={ch==='⌫'?{...s.kbKey,...s.kbDel}:s.kbKey} onClick={() => kbPress(ch)}>{ch}</button>
              ))}
            </div>
          ))}
          <button style={s.kbEnter} onClick={() => onSearch(q)}>Поиск ↵</button>
        </div>
      )}

      {/* Подсказки */}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
        {EXAMPLES[semLang].map(ex=>(
          <span key={ex} style={s.hintTag} onClick={()=>{ setQ(ex); onSearch(ex); }}>{ex}</span>
        ))}
      </div>

      <div style={{marginTop:20}}>
        {loading && <LoadingState T={T} msg={loadMsg} />}
        {!loading && result?.type==='semantic' && (
          <SemanticResult T={T} s={s} data={result.data} query={result.query} onSelect={onSelect} mode={mode} />
        )}
        {!loading && result?.type==='error' && <div style={s.errorBox}>⚠️ {result.msg}</div>}
      </div>
    </div>
  );
}

// ── Cards Tab ──────────────────────────────────────────────────────────────
function CardsTab({ T, s, words, cardIdx, setCardIdx, cardFlipped, setCardFlipped, onLookup, setTab }) {
  if (words.length === 0) return (
    <div style={{textAlign:'center',padding:'50px 20px'}}>
      <div style={{fontSize:36,marginBottom:12,opacity:0.4}}>🃏</div>
      <div style={{color:T.textDim,fontSize:14}}>Нет слов для карточек. Добавьте в закладки или выполните поиск.</div>
    </div>
  );
  const current = words[cardIdx % words.length];
  const total = words.length;
  return (
    <div style={{padding:'24px 0',display:'flex',flexDirection:'column',alignItems:'center',gap:20}}>
      <div style={{fontSize:12,color:T.textMuted}}>{(cardIdx%total)+1} / {total}</div>

      <div style={{width:'100%',maxWidth:420,perspective:1000}}
        onClick={() => setCardFlipped(f=>!f)}>
        <div style={{
          background:T.surface, border:`1px solid ${T.border}`, borderRadius:16,
          padding:'40px 28px', textAlign:'center', cursor:'pointer',
          minHeight:200, display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center', gap:12,
          animation:'flipIn 0.3s ease', boxShadow:`0 4px 24px rgba(0,0,0,0.2)`,
        }}>
          {!cardFlipped ? (
            <>
              <div style={{fontSize:28,fontWeight:700,color:current.mode==='kk'?T.kk:T.ru}}>{current.word}</div>
              <div style={{fontSize:12,color:T.textMuted}}>Нажмите чтобы увидеть значение</div>
            </>
          ) : (
            <>
              <div style={{fontSize:16,color:T.text,lineHeight:1.6}}>
                {current.entry?.definitions?.[0]?.text || '—'}
              </div>
              {current.entry?.headword && current.mode==='ru' && (
                <div style={{fontSize:18,fontWeight:700,color:T.kk,marginTop:8}}>{current.entry.headword}</div>
              )}
            </>
          )}
        </div>
      </div>

      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <button style={s.cardNavBtn} onClick={() => { setCardIdx(i=>(i-1+total)%total); setCardFlipped(false); }}>← Назад</button>
        <button style={{...s.cardNavBtn,background:T.gold,color:'#1a1814'}} onClick={() => { setCardIdx(i=>(i+1)%total); setCardFlipped(false); }}>Далее →</button>
      </div>

      <button style={{...s.hintTag,fontSize:12}} onClick={() => { onLookup(current.word); setTab('search'); }}>
        Открыть в словаре →
      </button>
    </div>
  );
}

// ── Loading & Empty ────────────────────────────────────────────────────────
function LoadingState({ T, msg }) {
  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'50px 20px',gap:16}}>
      <div style={{width:36,height:36,borderRadius:'50%',border:`2px solid #3a3628`,borderTopColor:T.gold,animation:'spin 0.8s linear infinite'}} />
      <div style={{color:T.textDim,fontSize:13}}>{msg}</div>
    </div>
  );
}

function EmptyState({ T }) {
  return (
    <div style={{textAlign:'center',padding:'50px 20px'}}>
      <div style={{fontSize:40,marginBottom:12,opacity:0.35}}>📚</div>
      <div style={{fontSize:17,color:T.textDim,marginBottom:8}}>Сөзликке хош келдиңиз</div>
      <div style={{fontSize:12,color:T.textMuted,maxWidth:340,margin:'0 auto',lineHeight:1.6}}>
        Введите слово или нажмите букву алфавита
      </div>
    </div>
  );
}

// ── Convert Tab ───────────────────────────────────────────────────────────
function ConvertTab({ T, s, input, setInput, dir, setDir }) {
  const output = dir === 'lat2cyr' ? latinToCyrillic(input) : cyrillicToLatin(input);

  const PAIRS = [
    { from:'A/a', to:'А/а' },{ from:'Á/á', to:'Ə/ə (Ə)' },
    { from:'G/g', to:'Г/г' },{ from:'Ǵ/ǵ', to:'Ғ/ғ' },
    { from:'Q/q', to:'Қ/қ' },{ from:'N/n', to:'Н/н' },
    { from:'Ń/ń', to:'Ң/ң' },{ from:'O/o', to:'О/о' },
    { from:'Ó/ó', to:'Ө/ө' },{ from:'U/u', to:'У/у' },
    { from:'Ú/ú', to:'Ү/ү' },{ from:'W/w', to:'Ұ/ұ' },
    { from:'H/h', to:'Ҳ/ҳ' },{ from:'J/j', to:'Ж/ж' },
    { from:'Y/y', to:'Й/й' },{ from:'Sh/sh', to:'Ш/ш' },
    { from:'Ch/ch', to:'Ч/ч' },{ from:'Ts/ts', to:'Ц/ц' },
  ];

  return (
    <div style={{padding:'20px 0'}}>
      <div style={{fontSize:13,color:T.textDim,marginBottom:16,lineHeight:1.6}}>
        🔄 Конвертация между латинским и кириллическим каракалпакским
      </div>

      {/* Direction toggle */}
      <div style={{display:'flex',border:`1px solid ${T.border}`,borderRadius:8,overflow:'hidden',marginBottom:16}}>
        {[
          {id:'lat2cyr', label:'Latın → Кирилл'},
          {id:'cyr2lat', label:'Кирилл → Latın'},
        ].map(d => (
          <button key={d.id} onClick={() => setDir(d.id)} style={{
            flex:1, padding:'10px', border:'none', cursor:'pointer',
            fontFamily:'Georgia,serif', fontSize:13,
            background: dir===d.id ? T.gold : T.surface,
            color: dir===d.id ? '#1a1814' : T.textDim,
            fontWeight: dir===d.id ? 700 : 400,
          }}>{d.label}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{marginBottom:10}}>
        <div style={{fontSize:10,color:T.textMuted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:6}}>
          {dir==='lat2cyr' ? 'Qaraqalpaqsha latın (jazıń)' : 'Қарақалпақша (кирилл)'}
        </div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={dir==='lat2cyr' ? 'Mısalı: Qaraqalpaqstan, batıw, sóz...' : 'Мысалы: Қарақалпақстан, батыў, сөз...'}
          rows={5}
          style={{
            width:'100%', padding:'12px 14px', background:T.surface,
            border:`1px solid ${T.border}`, borderRadius:8,
            fontFamily:'Georgia,serif', fontSize:15, color:T.text,
            outline:'none', resize:'vertical', lineHeight:1.6,
          }}
        />
      </div>

      {/* Output */}
      {input && (
        <div style={{marginBottom:16}}>
          <div style={{fontSize:10,color:T.textMuted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:6}}>
            {dir==='lat2cyr' ? 'Қарақалпақша (кирилл)' : 'Qaraqalpaqsha latın (nátiyje)'}
          </div>
          <div style={{
            padding:'12px 14px', background:T.surface2,
            border:`1px solid ${T.border}`, borderRadius:8,
            fontFamily:'Georgia,serif', fontSize:15, color:T.text,
            lineHeight:1.6, minHeight:60, whiteSpace:'pre-wrap',
          }}>
            {output}
          </div>
          <button onClick={() => navigator.clipboard?.writeText(output).catch(()=>{})}
            style={{marginTop:8,padding:'6px 14px',background:'transparent',border:`1px solid ${T.border}`,borderRadius:5,cursor:'pointer',fontSize:12,color:T.textDim}}>
            📋 Копировать
          </button>
        </div>
      )}

      {/* Reference table */}
      <div style={{marginTop:16}}>
        <div style={{fontSize:10,color:T.textMuted,textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>Таблица соответствия (Latin → Кирилица)</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
          {PAIRS.map(p => (
            <div key={p.from} style={{
              padding:'3px 9px', background:T.surface, border:`1px solid ${T.border}`,
              borderRadius:5, fontSize:11, fontFamily:'monospace',
              color:T.textDim, display:'flex', gap:5, alignItems:'center',
            }}>
              <span style={{color:T.kk}}>{p.from}</span>
              <span style={{color:T.textMuted}}>→</span>
              <span style={{color:T.gold}}>{p.to}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── PDF Diagnostics ────────────────────────────────────────────────────────
function PdfDiagnostics({ T, text }) {
  const KK_CHARS = [
    { ch: 'Ә', lo: 'ә', name: 'Ә' },
    { ch: 'Ғ', lo: 'ғ', name: 'Ғ' },
    { ch: 'Қ', lo: 'қ', name: 'Қ' },
    { ch: 'Ң', lo: 'ң', name: 'Ң' },
    { ch: 'Ө', lo: 'ө', name: 'Ө' },
    { ch: 'Ү', lo: 'ү', name: 'Ү' },
    { ch: 'Ұ', lo: 'ұ', name: 'Ұ' },
    { ch: 'Ҳ', lo: 'ҳ', name: 'Ҳ' },
  ];
  const count = (ch) => (text.match(new RegExp(ch, 'g')) || []).length;
  const total = text.length;
  const sample = text.slice(0, 300);

  const rows = KK_CHARS.map(({ ch, lo, name }) => {
    const n = count(ch) + count(lo);
    const ok = n > 10;
    return { name, n, ok };
  });

  const allOk = rows.every(r => r.ok);

  return (
    <div style={{marginTop:18,padding:'12px 14px',background:T.surface,border:`1px solid ${T.border}`,borderRadius:8}}>
      <div style={{fontSize:11,letterSpacing:'0.1em',textTransform:'uppercase',color:T.textMuted,marginBottom:10}}>
        🔬 Диагностика спецсимволов
      </div>

      <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:12}}>
        {rows.map(({ name, n, ok }) => (
          <div key={name} style={{
            padding:'4px 10px',borderRadius:5,fontSize:12,fontFamily:'monospace',
            background: ok ? 'rgba(80,180,80,0.1)' : 'rgba(212,80,80,0.1)',
            border: `1px solid ${ok ? 'rgba(80,180,80,0.3)' : 'rgba(212,80,80,0.3)'}`,
            color: ok ? '#80c080' : '#d48080',
          }}>
            {name} {ok ? '✓' : '✗'} <span style={{opacity:0.7}}>{n}</span>
          </div>
        ))}
      </div>

      {!allOk && (
        <div style={{fontSize:11,color:'#d48080',marginBottom:10,lineHeight:1.6}}>
          ⚠️ Буквы с ✗ встречаются редко — возможна ошибка OCR в PDF.
          Символы с нулевым счётчиком скорее всего заменены другими буквами.
        </div>
      )}
      {allOk && (
        <div style={{fontSize:11,color:'#80c080',marginBottom:10}}>
          ✓ Все специфические буквы найдены — извлечение корректное.
        </div>
      )}

      <div style={{fontSize:10,color:T.textMuted,marginBottom:4}}>Образец текста (первые 300 символов):</div>
      <div style={{
        fontFamily:'monospace',fontSize:11,color:T.textDim,lineHeight:1.7,
        padding:'8px 10px',background:T.surface2,borderRadius:5,
        wordBreak:'break-all',maxHeight:100,overflow:'auto',
      }}>
        {sample}
      </div>
      <div style={{fontSize:10,color:T.textMuted,marginTop:6}}>
        Всего символов: {total.toLocaleString()}
      </div>
    </div>
  );
}

// ── Style factory ──────────────────────────────────────────────────────────
function makeStyles(T, fs) {
  const UI = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  return {
    root:{ minHeight:'100vh', background:T.bg, color:T.text, fontFamily:'Georgia, serif', fontSize:fs },
    container:{ maxWidth:920, margin:'0 auto', padding:'0 16px' },
    header:{
      position:'sticky', top:0, zIndex:10,
      borderBottom:`1px solid ${T.border}`,
      padding:'14px 0 12px',
      background:T.bgBlur,
      backdropFilter:'blur(14px)',
      WebkitBackdropFilter:'blur(14px)',
    },
    headerRow:{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' },
    headerIcon:{ fontSize:28, lineHeight:1, filter:`drop-shadow(0 0 8px rgba(201,168,76,0.5))`, flexShrink:0 },
    title:{ fontSize:Math.min(fs+3,18), fontWeight:700, color:T.gold, lineHeight:1.2, margin:0, fontFamily:UI, letterSpacing:'-0.02em' },
    subtitle:{ fontSize:10, color:T.textMuted, marginTop:3, letterSpacing:'0.06em', textTransform:'uppercase', fontFamily:UI },
    controls:{ display:'flex', gap:5, alignItems:'center', marginLeft:'auto', flexShrink:0 },
    controlGroup:{ display:'flex', background:T.surface, borderRadius:7, border:`1px solid ${T.border}`, overflow:'hidden' },
    ctrlBtn:{ padding:'6px 11px', background:'transparent', border:'none', cursor:'pointer', fontSize:12, color:T.textDim, transition:'all 0.15s', fontFamily:UI },
    modeTabs:{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6, marginTop:12 },
    modeTab:{ padding:'9px 12px', background:T.surface, border:`1px solid ${T.border}`, borderRadius:8, cursor:'pointer', fontFamily:'Georgia,serif', fontSize:12, color:T.textDim, display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all 0.2s' },
    navTabs:{ display:'flex', borderBottom:`1px solid ${T.border}`, overflowX:'auto', paddingTop:2 },
    navTab:{ padding:'10px 10px 8px', background:'transparent', border:'none', borderBottom:'2px solid transparent', cursor:'pointer', fontSize:10, color:T.textDim, display:'flex', flexDirection:'column', alignItems:'center', gap:1, transition:'color 0.15s', whiteSpace:'nowrap', minWidth:52, fontFamily:UI },
    searchSection:{ padding:'18px 0 14px', borderBottom:`1px solid ${T.border}` },
    searchWrap:{ position:'relative' },
    searchInput:{ width:'100%', padding:'14px 106px 14px 18px', background:T.surface, border:`2px solid ${T.border}`, borderRadius:12, fontFamily:'Georgia,serif', fontSize:fs+1, color:T.text, outline:'none', transition:'border-color 0.2s, box-shadow 0.2s', backdropFilter:'blur(8px)', WebkitBackdropFilter:'blur(8px)' },
    searchActions:{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', display:'flex', gap:4, alignItems:'center' },
    searchBtn:{ background:T.gold, border:'none', borderRadius:8, width:36, height:36, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, transition:'opacity 0.15s' },
    iconBtn:{ background:'transparent', border:`1px solid ${T.border}`, borderRadius:7, width:32, height:32, cursor:'pointer', fontSize:14, color:T.textDim, display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' },
    hints:{ marginTop:8, fontSize:11, color:T.textMuted, display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' },
    hintTag:{ cursor:'pointer', color:T.goldDim, transition:'color 0.15s', fontSize:11 },
    keyboard:{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:'10px 8px', marginBottom:12 },
    kbRow:{ display:'flex', gap:4, justifyContent:'center', marginBottom:4 },
    kbKey:{ padding:'7px 10px', background:T.surface2, border:`1px solid ${T.border}`, borderRadius:6, cursor:'pointer', fontFamily:'Georgia,serif', fontSize:fs, color:T.text, minWidth:34, textAlign:'center', transition:'all 0.1s' },
    kbDel:{ background:'rgba(212,100,80,0.12)', color:'#d48080' },
    kbEnter:{ width:'100%', marginTop:4, padding:'9px', background:T.gold, border:'none', borderRadius:7, cursor:'pointer', fontFamily:'Georgia,serif', fontSize:13, fontWeight:700, color:'#1a1814' },
    alphaSection:{ padding:'12px 0', borderBottom:`1px solid ${T.border}` },
    alphaLabel:{ fontSize:10, letterSpacing:'0.12em', textTransform:'uppercase', color:T.textMuted, marginBottom:8, fontFamily:UI },
    alphaGrid:{ display:'flex', gap:4, flexWrap:'wrap' },
    alphaBtn:{ padding:'4px 8px', background:T.surface, border:`1px solid ${T.border}`, borderRadius:5, color:T.textDim, fontFamily:'Georgia,serif', fontSize:fs-1, cursor:'pointer', lineHeight:1, transition:'all 0.15s' },
    resultArea:{ padding:'20px 0', minHeight:300 },
    card:{ background:T.cardBg, border:`1px solid ${T.border}`, borderRadius:14, overflow:'hidden', marginBottom:14, boxShadow:'0 1px 3px rgba(0,0,0,0.2), 0 4px 14px rgba(0,0,0,0.15)', backdropFilter:'blur(8px)', WebkitBackdropFilter:'blur(8px)' },
    cardHeader:{ padding:'16px 20px 12px', borderBottom:`1px solid ${T.border}`, display:'flex', alignItems:'flex-start', gap:10, flexWrap:'wrap' },
    headword:{ fontSize:fs+8, fontWeight:700, lineHeight:1 },
    posTag:{ fontSize:10, background:'rgba(255,255,255,0.04)', border:`1px solid ${T.border}`, borderRadius:5, padding:'2px 8px', color:T.textMuted, letterSpacing:'0.05em', flexShrink:0, marginTop:2 },
    cardBody:{ padding:'16px 20px' },
    sectionLabel:{ fontSize:10, textTransform:'uppercase', letterSpacing:'0.12em', color:T.textMuted, marginBottom:6, fontFamily:UI },
    defText:{ fontSize:fs, color:T.text, lineHeight:1.7 },
    exBox:{ marginTop:8, padding:'8px 12px', background:'rgba(255,255,255,0.02)', borderLeft:`2px solid ${T.goldDim}`, borderRadius:'0 6px 6px 0' },
    exLine:{ fontStyle:'italic', fontSize:fs-2, color:T.textDim, lineHeight:1.6, marginBottom:3 },
    origBox:{ marginTop:6, padding:'10px 14px', background:'rgba(122,184,212,0.04)', border:'1px solid rgba(122,184,212,0.12)', borderRadius:7, fontSize:fs-2, color:T.textDim, lineHeight:1.6 },
    chip:{ padding:'3px 10px', background:T.surface2, border:`1px solid ${T.border}`, borderRadius:12, fontSize:fs-2, color:T.kk, cursor:'pointer' },
    browseGrid:{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:8 },
    browseItem:{ padding:'10px 14px', background:T.surface, border:`1px solid ${T.border}`, borderRadius:9, cursor:'pointer', display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, transition:'all 0.18s' },
    errorBox:{ background:T.errorBg, border:`1px solid ${T.errorBorder}`, borderRadius:10, padding:'14px 18px', color:T.errorText, fontSize:fs-1, lineHeight:1.5 },
    listTab:{ padding:'18px 0' },
    listHeader:{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 },
    listItem:{ padding:'12px 16px', background:T.surface, border:`1px solid ${T.border}`, borderRadius:9, marginBottom:6, cursor:'pointer', display:'flex', alignItems:'center', gap:10, transition:'background 0.15s', backdropFilter:'blur(8px)', WebkitBackdropFilter:'blur(8px)' },
    listEmpty:{ fontSize:13, color:T.textMuted, padding:'30px 0', textAlign:'center' },
    clearBtn:{ fontSize:11, background:'transparent', border:`1px solid ${T.border}`, borderRadius:6, padding:'4px 12px', cursor:'pointer', color:T.textMuted, fontFamily:UI },
    miniBtn:{ fontSize:12, background:'transparent', border:`1px solid ${T.border}`, borderRadius:5, padding:'2px 7px', cursor:'pointer', color:T.textMuted },
    pdfBox:{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:'18px 20px' },
    uploadBtn:{ display:'inline-block', padding:'10px 20px', background:T.gold, borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:700, color:'#1a1814' },
    cardNavBtn:{ padding:'10px 22px', background:T.surface, border:`1px solid ${T.border}`, borderRadius:9, cursor:'pointer', fontFamily:'Georgia,serif', fontSize:13, color:T.text, transition:'all 0.15s' },
    footer:{ borderTop:`1px solid ${T.border}`, padding:'14px 0', marginTop:28, display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:8 },
  };
}