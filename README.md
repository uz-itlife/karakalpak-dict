# 📖 Қарақалпақ Тилиниң Түсиндирме Сөзлиги

Толковый словарь каракалпакского языка — 7 томов, 38 000+ статей.

## Возможности

- 🔵 Каракалпакча → Русча (перевод и толкование)
- 🔴 Русча → Каракалпакча
- 📄 Поиск по загруженным PDF томам словаря
- ⌨️ Встроенная каракалпакская клавиатура
- 🔧 Исправление OCR-ошибок (Ш→Ң, Ц→Ң)
- ⭐ Закладки и история поиска
- 🃏 Режим карточек для изучения
- ☀️/🌙 Тёмная и светлая тема

---

## Деплой на Vercel (публикация в интернете)

### 1. Получите API ключ Anthropic
- Зайдите на [console.anthropic.com](https://console.anthropic.com)
- Создайте аккаунт → API Keys → Create Key
- Скопируйте ключ (начинается с `sk-ant-...`)

### 2. Залейте код на GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/ВАШ_НИК/karakalpak-dict.git
git push -u origin main
```

### 3. Подключите Vercel
- Зайдите на [vercel.com](https://vercel.com)
- New Project → Import из GitHub → выберите репозиторий
- Нажмите **Deploy** (Vercel сам определит Vite)

### 4. Добавьте API ключ в Vercel
- В проекте: **Settings → Environment Variables**
- Добавьте:
  - Name: `ANTHROPIC_API_KEY`
  - Value: `sk-ant-ваш-ключ`
- Нажмите **Save**
- Затем **Deployments → Redeploy**

### 5. Готово! 🎉
Ваш сайт доступен по адресу: `https://karakalpak-dict.vercel.app`

---

## Локальная разработка

```bash
# 1. Установить зависимости
npm install

# 2. Создать файл .env с ключом
echo "ANTHROPIC_API_KEY=sk-ant-ваш-ключ" > .env

# 3. Запустить
npm run dev
```

Откройте: [http://localhost:5173](http://localhost:5173)

---

## Структура проекта

```
karakalpak-dict/
├── api/
│   └── translate.js      # Vercel Function (скрывает API ключ)
├── src/
│   ├── App.jsx            # Основное приложение
│   └── main.jsx           # Точка входа React
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── .gitignore
```

---

## Технологии

- **React 18** + **Vite**
- **Vercel** (хостинг + serverless functions)
- **Claude Haiku 4.5** (AI перевод)
- **PDF.js** (извлечение текста из PDF)
