# YT Comment Miner

Автономный одностраничный веб-сервис (SPA) на чистом HTML5, CSS3 и Vanilla JavaScript для анализа комментариев YouTube-видео и поиска болей, вопросов и идей аудитории с помощью **YouTube Data API v3** и **Google Gemini API (`gemini-2.5-flash`)**.

Работает **100% на стороне клиента** (без бэкенда, баз данных, сборщиков и сторонних зависимостей). Все настройки и ключи хранятся локально в `localStorage` браузера со строгим префиксом `ytcm_`.

## Возможности

- Загрузка до **100** или **300** релевантных комментариев (с автоматической пагинацией через `nextPageToken` и фильтрацией коротких/дублирующихся комментариев).
- Поддержка всех основных форматов ссылок: `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/shorts/ID`, `youtube.com/live/ID`.
- Структурированный анализ через **Gemini 2.5 Flash** по 4 категориям:
  1. 🔥 Главные боли, проблемы и возражения зрителей (с цитатами).
  2. ❓ Прямые вопросы аудитории.
  3. 💡 Готовые идеи для следующих видео и Shorts.
  4. 🏆 Топ-3 самых важных инсайта с наибольшим откликом (лайками).
- Переключение языка интерфейса и отчета: **RU / EN**.
- Экспорт отчета в Markdown: копирование в буфер обмена и скачивание `.md` файла.
- Тёмная минималистичная тема, адаптация от **320px** (iPhone SE) до десктопа.

---

## Быстрый старт

1. Откройте файл `index.html` напрямую в браузере (или поднимите локальный статический сервер, например `python3 -m http.server 8080`).
2. В блоке **«Настройки API»** введите два бесплатных ключа (инструкция ниже).
3. Вставьте ссылку на YouTube-видео, выберите глубину анализа и нажмите **«Проанализировать комментарии»**.

---

## Как получить бесплатные API-ключи

### 1. YouTube Data API v3 Key (Google Cloud Console)

Бесплатная квота — **10 000 единиц в день** (один запрос `commentThreads` стоит 1 единицу, то есть хватит на тысячи анализов).

1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/).
2. Создайте новый проект (или выберите существующий).
3. Откройте страницу [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) и нажмите **Enable (Включить)**.
4. Перейдите в **APIs & Services → Credentials** → нажмите **+ Create Credentials → API key**.
5. Скопируйте полученный ключ (`AIzaSy...`).
   *(Рекомендуется нажать Edit API key → API restrictions → Restrict key → выбрать только «YouTube Data API v3».)*

### 2. Google Gemini API Key (Google AI Studio)

Google AI Studio предоставляет бесплатный тариф для модели `gemini-2.5-flash`.

1. Перейдите в [Google AI Studio — API Keys](https://aistudio.google.com/app/apikey).
2. Войдите в Google-аккаунт и нажмите **Create API key**.
3. Выберите или создайте проект и скопируйте сгенерированный ключ (`AIzaSy...`).

> **Безопасность:** ключи сохраняются только в `localStorage` вашего браузера (`ytcm_yt_api_key`, `ytcm_gemini_api_key`) и никогда не передаются на сторонние серверы. Вы можете удалить их в любой момент кнопкой **«Очистить ключи»**.

---

## Деплой на GitHub Pages

Проект состоит из статических файлов и не требует сборки.

1. Создайте новый репозиторий на GitHub (например, `yt-comment-miner`).
2. Загрузите файлы проекта (`index.html`, `style.css`, `app.js`, `README.md`) в ветку `main`:
   ```bash
   git add index.html style.css app.js README.md
   git commit -m "Initial YT Comment Miner SPA"
   git branch -M main
   git remote add origin https://github.com/<ваш-логин>/yt-comment-miner.git
   git push -u origin main
   ```
3. В репозитории откройте **Settings → Pages**.
4. В разделе **Build and deployment → Source** выберите **Deploy from a branch**.
5. Укажите ветку `main` и папку `/ (root)`, затем нажмите **Save**.
6. Через 1–2 минуты сервис будет доступен по адресу `https://<ваш-логин>.github.io/yt-comment-miner/`.

---

## Структура проекта

```text
yt-comment-miner/
├── index.html   # Разметка SPA
├── style.css    # Тёмная тема и адаптивная вёрстка (от 320px)
├── app.js       # Логика YouTube API, Gemini API, i18n и экспорт Markdown
└── README.md    # Документация
```
