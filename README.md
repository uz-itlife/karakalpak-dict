# 📖 Қарақалпақ Сөзлиги — Karakalpak Dictionary

<div align="center">

[![Live Demo](https://img.shields.io/badge/🌐%20Live%20Demo-karakalpak--dict.vercel.app-gold?style=for-the-badge)](https://karakalpak-dict.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-uz--itlife-181717?style=for-the-badge&logo=github)](https://github.com/uz-itlife/karakalpak-dict)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev)

**Каракалпакско-русский онлайн словарь с ИИ-переводом и анимированным WebGL фоном**

*Qaraqalpaqsha-Russha online lüǵat — AI awdarma hám animatsiyalı WebGL fon menen*

</div>

---

## ✨ Возможности

| Функция | Описание |
|---|---|
| 🔵 **КК → РУ** | Каракалпакско-русский словарь (кириллица) |
| 🔴 **РУ → КК** | Русско-каракалпакский словарь |
| 🔡 **Latin → RU** | Qaraqalpaqsha (lotin) — Русский |
| 🔤 **RU → Latin** | Русский — Qaraqalpaqsha (lotin) |
| 🌐 **ИИ-перевод** | Перевод предложений через Claude AI (4 направления) |
| 💡 **По смыслу** | Семантический поиск каракалпакских слов по описанию |
| ⌨️ **Клавиатура** | Встроенная КК/Latin клавиатура со спецсимволами |
| 🔧 **OCR-исправление** | Автоисправление ошибок сканирования (Ш→Ң, Ц→Ң) |
| 🔄 **Конвертация** | Перевод между кириллицей и латиницей |
| ⭐ **Закладки** | Сохранение избранных слов |
| 🕐 **История** | История поиска |
| 🃏 **Карточки** | Режим карточек для изучения слов |
| ☀️🌙 **Темы** | Тёмная (с WebGL) и светлая тема |
| 🎨 **WebGL** | Анимированный shader-фон (тёмная тема) |

---

## 📚 Источники данных

- **Баскаков Н.А.** — Каракалпакско-русский словарь, 1958
- **Тураев С.** — Русско-каракалпакский словарь, 2010
- **sozlik.db** — База данных 7-томного Толкового словаря каракалпакского языка (2023, издательство «QARAQALPAQSTAN»)
- **Claude AI** — Anthropic Claude Haiku 4.5 для ИИ-перевода и семантического поиска

---

## 🛠 Технологии

```
Frontend:    React 18 + Vite 5
AI:          Anthropic Claude Haiku 4.5
Database:    SQLite via sql.js (WebAssembly)
PDF:         PDF.js
Hosting:     Vercel (serverless functions + CDN)
Shader:      WebGL (чистый, без библиотек)
```

---

## 🚀 Быстрый старт

### Требования
- Node.js 18+
- Аккаунт [Anthropic](https://console.anthropic.com) (для ИИ-перевода)

### Установка

```bash
# Клонировать репозиторий
git clone https://github.com/uz-itlife/karakalpak-dict.git
cd karakalpak-dict

# Установить зависимости
npm install

# Создать файл с переменными окружения
echo "ANTHROPIC_API_KEY=sk-ant-ваш-ключ" > .env

# Запустить локально
npm run dev
```

Откройте: [http://localhost:5173](http://localhost:5173)

```bash
# Сборка для продакшна
npm run build
```

---

## ☁️ Деплой на Vercel

1. Получите API ключ на [console.anthropic.com](https://console.anthropic.com)
2. Импортируйте репозиторий на [vercel.com](https://vercel.com) → New Project
3. В Settings → Environment Variables добавьте `ANTHROPIC_API_KEY`
4. Redeploy — готово!

---

## 📁 Структура проекта

```
karakalpak-dict/
├── api/
│   └── nllb.js                  # Serverless function — ИИ-перевод
├── public/
│   ├── sozlik.db                # SQLite: 7-томный толковый словарь
│   ├── sql-wasm.wasm            # WebAssembly для SQLite
│   ├── kk_baskakov_clean.json   # Словарь Баскакова 1958
│   ├── turabaev_full_ru_kk.json # Словарь Тураева 2010
│   ├── dilmash_examples.json    # Примеры предложений
│   └── kk_base.json             # Базовый словарь
├── src/
│   ├── App.jsx                  # Главный компонент
│   ├── ShaderBackground.jsx     # WebGL plasma shader
│   └── main.jsx                 # Точка входа React
├── vercel.json
├── vite.config.js
└── .gitignore
```

---

## 📄 Лицензия

MIT © 2026 Abdimuratov Baxrom Izetullayevich

Подробнее: [LICENSE](LICENSE)

---

## 👤 Автор

**Abdimuratov Baxrom Izetullayevich**

[![GitHub](https://img.shields.io/badge/GitHub-uz--itlife-181717?style=flat&logo=github)](https://github.com/uz-itlife)

---

<div align="center">

Сделано с ❤️ для сохранения каракалпакского языка

*Qaraqalpaq tilini saqlap qalıw ushın ❤️ penen jasalǵan*

</div>
