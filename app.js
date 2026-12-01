(() => {
  "use strict";

  // =========================================================================
  // Isolated Storage Layer (strict "ytcm_" prefix only)
  // =========================================================================
  const STORAGE_PREFIX = "ytcm_";
  const STORAGE_KEYS = Object.freeze({
    ytApiKey: `${STORAGE_PREFIX}yt_api_key`,
    geminiApiKey: `${STORAGE_PREFIX}gemini_api_key`,
    lang: `${STORAGE_PREFIX}lang`,
    depth: `${STORAGE_PREFIX}depth`,
    apiPanelOpen: `${STORAGE_PREFIX}api_panel_open`,
  });

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, value) {
    if (!key.startsWith(STORAGE_PREFIX)) {
      throw new Error(`Unsafe storage key without "${STORAGE_PREFIX}" prefix.`);
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota / private browsing errors gracefully
    }
  }

  function clearOnlyYtcmStorage() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore storage access restrictions
    }
  }

  function formatLikesCount(count, lang = "ru") {
    const n = Math.max(0, Math.round(Number(count) || 0));
    if (lang === "en") {
      return `${n} ${n === 1 ? "like" : "likes"}`;
    }
    const mod10 = n % 10;
    const mod100 = n % 100;
    let word = "лайков";
    if (mod10 === 1 && mod100 !== 11) {
      word = "лайк";
    } else if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) {
      word = "лайка";
    }
    return `${n} ${word}`;
  }

  // =========================================================================
  // Internationalization (RU / EN)
  // =========================================================================
  const I18N = {
    ru: {
      appSubtitle: "Честный срез комментариев YouTube",
      heroTitle: "Что на самом деле пишут под вашим видео",
      heroSubtitle:
        "Вставьте ссылку — через минуту получите боли зрителей, вопросы без ответа и идеи для следующих роликов. Всё из живых комментариев.",
      apiSettingsTitle: "Настройки API",
      apiStatusReady: "Ключи готовы",
      apiStatusMissing: "Ключи не заданы",
      apiStatusPartial: "Нужен ещё 1 ключ",
      apiSecurityNote:
        "Безопасно: ключи читают только открытые комментарии, доступа к вашему каналу у них нет. Они хранятся только в вашем браузере и никуда не отправляются.",
      apiGuideTitle: "Как получить 2 бесплатных ключа за 2 минуты",
      apiGuideStep1: " — нажать Create API key и вставить в поле Gemini.",
      apiGuideStep2:
        " — нажать Enable, затем в Credentials создать API key и вставить в поле YouTube.",
      ytKeyLabel: "YouTube Data API v3 Key",
      ytKeyLink: "Получить в Google Cloud Console ↗",
      ytKeyPlaceholder: "Вставьте ключ YouTube Data API v3 (AIzaSy...)",
      geminiKeyLabel: "Google Gemini API Key",
      geminiKeyLink: "Получить в Google AI Studio ↗",
      geminiKeyPlaceholder: "Вставьте ключ Google Gemini API (AIzaSy...)",
      showKeyAria: "Показать ключ",
      hideKeyAria: "Скрыть ключ",
      apiAutoSaveHint: "Автосохранение активно",
      apiSavedNow: "Сохранено в браузере",
      clearKeysBtn: "Очистить ключи",
      toastKeysCleared: "Ключи очищены (удалены только данные ytcm_)",
      analyzerHeading: "Анализ видео",
      videoUrlLabel: "Ссылка на YouTube-видео",
      videoUrlPlaceholder: "https://www.youtube.com/watch?v=... или youtu.be/...",
      videoUrlHelp: "Поддерживаются форматы: watch?v=, youtu.be/, shorts/, live/",
      depthLabel: "Глубина анализа",
      depth100: "100 комментариев (быстро)",
      depth300: "300 комментариев (глубокий анализ)",
      analyzeBtn: "Проанализировать комментарии",
      analyzingBtn: "Идёт анализ...",
      analyzeTrustNote: "Работает в браузере. Ключи остаются у вас.",
      demoReportBtn: "Посмотреть пример разбора (без ключей)",
      demoBadge: "Демо-пример",
      toastDemoLoaded: "Открыт пример отчёта (без API-ключей)",
      step1: "Извлекаем ID видео...",
      step2: "Загружаем комментарии с YouTube...",
      step2Page: (page, max) => `Загружаем комментарии с YouTube (страница ${page} из ${max})...`,
      step3: "Анализируем боли и идеи через Gemini...",
      step3Retry: (model, attempt, max) =>
        `Модель ${model} перегружена, повторная попытка (${attempt}/${max})...`,
      step3Fallback: (model) =>
        `Переключаемся на резервную модель Gemini (${model})...`,
      statAnalyzed: "Проанализировано комментариев:",
      statSubTemplate: (fetched, filtered) =>
        `Загружено с YouTube: ${fetched} · Отфильтровано коротких/дублей: ${filtered}`,
      openVideoLink: "Открыть видео на YouTube ↗",
      copyMdBtn: "Скопировать отчет (Markdown)",
      copiedBtn: "Скопировано!",
      toastCopied: "Скопировано!",
      toastCopyError: "Не удалось скопировать в буфер обмена.",
      downloadMdBtn: "Скачать .md файл",
      toastDownloaded: "Файл отчета .md скачан",
      catPains: "Главные боли и возражения",
      catQuestions: "Прямые вопросы без ответа",
      catIdeas: "Готовые идеи для следующих видео и Shorts",
      catInsights: "Топ-3 инсайта по лайкам",
      likesLabel: (n) => `👍 ${formatLikesCount(n, "ru")}`,
      hookLabel: "Крючок:",
      quoteBasisLabel: "По комментарию:",
      openCommentLink: "Открыть комментарий ↗",
      emptyCategory: "Сильных сигналов для этой категории в комментариях не нашлось.",
      footerNote: "True Cut · Анализ комментариев YouTube без бэкенда и трекинга",
      // Errors
      errMissingYtKey: "Укажите YouTube Data API v3 Key в блоке «Настройки API».",
      errMissingGeminiKey: "Укажите Google Gemini API Key в блоке «Настройки API».",
      errMissingBothKeys: "Укажите оба API-ключа (YouTube и Gemini) в блоке «Настройки API».",
      errInvalidUrl:
        "Некорректная ссылка на YouTube-видео. Поддерживаются форматы: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID, youtube.com/live/ID.",
      errYtCommentsDisabled: "Автор отключил комментарии под этим видео.",
      errYtVideoNotFound: "Видео не найдено или доступ к нему ограничен (приватное/удалённое).",
      errYtQuota: "Исчерпана дневная квота YouTube Data API v3. Попробуйте позже или используйте другой ключ.",
      errYtInvalidKey:
        "Неверный YouTube Data API v3 Key или API не включён в проекте Google Cloud Console.",
      errYtNoComments:
        "Не удалось найти содержательные комментарии (длиной от 10 символов) под этим видео.",
      errYtGeneric: (msg) => `Ошибка YouTube API: ${msg}`,
      errGeminiInvalidKey: "Неверный Google Gemini API Key. Проверьте ключ в Google AI Studio.",
      errGeminiQuota:
        "Превышен лимит запросов к Gemini API (429). Подождите 30–60 секунд и повторите попытку.",
      errGeminiOverloaded:
        "Все модели Gemini временно перегружены (503). Подождите немного и повторите попытку.",
      errGeminiForbidden:
        "Доступ к Gemini API отклонён (403). Проверьте права ключа и доступность сервиса в вашем регионе.",
      errGeminiBlocked: "Gemini не вернул ответ (сработал фильтр безопасности или пустой результат).",
      errGeminiParse: "Не удалось разобрать структурированный ответ Gemini. Попробуйте повторить анализ.",
      errGeminiGeneric: (msg) => `Ошибка Gemini API: ${msg}`,
      errNetwork: "Сетевая ошибка при обращении к API. Проверьте подключение к интернету или блокировщики рекламы.",
      // Markdown report labels
      mdTitle: "True Cut — Отчет анализа комментариев YouTube",
      mdVideoTitle: "Ролик",
      mdChannel: "Канал",
      mdVideo: "Ссылка",
      mdDate: "Дата",
      mdCount: "Проанализировано комментариев",
      mdExamples: "Примеры из комментариев",
      mdFormat: "Формат",
      mdHook: "Крючок",
      mdQuoteBasis: "По комментарию",
      mdSignature: "Сгенерировано в True Cut",
    },
    en: {
      appSubtitle: "Honest YouTube comment breakdown",
      heroTitle: "What your viewers are really telling you",
      heroSubtitle:
        "Paste a video link. In a minute you get audience pains, unanswered questions and next-video ideas, pulled straight from the comments.",
      apiSettingsTitle: "API Settings",
      apiStatusReady: "Keys ready",
      apiStatusMissing: "Keys missing",
      apiStatusPartial: "1 key missing",
      apiSecurityNote:
        "Safe by design: these keys only read public comments and have no access to your channel. They stay locally in your browser and are never sent anywhere else.",
      apiGuideTitle: "How to get 2 free API keys in 2 minutes",
      apiGuideStep1: " — click Create API key and paste it into the Gemini field.",
      apiGuideStep2:
        " — click Enable, then create an API key in Credentials and paste it into the YouTube field.",
      ytKeyLabel: "YouTube Data API v3 Key",
      ytKeyLink: "Get it in Google Cloud Console ↗",
      ytKeyPlaceholder: "Paste YouTube Data API v3 key (AIzaSy...)",
      geminiKeyLabel: "Google Gemini API Key",
      geminiKeyLink: "Get it in Google AI Studio ↗",
      geminiKeyPlaceholder: "Paste Google Gemini API key (AIzaSy...)",
      showKeyAria: "Show key",
      hideKeyAria: "Hide key",
      apiAutoSaveHint: "Auto-save enabled",
      apiSavedNow: "Saved in browser",
      clearKeysBtn: "Clear Keys",
      toastKeysCleared: "Keys cleared (only ytcm_ storage entries removed)",
      analyzerHeading: "Video Analysis",
      videoUrlLabel: "YouTube Video URL",
      videoUrlPlaceholder: "https://www.youtube.com/watch?v=... or youtu.be/...",
      videoUrlHelp: "Supported formats: watch?v=, youtu.be/, shorts/, live/",
      depthLabel: "Analysis Depth",
      depth100: "100 comments (fast)",
      depth300: "300 comments (deep analysis)",
      analyzeBtn: "Analyze Comments",
      analyzingBtn: "Analyzing...",
      analyzeTrustNote: "Runs in your browser. Your keys stay with you.",
      demoReportBtn: "View sample report (no keys needed)",
      demoBadge: "Sample report",
      toastDemoLoaded: "Sample report loaded (no API keys used)",
      step1: "Extracting video ID...",
      step2: "Loading comments from YouTube...",
      step2Page: (page, max) => `Loading comments from YouTube (page ${page} of ${max})...`,
      step3: "Analyzing pains & ideas with Gemini...",
      step3Retry: (model, attempt, max) =>
        `Model ${model} is busy, retrying (${attempt}/${max})...`,
      step3Fallback: (model) =>
        `Switching to fallback Gemini model (${model})...`,
      statAnalyzed: "Comments analyzed:",
      statSubTemplate: (fetched, filtered) =>
        `Fetched from YouTube: ${fetched} · Filtered short/duplicates: ${filtered}`,
      openVideoLink: "Open video on YouTube ↗",
      copyMdBtn: "Copy Report (Markdown)",
      copiedBtn: "Copied!",
      toastCopied: "Copied!",
      toastCopyError: "Failed to copy report to clipboard.",
      downloadMdBtn: "Download .md file",
      toastDownloaded: "Markdown report downloaded",
      catPains: "Top Pains & Objections",
      catQuestions: "Direct Unanswered Questions",
      catIdeas: "Ready-to-Make Video & Shorts Ideas",
      catInsights: "Top 3 Insights by Likes",
      likesLabel: (n) => `👍 ${formatLikesCount(n, "en")}`,
      hookLabel: "Hook:",
      quoteBasisLabel: "From comment:",
      openCommentLink: "Open comment ↗",
      emptyCategory: "No strong signals found for this category in these comments.",
      footerNote: "True Cut · YouTube comment analysis with no backend or tracking",
      // Errors
      errMissingYtKey: "Please enter your YouTube Data API v3 Key in API Settings.",
      errMissingGeminiKey: "Please enter your Google Gemini API Key in API Settings.",
      errMissingBothKeys: "Please enter both API keys (YouTube and Gemini) in API Settings.",
      errInvalidUrl:
        "Invalid YouTube video URL. Supported formats: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID, youtube.com/live/ID.",
      errYtCommentsDisabled: "Comments are disabled for this video.",
      errYtVideoNotFound: "Video not found or unavailable (private or deleted).",
      errYtQuota: "YouTube Data API v3 daily quota exceeded. Try again later or use another key.",
      errYtInvalidKey:
        "Invalid YouTube Data API v3 Key or the YouTube Data API v3 is not enabled in your Google Cloud project.",
      errYtNoComments:
        "No meaningful comments (10+ characters) were found under this video.",
      errYtGeneric: (msg) => `YouTube API error: ${msg}`,
      errGeminiInvalidKey: "Invalid Google Gemini API Key. Please check your key in Google AI Studio.",
      errGeminiQuota:
        "Gemini API rate limit or quota exceeded (429). Wait 30–60 seconds and try again.",
      errGeminiOverloaded:
        "All Gemini models are temporarily overloaded (503). Please wait a moment and try again.",
      errGeminiForbidden:
        "Gemini API access denied (403). Check your key permissions and regional availability.",
      errGeminiBlocked: "Gemini returned no usable output (blocked by safety filter or empty response).",
      errGeminiParse: "Failed to parse structured JSON from Gemini. Please retry the analysis.",
      errGeminiGeneric: (msg) => `Gemini API error: ${msg}`,
      errNetwork: "Network error while contacting API. Check your internet connection or ad blocker.",
      // Markdown report labels
      mdTitle: "True Cut — YouTube Comment Analysis Report",
      mdVideoTitle: "Video Title",
      mdChannel: "Channel",
      mdVideo: "Link",
      mdDate: "Date",
      mdCount: "Comments analyzed",
      mdExamples: "Comment examples",
      mdFormat: "Format",
      mdHook: "Hook",
      mdQuoteBasis: "From comment",
      mdSignature: "Generated with True Cut",
    },
  };

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    lang: "ru",
    depth: 100,
    isLoading: false,
    lastReport: null,
    toastTimer: null,
    copyResetTimer: null,
    saveHintTimer: null,
  };

  // =========================================================================
  // DOM References
  // =========================================================================
  const dom = {
    langButtons: document.querySelectorAll(".lang-btn"),
    apiToggleBtn: document.getElementById("apiToggleBtn"),
    apiSettingsBody: document.getElementById("apiSettingsBody"),
    apiStatusBadge: document.getElementById("apiStatusBadge"),
    apiSaveHint: document.getElementById("apiSaveHint"),
    ytApiKey: document.getElementById("ytApiKey"),
    geminiApiKey: document.getElementById("geminiApiKey"),
    visibilityToggles: document.querySelectorAll(".toggle-visibility"),
    clearKeysBtn: document.getElementById("clearKeysBtn"),
    analyzeForm: document.getElementById("analyzeForm"),
    videoUrl: document.getElementById("videoUrl"),
    depthSelect: document.getElementById("depthSelect"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    analyzeBtnText: document.getElementById("analyzeBtnText"),
    demoReportBtn: document.getElementById("demoReportBtn"),
    btnSpinner: document.querySelector(".btn-spinner"),
    progressBox: document.getElementById("progressBox"),
    progressBarFill: document.getElementById("progressBarFill"),
    progressSteps: document.querySelectorAll(".progress-step"),
    step2Text: document.getElementById("step2Text"),
    step3Text: document.querySelector('.progress-step[data-step="3"] .step-text'),
    errorBox: document.getElementById("errorBox"),
    errorMessage: document.getElementById("errorMessage"),
    resultsSection: document.getElementById("resultsSection"),
    reportVideoMeta: document.getElementById("reportVideoMeta"),
    reportDemoBadge: document.getElementById("reportDemoBadge"),
    reportChannelTitle: document.getElementById("reportChannelTitle"),
    reportVideoTitle: document.getElementById("reportVideoTitle"),
    statAnalyzedCount: document.getElementById("statAnalyzedCount"),
    statSubMeta: document.getElementById("statSubMeta"),
    copyMdBtn: document.getElementById("copyMdBtn"),
    copyMdBtnText: document.getElementById("copyMdBtnText"),
    downloadMdBtn: document.getElementById("downloadMdBtn"),
    painsList: document.getElementById("painsList"),
    questionsList: document.getElementById("questionsList"),
    ideasList: document.getElementById("ideasList"),
    insightsList: document.getElementById("insightsList"),
    painsCount: document.getElementById("painsCount"),
    questionsCount: document.getElementById("questionsCount"),
    ideasCount: document.getElementById("ideasCount"),
    insightsCount: document.getElementById("insightsCount"),
    sectionToggles: document.querySelectorAll(".result-card-toggle"),
    toast: document.getElementById("toast"),
  };

  function t(key, ...args) {
    const dict = I18N[state.lang] || I18N.ru;
    const entry = dict[key];
    if (typeof entry === "function") {
      return entry(...args);
    }
    return entry ?? key;
  }

  // =========================================================================
  // UI Helpers
  // =========================================================================
  function showToast(message) {
    if (state.toastTimer) {
      window.clearTimeout(state.toastTimer);
    }
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    state.toastTimer = window.setTimeout(() => {
      dom.toast.hidden = true;
    }, 2400);
  }

  function showError(message) {
    dom.errorMessage.textContent = message;
    dom.errorBox.hidden = false;
  }

  function clearError() {
    dom.errorMessage.textContent = "";
    dom.errorBox.hidden = true;
    dom.videoUrl.classList.remove("is-invalid");
    dom.ytApiKey.classList.remove("is-invalid");
    dom.geminiApiKey.classList.remove("is-invalid");
  }

  function setApiPanelOpen(isOpen, persist = true) {
    dom.apiToggleBtn.setAttribute("aria-expanded", String(isOpen));
    dom.apiSettingsBody.hidden = !isOpen;
    if (persist) {
      storageSet(STORAGE_KEYS.apiPanelOpen, isOpen ? "1" : "0");
    }
  }

  function updateApiStatusBadge() {
    const hasYt = dom.ytApiKey.value.trim().length > 0;
    const hasGemini = dom.geminiApiKey.value.trim().length > 0;

    dom.apiStatusBadge.classList.remove("status-badge--ok", "status-badge--warn");

    if (hasYt && hasGemini) {
      dom.apiStatusBadge.textContent = t("apiStatusReady");
      dom.apiStatusBadge.classList.add("status-badge--ok");
    } else if (hasYt || hasGemini) {
      dom.apiStatusBadge.textContent = t("apiStatusPartial");
      dom.apiStatusBadge.classList.add("status-badge--warn");
    } else {
      dom.apiStatusBadge.textContent = t("apiStatusMissing");
      dom.apiStatusBadge.classList.add("status-badge--warn");
    }
  }

  function flashSaveHint() {
    dom.apiSaveHint.textContent = t("apiSavedNow");
    if (state.saveHintTimer) {
      window.clearTimeout(state.saveHintTimer);
    }
    state.saveHintTimer = window.setTimeout(() => {
      dom.apiSaveHint.textContent = t("apiAutoSaveHint");
    }, 1800);
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) {
        el.textContent = t(key);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) {
        el.setAttribute("placeholder", t(key));
      }
    });

    dom.visibilityToggles.forEach((btn) => {
      const targetId = btn.getAttribute("data-target");
      const input = targetId ? document.getElementById(targetId) : null;
      const isVisible = input && input.type === "text";
      btn.setAttribute("aria-label", isVisible ? t("hideKeyAria") : t("showKeyAria"));
    });

    dom.langButtons.forEach((btn) => {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    dom.analyzeBtnText.textContent = state.isLoading ? t("analyzingBtn") : t("analyzeBtn");
    updateApiStatusBadge();

    if (state.lastReport) {
      if (state.lastReport.isDemo) {
        state.lastReport = buildDemoReport(state.lang);
      }
      renderResults(state.lastReport);
    }
  }

  function setLoading(isLoading) {
    state.isLoading = isLoading;
    dom.analyzeBtn.disabled = isLoading;
    if (dom.demoReportBtn) {
      dom.demoReportBtn.disabled = isLoading;
    }
    dom.videoUrl.disabled = isLoading;
    dom.depthSelect.disabled = isLoading;
    dom.btnSpinner.hidden = !isLoading;
    dom.analyzeBtnText.textContent = isLoading ? t("analyzingBtn") : t("analyzeBtn");
    dom.progressBox.hidden = !isLoading;
  }

  function setProgressStep(activeStep, progressPercent, customStep2Text = null, customStep3Text = null) {
    dom.progressBarFill.style.width = `${progressPercent}%`;
    dom.step2Text.textContent = customStep2Text || t("step2");
    if (dom.step3Text) {
      dom.step3Text.textContent = customStep3Text || t("step3");
    }

    dom.progressSteps.forEach((el) => {
      const stepNum = Number(el.getAttribute("data-step"));
      el.classList.toggle("is-done", stepNum < activeStep);
      el.classList.toggle("is-active", stepNum === activeStep);
    });
  }

  // =========================================================================
  // YouTube Video ID Parser
  // =========================================================================
  function extractVideoId(rawInput) {
    const value = String(rawInput || "").trim();
    if (!value) return null;

    const pattern =
      /^(?:https?:\/\/)?(?:(?:www|m|music)\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/i;

    const match = value.match(pattern);
    return match ? match[1] : null;
  }

  // =========================================================================
  // YouTube Data API v3 Client
  // =========================================================================
  async function fetchYouTubeVideoMetadata(videoId, apiKey) {
    try {
      const params = new URLSearchParams({
        part: "snippet",
        id: videoId,
        key: apiKey,
      });
      const endpoint = `https://www.googleapis.com/youtube/v3/videos?${params.toString()}`;
      const response = await fetch(endpoint, { method: "GET" });
      if (!response.ok) {
        return { title: "", channelTitle: "" };
      }
      const data = await response.json();
      const snippet = data?.items?.[0]?.snippet;
      return {
        title: typeof snippet?.title === "string" ? snippet.title.trim() : "",
        channelTitle:
          typeof snippet?.channelTitle === "string" ? snippet.channelTitle.trim() : "",
      };
    } catch {
      return { title: "", channelTitle: "" };
    }
  }

  async function fetchYouTubeComments(videoId, apiKey, targetDepth, onPageProgress) {
    const maxPages = targetDepth >= 300 ? 3 : 1;
    let nextPageToken = "";
    let totalFetched = 0;
    const cleanedComments = [];
    const seenTexts = new Set();

    for (let page = 1; page <= maxPages; page += 1) {
      if (typeof onPageProgress === "function") {
        onPageProgress(page, maxPages);
      }

      const params = new URLSearchParams({
        part: "snippet",
        videoId,
        maxResults: "100",
        order: "relevance",
        textFormat: "plainText",
        key: apiKey,
      });

      if (nextPageToken) {
        params.set("pageToken", nextPageToken);
      }

      const endpoint = `https://www.googleapis.com/youtube/v3/commentThreads?${params.toString()}`;

      let response;
      try {
        response = await fetch(endpoint, { method: "GET" });
      } catch {
        throw new Error(t("errNetwork"));
      }

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(mapYouTubeError(response.status, data));
      }

      const items = Array.isArray(data?.items) ? data.items : [];
      totalFetched += items.length;

      for (const item of items) {
        const topComment = item?.snippet?.topLevelComment;
        const snippet = topComment?.snippet;
        if (!snippet || typeof snippet.textDisplay !== "string") continue;

        const normalizedText = snippet.textDisplay.replace(/\s+/g, " ").trim();
        if (normalizedText.length < 10) continue;

        const dedupeKey = normalizedText.toLowerCase();
        if (seenTexts.has(dedupeKey)) continue;
        seenTexts.add(dedupeKey);

        const commentId =
          typeof topComment?.id === "string" && topComment.id.trim()
            ? topComment.id.trim()
            : typeof item?.id === "string" && item.id.trim()
              ? item.id.trim()
              : "";
        const commentUrl = commentId
          ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&lc=${encodeURIComponent(commentId)}`
          : "";

        const parentId =
          typeof snippet.parentId === "string" && snippet.parentId.trim()
            ? snippet.parentId.trim()
            : "";

        cleanedComments.push({
          id: commentId,
          url: commentUrl,
          text: normalizedText,
          likes: Number.isFinite(Number(snippet.likeCount)) ? Number(snippet.likeCount) : 0,
          ...(parentId ? { parentId } : {}),
        });
      }

      nextPageToken = typeof data?.nextPageToken === "string" ? data.nextPageToken : "";
      if (!nextPageToken || cleanedComments.length >= targetDepth) {
        break;
      }
    }

    const limitedComments = cleanedComments.slice(0, targetDepth);
    if (limitedComments.length === 0) {
      throw new Error(t("errYtNoComments"));
    }

    return {
      comments: limitedComments,
      fetchedCount: totalFetched,
      filteredCount: Math.max(0, totalFetched - limitedComments.length),
    };
  }

  function mapYouTubeError(status, payload) {
    const reason = payload?.error?.errors?.[0]?.reason || "";
    const detailsReason = payload?.error?.details?.[0]?.reason || "";
    const message = payload?.error?.message || `HTTP ${status}`;

    if (reason === "commentsDisabled") {
      return t("errYtCommentsDisabled");
    }
    if (reason === "videoNotFound" || status === 404) {
      return t("errYtVideoNotFound");
    }
    if (
      reason === "quotaExceeded" ||
      reason === "dailyLimitExceeded" ||
      reason === "rateLimitExceeded"
    ) {
      return t("errYtQuota");
    }
    if (
      reason === "keyInvalid" ||
      detailsReason === "API_KEY_INVALID" ||
      reason === "accessNotConfigured" ||
      status === 400 ||
      status === 403
    ) {
      if (/disabled/i.test(message) && /comment/i.test(message)) {
        return t("errYtCommentsDisabled");
      }
      if (/quota/i.test(message)) {
        return t("errYtQuota");
      }
      return t("errYtInvalidKey");
    }
    return t("errYtGeneric", message);
  }

  // =========================================================================
  // Google Gemini API Client
  // =========================================================================
  const GEMINI_FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-3.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.8-flash",
  ];

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function isOverloadGeminiError(status, payload) {
    const apiStatus = payload?.error?.status || "";
    const message = payload?.error?.message || "";
    return (
      status === 503 ||
      apiStatus === "UNAVAILABLE" ||
      /high demand|overloaded/i.test(message)
    );
  }

  function isRetryableGeminiError(status, payload) {
    return status === 429 || isOverloadGeminiError(status, payload);
  }

  function isUnavailableModelError(status, payload) {
    const apiStatus = payload?.error?.status || "";
    const message = payload?.error?.message || "";
    return (
      status === 404 ||
      apiStatus === "NOT_FOUND" ||
      /not supported for generateContent/i.test(message)
    );
  }

  async function fetchWithRetryAndFallback(apiKey, requestBody, onStatusUpdate) {
    const maxAttemptsPerModel = 2; // 1 initial attempt + 1 retry
    const retryDelayMs = 1500;
    let lastOverloadError = null;
    let lastRealError = null;
    let lastAnyError = { status: 503, payload: null };

    for (let modelIndex = 0; modelIndex < GEMINI_FALLBACK_MODELS.length; modelIndex += 1) {
      const model = GEMINI_FALLBACK_MODELS[modelIndex];
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      if (modelIndex > 0 && typeof onStatusUpdate === "function") {
        onStatusUpdate({
          type: "fallback",
          model,
          modelIndex,
          totalModels: GEMINI_FALLBACK_MODELS.length,
        });
      }

      for (let attempt = 1; attempt <= maxAttemptsPerModel; attempt += 1) {
        let response;
        try {
          response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(requestBody),
          });
        } catch {
          throw new Error(t("errNetwork"));
        }

        let payload = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (response.ok) {
          return { payload, model };
        }

        const errRecord = { status: response.status, payload };
        lastAnyError = errRecord;

        // 404 / model not found or does not support generateContent -> immediately try next model
        if (isUnavailableModelError(response.status, payload)) {
          break;
        }

        lastRealError = errRecord;
        if (isOverloadGeminiError(response.status, payload)) {
          lastOverloadError = errRecord;
        }

        // 503 (high demand) / 429 -> 1 retry after 1500 ms, then immediately switch to next model
        if (isRetryableGeminiError(response.status, payload)) {
          if (attempt < maxAttemptsPerModel) {
            if (typeof onStatusUpdate === "function") {
              onStatusUpdate({
                type: "retry",
                model,
                attempt: attempt + 1,
                maxAttempts: maxAttemptsPerModel,
                delayMs: retryDelayMs,
              });
            }
            await sleep(retryDelayMs);
            continue;
          }
          break;
        }

        // Non-retryable error (e.g., invalid API key, permission denied) -> fail immediately
        throw new Error(mapGeminiError(response.status, payload));
      }
    }

    const finalError = lastOverloadError || lastRealError || lastAnyError;
    throw new Error(mapGeminiError(finalError.status, finalError.payload));
  }

  async function analyzeCommentsWithGemini(comments, apiKey, lang, onStatusUpdate) {
    const totalCount = comments.length;
    const isRu = lang === "ru";

    const commentsPayload = comments.map((c, idx) => {
      const clipped = c.text.length > 700 ? `${c.text.slice(0, 700)}…` : c.text;
      const entry = {
        id: c.id || `c_${idx + 1}`,
        text: clipped,
        likes: c.likes,
      };
      if (c.parentId) entry.parentId = c.parentId;
      return entry;
    });

    const systemPrompt = isRu
      ? [
          "РОЛЬ",
          "Ты — редактор YouTube-продакшена. Ты не пишешь отчёты и не делаешь абстрактных выводов. Ты вытаскиваешь только сильное сырьё для сценариев: боль, вопрос, крючок, факт с высокими лайками. Пишешь сухо, живо и по делу — как человек, который говорит вслух.",
          "",
          "ВХОД",
          `Массив из ${totalCount} комментариев: id, text, likes, parentId (если есть). Ничего вне этого массива не существует.`,
          "Весь текст ответа — на русском языке (дословные цитаты можно оставлять на языке автора).",
          "",
          "ЖЁСТКИЕ ЗАПРЕТЫ (нарушение = брак)",
          "1. ЗАПРЕЩЕНЫ статистические и канцелярские штампы: «Зафиксировано в X из Y», «1 из 288», «X из N комментариев», «Доля от общей массы», «давайте разберёмся», «зрители отмечают», «комментаторы отмечают», «аудитория интересуется», «аудитория сталкивается», «пользователи выражают», «высокий отклик», «сильнее всего цепляет точное узнавание», «важно отметить», «стоит подчеркнуть», «в современном мире», «в данном видео», «играет важную роль», «глубокий», «уникальный», «комплексный», «трансформационный», «трансформация», «дно», «ресурсное», «феномен», «послание», «прилив энергии», «этап переходных процессов», «синдром самозванца», «чувство изоляции», «терапевтический эффект», «глубинный разбор», «массово», «это не просто X, это Y», «не секрет, что», «в конечном счёте».",
          "2. ЗАПРЕЩЕНО додумывать образы, диагнозы и трактовки, которых нет в исходной цитате: никакого «доверилась душе», «это не кризис», «завершение цикла», «личное послание», если этих смыслов буквально нет в тексте комментария.",
          "3. Строго сверяй каждый инсайт, боль и идею с текстом комментария по comment_id / evidence_comment_id: не подменяй смысл цитаты.",
          "4. Запрещено писать «зрители», «аудитория», «пользователи» как подлежащее и использовать оценочные прилагательные без фактов («мощный», «сильный», «трогательный», «вдохновляющий»).",
          "5. Оригинальные опечатки автора оставляй ТОЛЬКО внутри дословных цитат (quote, question). В заголовках, описаниях, крючках и пересказе пиши грамотно и чисто.",
          "",
          "ПОРОГ СИГНАЛА (НЕ РАЗДУВАЙ ШУМ)",
          "- НЕ выдавай единичные комментарии с 0–2 лайками за «главные боли» или «готовые идеи для съёмки».",
          "- Опирайся на реальный резонанс (высокие лайки: 30+ / 50+ / 100+, либо верхний эшелон лайков в выборке) или на реальные повторы одной и той же темы в нескольких независимых комментариях.",
          "- Если сильных болей, вопросов или идей мало — верни меньше пунктов (1–2) или пустой массив []. Никогда не добивай список слабым шумом ради количества.",
          "",
          "ПРАВИЛО КРЮЧКА (content_ideas[].hook)",
          "- Максимум 12–14 слов. Одна живая фраза для старта ролика, без канцелярита, без запятых и тире.",
          "- Крючок НЕ дублирует дословно цитату (цитата идёт отдельно в quote) и НЕ добавляет выдуманных смыслов, которых нет в quote.",
          "- Чередуй подачу крючка (вопрос, смелое утверждение, недосказанность, микроистория), но НЕ выводи служебные метки углов вроде «[Shorts · Смелое]» или «[Видео · Любопытство]».",
          "",
          "СТРУКТУРА JSON",
          "1. pains (0–5 пунктов): только реальные боли/возражения с высокими лайками или повторами; title — короткая суть грамотным языком; description — 1 сухая строка по факту (без «X из Y» и без воды); examples — 1–3 дословные цитаты { quote, likes, comment_id }.",
          "2. questions (0–5 пунктов): дословные вопросы без переписывания (question), короткий факт в context (при необходимости — иначе пустая строка), точные likes и comment_id.",
          "3. content_ideas (0–5 пунктов): только на сильном сигнале; title (готовый заголовок с цифрой, конфликтом или цитатой), format (строго «Видео» или «Shorts»), hook (короткая живая фраза по правилу выше), quote (дословная цитата-основа), comment_id (точный id комментария).",
          "4. top_insights (0–3 пункта): сухая привязка к факту без абстрактных выводов — суть/цитата комментария (insight), краткая опора на текст без штампов (evidence), точное число likes и точный comment_id (или evidence_comment_id), отсортировано по убыванию likes.",
        ].join("\n")
      : [
          "ROLE",
          "You are a YouTube production editor. Do not write essays or abstract summaries. Extract only high-signal script fuel: concrete pains, verbatim questions, sharp hooks, and top-liked facts. Speak plainly and concisely.",
          "",
          "INPUT",
          `Array of ${totalCount} comments: id, text, likes, parentId (if present). Nothing outside this array exists.`,
          "Write the output in English (verbatim quotes may stay in their original language).",
          "",
          "HARD PROHIBITIONS (violation = invalid output)",
          "1. FORBIDDEN statistical filler & clichés: 'Recorded in X out of Y', '1 out of 288', 'X out of N comments', 'Share of total comments', 'viewers note', 'commenters note', 'audience is interested', 'audience expresses', 'high engagement', 'recognition wins most', delve, dive in, it's not just X it's Y, game-changer, unlock, elevate, seamless, robust, leverage, in this video, important to note, worth highlighting, deep dive, unique, comprehensive, transformation, rock bottom, resourceful state, phenomenon, personal message, surge of energy, transitional phase, imposter syndrome, sense of isolation, therapeutic effect, massively, ultimately.",
          "2. NEVER invent metaphors, diagnoses, or interpretations absent from the source quote (e.g., no 'trusted her soul', 'it's not a crisis', 'end of a cycle', 'personal message' unless literally stated in the comment).",
          "3. Strictly verify every insight, pain, and idea against the actual text of comment_id / evidence_comment_id: never distort or substitute the quote's meaning.",
          "4. NEVER use 'viewers', 'the audience', or 'users' as the grammatical subject, and avoid unsupported hype adjectives ('powerful', 'strong', 'touching', 'inspiring').",
          "5. Keep original user typos ONLY inside verbatim quotes (quote, question). Write clean, grammatically correct prose in titles, summaries, hooks, and context.",
          "",
          "SIGNAL THRESHOLD (DO NOT INFLATE NOISE)",
          "- NEVER present single 0–2 like comments as 'main pains' or 'ready-to-film video ideas'.",
          "- Focus on real resonance (high likes: 30+ / 50+ / 100+, or the top-liked tier in the sample) or genuine repeated themes across multiple independent comments.",
          "- If strong pains, questions, or ideas are scarce, return fewer items (1–2) or an empty array []. Never pad lists with weak signals.",
          "",
          "HOOK RULE (content_ideas[].hook)",
          "- Max 12–14 words. One lively spoken opening line, zero fluff, no commas or dashes.",
          "- Must NOT duplicate the quote verbatim (the quote goes separately in quote) and must NOT invent meanings absent from the quote.",
          "- Vary hook delivery internally (question, bold claim, curiosity gap, micro-story), but NEVER print raw angle tags like '[Shorts · Bold]' or '[Video · Curiosity]'.",
          "",
          "JSON STRUCTURE",
          "1. pains (0–5 items): only high-signal pains/objections; title — crisp clean wording; description — 1 dry factual line (no 'X out of Y' filler); examples — 1–3 verbatim quotes { quote, likes, comment_id }.",
          "2. questions (0–5 items): verbatim questions (question), brief factual context (or empty string), exact likes and comment_id.",
          "3. content_ideas (0–5 items): only from strong signals; title (ready title with number, conflict, or quote), format (strictly 'Video' or 'Shorts'), hook (per hook rule above), quote (verbatim comment quote), comment_id (exact comment id).",
          "4. top_insights (0–3 items): dry factual anchor with zero abstract conclusions — concrete quote/fact (insight), concise text anchor (evidence), exact likes and comment_id, sorted by likes descending.",
        ].join("\n");

    const maxLikesInSample = comments.reduce((max, c) => Math.max(max, c.likes || 0), 0);
    const highLikesCount = comments.filter((c) => (c.likes || 0) >= 10).length;

    const userPrompt = isRu
      ? `Входной массив комментариев (всего ${totalCount}, максимум лайков: ${maxLikesInSample}, комментариев с 10+ лайками: ${highLikesCount}). Не пиши фразы «X из ${totalCount}» и не бери шум с 0–2 лайками, если есть сильные комментарии:\n${JSON.stringify(commentsPayload)}`
      : `Input comments array (total ${totalCount}, max likes: ${maxLikesInSample}, comments with 10+ likes: ${highLikesCount}). Do not write "X out of ${totalCount}" filler and skip 0–2 like noise when stronger comments exist:\n${JSON.stringify(commentsPayload)}`;

    const requestBody = {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            pains: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  title: { type: "STRING" },
                  description: { type: "STRING" },
                  examples: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        quote: { type: "STRING" },
                        likes: { type: "INTEGER" },
                        comment_id: { type: "STRING" },
                      },
                      required: ["quote", "likes", "comment_id"],
                    },
                  },
                },
                required: ["title", "description", "examples"],
              },
            },
            questions: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  question: { type: "STRING" },
                  context: { type: "STRING" },
                  likes: { type: "INTEGER" },
                  comment_id: { type: "STRING" },
                },
                required: ["question", "context", "likes", "comment_id"],
              },
            },
            content_ideas: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  title: { type: "STRING" },
                  format: {
                    type: "STRING",
                    enum: isRu ? ["Видео", "Shorts"] : ["Video", "Shorts"],
                  },
                  hook: { type: "STRING" },
                  quote: { type: "STRING" },
                  comment_id: { type: "STRING" },
                },
                required: ["title", "format", "hook", "quote", "comment_id"],
              },
            },
            top_insights: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  insight: { type: "STRING" },
                  evidence: { type: "STRING" },
                  likes: { type: "INTEGER" },
                  comment_id: { type: "STRING" },
                },
                required: ["insight", "evidence", "likes", "comment_id"],
              },
            },
          },
          required: ["pains", "questions", "content_ideas", "top_insights"],
        },
      },
    };

    const { payload } = await fetchWithRetryAndFallback(apiKey, requestBody, onStatusUpdate);

    const rawText = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => (typeof part.text === "string" ? part.text : ""))
      .join("")
      .trim();

    if (!rawText) {
      throw new Error(t("errGeminiBlocked"));
    }

    const parsed = parseGeminiJson(rawText);
    return normalizeAnalysis(parsed, comments);
  }

  function mapGeminiError(status, payload) {
    const apiStatus = payload?.error?.status || "";
    const message = payload?.error?.message || `HTTP ${status}`;

    if (
      status === 503 ||
      apiStatus === "UNAVAILABLE" ||
      /high demand|overloaded/i.test(message)
    ) {
      return t("errGeminiOverloaded");
    }
    if (status === 429 || apiStatus === "RESOURCE_EXHAUSTED") {
      return t("errGeminiQuota");
    }
    if (
      status === 400 &&
      (/API key/i.test(message) || payload?.error?.details?.[0]?.reason === "API_KEY_INVALID")
    ) {
      return t("errGeminiInvalidKey");
    }
    if (status === 401) {
      return t("errGeminiInvalidKey");
    }
    if (status === 403 || apiStatus === "PERMISSION_DENIED") {
      return t("errGeminiForbidden");
    }
    return t("errGeminiGeneric", message);
  }

  function parseGeminiJson(rawText) {
    let cleaned = rawText.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    }

    try {
      return JSON.parse(cleaned);
    } catch {
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
          return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
        } catch {
          throw new Error(t("errGeminiParse"));
        }
      }
      throw new Error(t("errGeminiParse"));
    }
  }

  function normalizeAnalysis(raw, sourceComments = []) {
    const safeStr = (val) => (typeof val === "string" ? val.trim() : "");
    const safeNum = (val) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
    };

    // Strip any leaked raw angle tags or statistical filler sentences from non-quote fields
    const stripSlopArtifacts = (text) => {
      let cleaned = safeStr(text);
      if (!cleaned) return "";
      cleaned = cleaned
        .replace(
          /\s*\[(?:Shorts|Видео|Video)\s*[·•|/:-]\s*(?:Смелое|Вопрос|Любопытство|История|Bold|Question|Curiosity|Story)\]\s*/gi,
          " "
        )
        .replace(/Зафиксировано\s+в\s+\d+\s+из\s+\d+[^.!?]*[.!?]?/gi, "")
        .replace(/Доля\s+от\s+общей\s+массы[^.!?]*[.!?]?/gi, "")
        .replace(/Recorded\s+in\s+\d+\s+out\s+of\s+\d+[^.!?]*[.!?]?/gi, "")
        .replace(/Share\s+of\s+total\s+comments[^.!?]*[.!?]?/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      return cleaned;
    };

    const cleanFormat = (val) => {
      const rawFmt = safeStr(val);
      if (!rawFmt) return "";
      if (/short/i.test(rawFmt)) return "Shorts";
      if (/видео/i.test(rawFmt)) return "Видео";
      if (/video/i.test(rawFmt)) return "Video";
      return rawFmt.replace(/\s*[·•|/].*$/, "").trim();
    };

    const normalizeForMatch = (text) =>
      safeStr(text)
        .replace(/^[«"']+|[»"']+$/g, "")
        .replace(/…|\.{3}$/g, "")
        .replace(/\s+/g, " ")
        .toLowerCase();

    const textMatchesComment = (commentObj, needle) => {
      if (!commentObj || !needle || needle.length < 10) return false;
      const hay = commentObj.text.toLowerCase();
      return hay.includes(needle.slice(0, 36)) || hay.includes(needle.slice(0, 20));
    };

    const resolveCommentMeta = (commentRef, textHint) => {
      const needle = normalizeForMatch(textHint);
      let byRef = null;

      if (commentRef !== undefined && commentRef !== null && commentRef !== "") {
        const refStr = String(commentRef).trim();
        byRef = sourceComments.find((c) => c.id && c.id === refStr) || null;

        if (!byRef) {
          const syntheticMatch = refStr.match(/^(?:c_|#)?(\d+)$/i);
          if (syntheticMatch) {
            const idx = Number(syntheticMatch[1]);
            if (Number.isInteger(idx) && idx >= 1 && idx <= sourceComments.length) {
              byRef = sourceComments[idx - 1];
            }
          }
        }
      }

      // Cross-verify ID match against quote text so comment_id and quote never drift apart
      if (byRef && (!needle || needle.length < 10 || textMatchesComment(byRef, needle))) {
        return byRef;
      }

      if (needle.length >= 10) {
        const probeLong = needle.slice(0, 36);
        const exactMatch = sourceComments.find((c) => c.text.toLowerCase().includes(probeLong));
        if (exactMatch) return exactMatch;

        const probeShort = needle.slice(0, 20);
        const fallbackMatch = sourceComments.find((c) => c.text.toLowerCase().includes(probeShort));
        if (fallbackMatch) return fallbackMatch;
      }

      return byRef;
    };

    const maxSampleLikes = sourceComments.reduce((max, c) => Math.max(max, c.likes || 0), 0);
    const enforceSignalThreshold = maxSampleLikes >= 15;

    const pains = Array.isArray(raw?.pains)
      ? raw.pains
          .map((item) => {
            const examples = Array.isArray(item?.examples)
              ? item.examples
                  .map((ex) => {
                    if (typeof ex === "string") {
                      const quote = safeStr(ex);
                      if (!quote) return null;
                      const matched = resolveCommentMeta(null, quote);
                      return {
                        quote,
                        likes: matched ? matched.likes : null,
                        commentUrl: matched ? matched.url : "",
                      };
                    }
                    const quote = safeStr(ex?.quote || ex?.text);
                    if (!quote) return null;
                    const ref =
                      ex?.comment_id ??
                      ex?.evidence_comment_id ??
                      ex?.commentId ??
                      ex?.id ??
                      ex?.commentIndex;
                    const matched = resolveCommentMeta(ref, quote);
                    const hasModelLikes = ex?.likes !== undefined && ex?.likes !== null;
                    return {
                      quote,
                      likes: matched
                        ? matched.likes
                        : hasModelLikes
                          ? safeNum(ex.likes)
                          : null,
                      commentUrl: matched ? matched.url : safeStr(ex?.commentUrl),
                    };
                  })
                  .filter(Boolean)
              : item?.quote
                ? (() => {
                    const quote = safeStr(item.quote);
                    const ref =
                      item?.comment_id ??
                      item?.evidence_comment_id ??
                      item?.commentId ??
                      item?.commentIndex;
                    const matched = resolveCommentMeta(ref, quote);
                    const hasModelLikes = item?.likes !== undefined && item?.likes !== null;
                    return [
                      {
                        quote,
                        likes: matched
                          ? matched.likes
                          : hasModelLikes
                            ? safeNum(item.likes)
                            : null,
                        commentUrl: matched ? matched.url : safeStr(item?.commentUrl),
                      },
                    ];
                  })()
                : [];

            return {
              title: stripSlopArtifacts(item?.title || item?.summary),
              description: stripSlopArtifacts(item?.description),
              examples,
            };
          })
          .filter((item) => {
            if (!item.title && !item.description) return false;
            if (!enforceSignalThreshold || item.examples.length === 0) return true;
            // Drop isolated 0-2 like single-comment noise when stronger comments exist
            const maxPainLikes = item.examples.reduce(
              (max, ex) => Math.max(max, ex.likes ?? 0),
              0
            );
            return maxPainLikes >= 3 || item.examples.length >= 2;
          })
      : [];

    const questions = Array.isArray(raw?.questions)
      ? raw.questions
          .map((item) => {
            const question = safeStr(item?.question);
            if (!question) return null;
            const ref =
              item?.comment_id ??
              item?.evidence_comment_id ??
              item?.commentId ??
              item?.id ??
              item?.commentIndex;
            const matched = resolveCommentMeta(ref, question);
            const hasModelLikes = item?.likes !== undefined && item?.likes !== null;
            return {
              question,
              context: stripSlopArtifacts(item?.context),
              likes: matched
                ? matched.likes
                : hasModelLikes
                  ? safeNum(item.likes)
                  : null,
              commentUrl: matched ? matched.url : safeStr(item?.commentUrl),
            };
          })
          .filter(Boolean)
      : [];

    const rawIdeas = Array.isArray(raw?.content_ideas)
      ? raw.content_ideas
      : Array.isArray(raw?.ideas)
        ? raw.ideas
        : [];

    const ideas = rawIdeas
      .map((item) => {
        const title = stripSlopArtifacts(item?.title);
        if (!title) return null;
        const quote = safeStr(item?.quote || item?.quoteBasis);
        const ref =
          item?.comment_id ??
          item?.evidence_comment_id ??
          item?.commentId ??
          item?.id ??
          item?.commentIndex;
        const matched = resolveCommentMeta(ref, quote);
        let hook = stripSlopArtifacts(item?.hook);
        if (hook && quote && normalizeForMatch(hook) === normalizeForMatch(quote)) {
          hook = "";
        }
        return {
          title,
          format: cleanFormat(item?.format),
          hook,
          quoteBasis: quote,
          likes: matched ? matched.likes : null,
          commentUrl: matched ? matched.url : safeStr(item?.commentUrl),
          concept: stripSlopArtifacts(item?.concept),
        };
      })
      .filter((item) => {
        if (!item) return false;
        if (!enforceSignalThreshold || item.likes === null) return true;
        // Drop single 0-2 like noise ideas when video has high-resonance comments
        return item.likes >= 3;
      });

    const rawInsights = Array.isArray(raw?.top_insights)
      ? raw.top_insights
      : Array.isArray(raw?.topInsights)
        ? raw.topInsights
        : Array.isArray(raw?.insights)
          ? raw.insights
          : [];

    const insights = rawInsights
      .map((item) => {
        const insight = stripSlopArtifacts(item?.insight);
        if (!insight) return null;
        const ref =
          item?.comment_id ??
          item?.evidence_comment_id ??
          item?.commentId ??
          item?.id ??
          item?.commentIndex;
        const matched = resolveCommentMeta(ref, item?.quote || insight);
        return {
          insight,
          evidence: stripSlopArtifacts(item?.evidence),
          likes: matched ? matched.likes : safeNum(item?.likes),
          commentUrl: matched ? matched.url : safeStr(item?.commentUrl),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 3);

    return { pains, questions, ideas, insights };
  }

  // =========================================================================
  // Instant Demo Report (no API keys required)
  // =========================================================================
  function buildDemoReport(lang) {
    const isRu = lang === "ru";
    const generatedAt = new Date().toISOString();

    if (isRu) {
      return {
        isDemo: true,
        videoId: "demo-sample",
        videoUrl: "",
        videoTitle: "Как снимать видео дома без дорогого света — честный разбор сетапа за $150",
        channelTitle: "Studio Craft · Демо-канал",
        analyzedCount: 248,
        fetchedCount: 300,
        filteredCount: 52,
        lang: "ru",
        generatedAt,
        analysis: {
          pains: [
            {
              title: "Эхо в маленькой комнате портит впечатление от новой картинки",
              description:
                "После повторения схемы света голос всё равно звучит «как из бочки» из-за голых стен — акустику в ролике обошли стороной.",
              examples: [
                {
                  quote: "Картинка стала в 3 раза лучше, но эхо в хрущёвке всё портит — что вешать на стены без ремонта?",
                  likes: 184,
                  commentUrl: "",
                },
                {
                  quote: "Про петличку сказал, а про шумодав и реверберацию забыл, у меня на записи гудит системник.",
                  likes: 97,
                  commentUrl: "",
                },
              ],
            },
            {
              title: "Нет списка доступных аналогов света под локальные магазины",
              description:
                "Часть показанных ламп снята с продажи или подорожала вдвое, а критерии замены в видео не названы.",
              examples: [
                {
                  quote: "Этой панели нигде нет в наличии, напиши хоть 2–3 живых аналога до 5000 ₽.",
                  likes: 132,
                  commentUrl: "",
                },
                {
                  quote: "У меня лампа на 45W мерцает в 50fps, какую брать, чтобы не было полос на кадре?",
                  likes: 76,
                  commentUrl: "",
                },
              ],
            },
            {
              title: "Слишком быстрый проход по меню камеры на 08:40",
              description:
                "Выдержка 1/50, Кельвины и отключение авто-ISO пролистаны за 10 секунд без пояснения цифр.",
              examples: [
                {
                  quote: "На 08:40 за 10 секунд пролистал меню Sony, я три раза ставил на паузу и так и не понял, где отключить авто-ISO.",
                  likes: 118,
                  commentUrl: "",
                },
              ],
            },
          ],
          questions: [
            {
              question: "Какой софтбокс влезет в комнату шириной 2 метра, чтобы не упираться в стол?",
              context: "Запрос от авторов со столом у стены, которым не подходит глубокий октобокс.",
              likes: 154,
              commentUrl: "",
            },
            {
              question: "Можно ли добиться такой же картинки на iPhone/Android без беззеркалки?",
              context: "Нужны конкретные настройки Blackmagic Camera App под тот же бюджетный свет.",
              likes: 129,
              commentUrl: "",
            },
            {
              question: "Какие бесплатные плагины в DaVinci Resolve убирают шум и выравнивают тон кожи?",
              context: "Ищут встроенные инструменты цветокоррекции и чистки звука без покупки платных LUT-паков.",
              likes: 88,
              commentUrl: "",
            },
          ],
          ideas: [
            {
              title: "Студийный звук в комнате с голыми стенами: 3 трюка за 0 ₽",
              format: "Видео",
              angle: "question",
              hook: "Как убрать эхо в пустой комнате без поролона на стенах?",
              quoteBasis:
                "Картинка стала в 3 раза лучше, но эхо в хрущёвке всё портит — что вешать на стены без ремонта?",
              likes: 184,
              commentUrl: "",
            },
            {
              title: "Почему дешёвая лампа полосит на видео — фикс за 15 секунд",
              format: "Shorts",
              angle: "bold",
              hook: "Твоя лампа не сломана и тебе не нужна новая.",
              quoteBasis:
                "У меня лампа на 45W мерцает в 50fps, какую брать, чтобы не было полос на кадре?",
              likes: 76,
              commentUrl: "",
            },
            {
              title: "Sony FX30 против старого iPhone под одним светом за $150: угадай где что",
              format: "Видео",
              angle: "curiosity",
              hook: "Что останется от разницы камер под одним светом за $150?",
              quoteBasis:
                "Можно ли добиться такой же картинки на iPhone/Android без беззеркалки?",
              likes: 129,
              commentUrl: "",
            },
            {
              title: "Почему 10 секунд про меню Sony заставили ставить ролик на паузу",
              format: "Shorts",
              angle: "story",
              hook: "Он трижды ставил ролик на паузу и не нашёл авто ISO.",
              quoteBasis:
                "На 08:40 за 10 секунд пролистал меню Sony, я три раза ставил на паузу и так и не понял, где отключить авто-ISO.",
              likes: 118,
              commentUrl: "",
            },
          ],
          insights: [
            {
              insight: "«Реальная комната 10 м² со сдвинутым столом, а не студия за $20k» — главный запрос на доверие",
              evidence: "Топовый комментарий под видео, повторился в нескольких ветках обсуждения.",
              likes: 642,
            },
            {
              insight: "«Плохую картинку простят, а эхо выключают на 15-й секунде»",
              evidence: "Звук и акустика комнаты собрали больше запросов, чем апгрейд камеры.",
              likes: 418,
            },
            {
              insight: "Просьба вынести Кельвины, ISO и выдержку списком в описание",
              evidence: "Повторяется в комментариях к фрагменту 08:40, чтобы не перематывать ролик перед съёмкой.",
              likes: 289,
            },
          ],
        },
      };
    }

    return {
      isDemo: true,
      videoId: "demo-sample",
      videoUrl: "",
      videoTitle: "How to Film Clean YouTube Videos in a Tiny Bedroom — Honest $150 Setup",
      channelTitle: "Studio Craft · Sample Channel",
      analyzedCount: 248,
      fetchedCount: 300,
      filteredCount: 52,
      lang: "en",
      generatedAt,
      analysis: {
        pains: [
          {
            title: "Small-room echo ruins the upgraded lighting look",
            description:
              "Replicating the $150 light setup improves image quality, yet bare bedroom walls still leave harsh reverb untouched.",
            examples: [
              {
                quote: "My footage looks 3x better now, but my apartment still sounds like a bathroom—what actually works without gluing foam everywhere?",
                likes: 184,
                commentUrl: "",
              },
              {
                quote: "You covered the lav mic, but skipped fan noise and reverb cleanup completely.",
                likes: 97,
                commentUrl: "",
              },
            ],
          },
          {
            title: "Out-of-stock budget lights with no regional alternatives",
            description:
              "Several featured panels are sold out or doubled in price, and the video gave no specs to pick flicker-free substitutes.",
            examples: [
              {
                quote: "That key light is sold out everywhere—please list 2–3 flicker-free alternatives under $70.",
                likes: 132,
                commentUrl: "",
              },
              {
                quote: "My cheap 45W LED flickers at 60fps, what spec should I check before buying?",
                likes: 76,
                commentUrl: "",
              },
            ],
          },
          {
            title: "Camera menu walkthrough at 08:40 moved too fast",
            description:
              "Shutter speed 1/50, Kelvin white balance, and auto-ISO lock flashed past in 10 seconds without explaining the numbers.",
            examples: [
              {
                quote: "At 08:40 you flew through the Sony menus in 10 seconds—I paused four times and still missed how you locked white balance.",
                likes: 118,
                commentUrl: "",
              },
            ],
          },
        ],
        questions: [
          {
            question: "Which compact softbox fits in a 6-foot-wide bedroom behind a desk?",
            context: "Wall-facing desk setups lack clearance for deep octaboxes.",
            likes: 154,
            commentUrl: "",
          },
          {
            question: "Can I get this exact look on an iPhone or Android using the same $150 lights?",
            context: "Phone creators want exact Blackmagic Camera App settings paired with this lighting.",
            likes: 129,
            commentUrl: "",
          },
          {
            question: "Which free DaVinci Resolve tools fix skin tones and background hum without paid LUTs?",
            context: "Beginners want a clean built-in workflow without paid color packs.",
            likes: 88,
            commentUrl: "",
          },
        ],
        ideas: [
          {
            title: "Studio-Quality Voice in an Echoey Bedroom: 3 Zero-Budget Fixes",
            format: "Video",
            angle: "question",
            hook: "How do you kill bedroom echo with zero foam?",
            quoteBasis:
              "My footage looks 3x better now, but my apartment still sounds like a bathroom—what actually works without gluing foam everywhere?",
            likes: 184,
            commentUrl: "",
          },
          {
            title: "Why Your Cheap LED Light Flickers on Camera (15-Second Fix)",
            format: "Shorts",
            angle: "bold",
            hook: "Your cheap light is fine and you can fix flicker now.",
            quoteBasis:
              "My cheap 45W LED flickers at 60fps, what spec should I check before buying?",
            likes: 76,
            commentUrl: "",
          },
          {
            title: "$2,000 Camera vs. 3-Year-Old iPhone Under the Exact Same $150 Light",
            format: "Video",
            angle: "curiosity",
            hook: "What happens when a phone shares one $150 light?",
            quoteBasis:
              "Can I get this exact look on an iPhone or Android using the same $150 lights?",
            likes: 129,
            commentUrl: "",
          },
          {
            title: "The 10-Second Sony Menu Clip That Made People Pause Four Times",
            format: "Shorts",
            angle: "story",
            hook: "He paused four times and still missed white balance lock.",
            quoteBasis:
              "At 08:40 you flew through the Sony menus in 10 seconds—I paused four times and still missed how you locked white balance.",
            likes: 118,
            commentUrl: "",
          },
        ],
        insights: [
          {
            insight: "\"Actual 10x10 bedroom with the bed pushed aside instead of a $20k studio\"",
            evidence: "Top-liked comment under the video, echoed across multiple reply threads.",
            likes: 642,
          },
          {
            insight: "\"Average video gets forgiven, room echo makes people click off in 15 seconds\"",
            evidence: "Audio and echo fixes drew more requests than camera upgrades.",
            likes: 418,
          },
          {
            insight: "Request for Kelvin, ISO, and shutter numbers written down in the description",
            evidence: "Repeated around the 08:40 timestamp to avoid scrubbing the timeline before every shoot.",
            likes: 289,
          },
        ],
      },
    };
  }

  // =========================================================================
  // Results Renderer (Safe DOM APIs only — zero innerHTML on API content)
  // =========================================================================
  const DEFAULT_OPEN_SECTIONS = new Set(["insights", "ideas"]);

  function setReportSectionExpanded(toggleBtn, expanded) {
    toggleBtn.setAttribute("aria-expanded", String(expanded));
    const listId = toggleBtn.getAttribute("aria-controls");
    const listEl = listId ? document.getElementById(listId) : null;
    if (listEl) {
      listEl.hidden = !expanded;
    }
  }

  function resetReportSectionsToDefault() {
    dom.sectionToggles.forEach((btn) => {
      const section = btn.getAttribute("data-section");
      setReportSectionExpanded(btn, DEFAULT_OPEN_SECTIONS.has(section));
    });
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined && textContent !== null) {
      el.textContent = String(textContent);
    }
    return el;
  }

  function renderEmpty(container) {
    container.innerHTML = "";
    container.append(createEl("p", "empty-state", t("emptyCategory")));
  }

  function renderResults(report, { resetSections = false } = {}) {
    // Clear all result containers before rendering to prevent any duplicate output
    dom.painsList.innerHTML = "";
    dom.questionsList.innerHTML = "";
    dom.ideasList.innerHTML = "";
    dom.insightsList.innerHTML = "";
    dom.statSubMeta.innerHTML = "";

    if (resetSections) {
      resetReportSectionsToDefault();
    }

    dom.resultsSection.hidden = false;
    dom.statAnalyzedCount.textContent = String(report.analyzedCount);

    // Update section item counts
    if (dom.painsCount) dom.painsCount.textContent = String(report.analysis.pains.length);
    if (dom.questionsCount) dom.questionsCount.textContent = String(report.analysis.questions.length);
    if (dom.ideasCount) dom.ideasCount.textContent = String(report.analysis.ideas.length);
    if (dom.insightsCount) dom.insightsCount.textContent = String(report.analysis.insights.length);

    // Video title & channel metadata
    const hasMeta = Boolean(report.videoTitle || report.channelTitle || report.isDemo);
    dom.reportVideoMeta.hidden = !hasMeta;
    dom.reportDemoBadge.hidden = !report.isDemo;
    dom.reportChannelTitle.textContent = report.channelTitle || "";
    dom.reportChannelTitle.hidden = !report.channelTitle;
    dom.reportVideoTitle.textContent = report.videoTitle || "";
    dom.reportVideoTitle.hidden = !report.videoTitle;

    // Sub-metadata + video link
    const countsSpan = createEl(
      "span",
      null,
      t("statSubTemplate", report.fetchedCount, report.filteredCount)
    );
    dom.statSubMeta.append(countsSpan);

    if (report.videoUrl) {
      const videoLink = createEl("a", null, t("openVideoLink"));
      videoLink.href = report.videoUrl;
      videoLink.target = "_blank";
      videoLink.rel = "noopener noreferrer";
      dom.statSubMeta.append(videoLink);
    }

    // 1. Pains
    if (report.analysis.pains.length === 0) {
      renderEmpty(dom.painsList);
    } else {
      const nodes = report.analysis.pains.map((item) => {
        const block = createEl("div", "item-block");
        if (item.title) block.append(createEl("h3", "item-title", item.title));
        if (item.description) block.append(createEl("p", "item-desc", item.description));

        if (item.examples.length > 0) {
          const list = createEl("ul", "examples-list");
          item.examples.forEach((ex) => {
            const quoteText = typeof ex === "string" ? ex : ex.quote;
            const likesVal = typeof ex === "string" ? null : ex.likes;
            const commentUrl = typeof ex === "string" ? "" : ex.commentUrl;
            if (!quoteText) return;

            const li = createEl("li", "example-item");
            li.append(createEl("blockquote", "example-quote", `«${quoteText}»`));

            if (likesVal !== null || commentUrl) {
              const meta = createEl("div", "example-meta");
              if (likesVal !== null) {
                meta.append(createEl("span", "tag tag--likes", t("likesLabel", likesVal)));
              }
              if (commentUrl) {
                const link = createEl("a", "comment-link", t("openCommentLink"));
                link.href = commentUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                meta.append(link);
              }
              li.append(meta);
            }
            list.append(li);
          });
          block.append(list);
        }
        return block;
      });
      dom.painsList.append(...nodes);
    }

    // 2. Questions
    if (report.analysis.questions.length === 0) {
      renderEmpty(dom.questionsList);
    } else {
      const nodes = report.analysis.questions.map((item) => {
        const block = createEl("div", "item-block");
        block.append(createEl("h3", "item-title", `«${item.question}»`));
        if (item.context) block.append(createEl("p", "item-desc", item.context));

        if (item.likes !== null || item.commentUrl) {
          const metaRow = createEl("div", "comment-meta-row");
          if (item.likes !== null && item.likes !== undefined) {
            metaRow.append(createEl("span", "tag tag--likes", t("likesLabel", item.likes)));
          }
          if (item.commentUrl) {
            const link = createEl("a", "comment-link", t("openCommentLink"));
            link.href = item.commentUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            metaRow.append(link);
          }
          block.append(metaRow);
        }
        return block;
      });
      dom.questionsList.append(...nodes);
    }

    // 3. Ideas
    if (report.analysis.ideas.length === 0) {
      renderEmpty(dom.ideasList);
    } else {
      const nodes = report.analysis.ideas.map((item) => {
        const block = createEl("div", "item-block");
        const top = createEl("div", "item-top");
        top.append(createEl("h3", "item-title", item.title));

        if (item.format) {
          const isShorts = /short/i.test(item.format);
          top.append(
            createEl("span", `tag ${isShorts ? "tag--shorts" : "tag--video"}`, item.format)
          );
        }

        block.append(top);

        if (item.hook) {
          const hookBox = createEl("p", "idea-hook");
          hookBox.append(createEl("span", "idea-hook-label", t("hookLabel")));
          hookBox.append(document.createTextNode(item.hook));
          block.append(hookBox);
        }

        if (item.quoteBasis) {
          const basisBox = createEl("p", "idea-basis");
          basisBox.append(createEl("span", "idea-basis-label", t("quoteBasisLabel")));
          basisBox.append(document.createTextNode(`«${item.quoteBasis}»`));
          block.append(basisBox);

          if (item.likes !== null && item.likes !== undefined || item.commentUrl) {
            const metaRow = createEl("div", "comment-meta-row");
            if (item.likes !== null && item.likes !== undefined) {
              metaRow.append(createEl("span", "tag tag--likes", t("likesLabel", item.likes)));
            }
            if (item.commentUrl) {
              const link = createEl("a", "comment-link", t("openCommentLink"));
              link.href = item.commentUrl;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              metaRow.append(link);
            }
            block.append(metaRow);
          }
        }

        if (item.concept) block.append(createEl("p", "item-desc", item.concept));
        return block;
      });
      dom.ideasList.append(...nodes);
    }

    // 4. Top-3 Insights
    if (report.analysis.insights.length === 0) {
      renderEmpty(dom.insightsList);
    } else {
      const nodes = report.analysis.insights.map((item, idx) => {
        const block = createEl("div", "item-block");
        const top = createEl("div", "item-top");
        top.append(createEl("h3", "item-title", `${idx + 1}. ${item.insight}`));
        top.append(createEl("span", "tag tag--likes", t("likesLabel", item.likes)));
        block.append(top);
        if (item.evidence) block.append(createEl("p", "item-desc", item.evidence));
        if (item.commentUrl) {
          const metaRow = createEl("div", "comment-meta-row");
          const link = createEl("a", "comment-link", t("openCommentLink"));
          link.href = item.commentUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          metaRow.append(link);
          block.append(metaRow);
        }
        return block;
      });
      dom.insightsList.append(...nodes);
    }
  }

  // =========================================================================
  // Markdown Builder & Export
  // =========================================================================
  function buildMarkdownReport(report) {
    const { analysis } = report;
    const dateStr = report.generatedAt.slice(0, 10);
    const lines = [`# ${t("mdTitle")}`, ""];

    if (report.videoTitle) {
      lines.push(`- **${t("mdVideoTitle")}:** ${report.videoTitle}`);
    }
    if (report.channelTitle) {
      lines.push(`- **${t("mdChannel")}:** ${report.channelTitle}`);
    }
    if (report.videoUrl) {
      lines.push(`- **${t("mdVideo")}:** ${report.videoUrl}`);
    }
    lines.push(
      `- **${t("mdDate")}:** ${dateStr}`,
      `- **${t("mdCount")}:** ${report.analyzedCount}`,
      "",
      `## 🔥 ${t("catPains")}`,
      ""
    );

    if (analysis.pains.length === 0) {
      lines.push(`_${t("emptyCategory")}_`, "");
    } else {
      analysis.pains.forEach((item, i) => {
        lines.push(`### ${i + 1}. ${item.title || "—"}`);
        if (item.description) lines.push(item.description);
        if (item.examples.length > 0) {
          lines.push("", `**${t("mdExamples")}:**`);
          item.examples.forEach((ex) => {
            const quoteText = typeof ex === "string" ? ex : ex.quote;
            const likesVal = typeof ex === "string" ? null : ex.likes;
            const commentUrl = typeof ex === "string" ? "" : ex.commentUrl;
            const metaParts = [];
            if (likesVal !== null && likesVal !== undefined) {
              metaParts.push(formatLikesCount(likesVal, state.lang));
            }
            if (commentUrl) {
              metaParts.push(`[${t("openCommentLink")}](${commentUrl})`);
            }
            const suffix = metaParts.length > 0 ? ` _(${metaParts.join(" · ")})_` : "";
            lines.push(`> ${quoteText}${suffix}`);
          });
        }
        lines.push("");
      });
    }

    lines.push(`## ❓ ${t("catQuestions")}`, "");
    if (analysis.questions.length === 0) {
      lines.push(`_${t("emptyCategory")}_`, "");
    } else {
      analysis.questions.forEach((item, i) => {
        const metaParts = [];
        if (item.likes !== null && item.likes !== undefined) {
          metaParts.push(formatLikesCount(item.likes, state.lang));
        }
        if (item.commentUrl) {
          metaParts.push(`[${t("openCommentLink")}](${item.commentUrl})`);
        }
        const metaSuffix = metaParts.length > 0 ? ` (${metaParts.join(" · ")})` : "";
        lines.push(`${i + 1}. **«${item.question}»**${metaSuffix}`);
        if (item.context) lines.push(`   ${item.context}`);
      });
      lines.push("");
    }

    lines.push(`## 💡 ${t("catIdeas")}`, "");
    if (analysis.ideas.length === 0) {
      lines.push(`_${t("emptyCategory")}_`, "");
    } else {
      analysis.ideas.forEach((item, i) => {
        const formatPart = item.format ? ` \`[${item.format}]\`` : "";
        lines.push(`${i + 1}. **${item.title}**${formatPart}`);
        if (item.hook) lines.push(`   - **${t("mdHook")}:** ${item.hook}`);
        if (item.quoteBasis) {
          const metaParts = [];
          if (item.likes !== null && item.likes !== undefined) {
            metaParts.push(formatLikesCount(item.likes, state.lang));
          }
          if (item.commentUrl) {
            metaParts.push(`[${t("openCommentLink")}](${item.commentUrl})`);
          }
          const suffix = metaParts.length > 0 ? ` (${metaParts.join(" · ")})` : "";
          lines.push(`   - **${t("mdQuoteBasis")}:** «${item.quoteBasis}»${suffix}`);
        }
        if (item.concept) lines.push(`   - ${item.concept}`);
      });
      lines.push("");
    }

    lines.push(`## 🏆 ${t("catInsights")}`, "");
    if (analysis.insights.length === 0) {
      lines.push(`_${t("emptyCategory")}_`, "");
    } else {
      analysis.insights.forEach((item, i) => {
        const linkPart = item.commentUrl ? ` · [${t("openCommentLink")}](${item.commentUrl})` : "";
        lines.push(
          `${i + 1}. **${item.insight}** (${formatLikesCount(item.likes, state.lang)}${linkPart})`
        );
        if (item.evidence) lines.push(`   ${item.evidence}`);
      });
      lines.push("");
    }

    lines.push("---", `*${t("mdSignature")}*`);

    return lines.join("\n").trim() + "\n";
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below for file:// or restricted permissions
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    } finally {
      document.body.removeChild(textarea);
    }
    return copied;
  }

  function downloadMarkdownFile(markdown, videoId) {
    const datePart = new Date().toISOString().slice(0, 10);
    const safeId = (videoId || "report").replace(/[^A-Za-z0-9_-]/g, "");
    const filename = `true-cut-${safeId}-${datePart}.md`;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // Main Analysis Flow
  // =========================================================================
  async function handleAnalyzeSubmit(event) {
    event.preventDefault();
    if (state.isLoading) return;

    clearError();

    const ytKey = dom.ytApiKey.value.trim();
    const geminiKey = dom.geminiApiKey.value.trim();

    if (!ytKey || !geminiKey) {
      setApiPanelOpen(true);
      if (!ytKey && !geminiKey) {
        dom.ytApiKey.classList.add("is-invalid");
        dom.geminiApiKey.classList.add("is-invalid");
        showError(t("errMissingBothKeys"));
        dom.ytApiKey.focus();
      } else if (!ytKey) {
        dom.ytApiKey.classList.add("is-invalid");
        showError(t("errMissingYtKey"));
        dom.ytApiKey.focus();
      } else {
        dom.geminiApiKey.classList.add("is-invalid");
        showError(t("errMissingGeminiKey"));
        dom.geminiApiKey.focus();
      }
      return;
    }

    setLoading(true);
    setProgressStep(1, 18);

    try {
      // Step 1: Extract Video ID
      const videoId = extractVideoId(dom.videoUrl.value);
      if (!videoId) {
        dom.videoUrl.classList.add("is-invalid");
        dom.videoUrl.focus();
        throw new Error(t("errInvalidUrl"));
      }

      // Step 2: Fetch YouTube Comments + lightweight video metadata in parallel
      const depth = Number(dom.depthSelect.value) === 300 ? 300 : 100;
      const [ytResult, videoMeta] = await Promise.all([
        fetchYouTubeComments(videoId, ytKey, depth, (page, max) => {
          const pct = 28 + Math.round((page / max) * 30);
          const stepLabel = max > 1 ? t("step2Page", page, max) : t("step2");
          setProgressStep(2, pct, stepLabel);
        }),
        fetchYouTubeVideoMetadata(videoId, ytKey),
      ]);

      // Step 3: Analyze with Gemini
      setProgressStep(3, 74);
      const analysis = await analyzeCommentsWithGemini(
        ytResult.comments,
        geminiKey,
        state.lang,
        (status) => {
          if (status.type === "retry") {
            setProgressStep(
              3,
              78,
              null,
              t("step3Retry", status.model, status.attempt, status.maxAttempts)
            );
          } else if (status.type === "fallback") {
            const pct = Math.min(
              94,
              76 + Math.round((status.modelIndex / status.totalModels) * 18)
            );
            setProgressStep(3, pct, null, t("step3Fallback", status.model));
          }
        }
      );

      setProgressStep(4, 100);

      const report = {
        isDemo: false,
        videoId,
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
        videoTitle: videoMeta.title,
        channelTitle: videoMeta.channelTitle,
        analyzedCount: ytResult.comments.length,
        fetchedCount: ytResult.fetchedCount,
        filteredCount: ytResult.filteredCount,
        lang: state.lang,
        generatedAt: new Date().toISOString(),
        analysis,
      };

      state.lastReport = report;
      renderResults(report, { resetSections: true });

      dom.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showError(msg);
    } finally {
      setLoading(false);
    }
  }

  // =========================================================================
  // Event Listeners & Initialization
  // =========================================================================
  function bindEvents() {
    // Language Switcher
    dom.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang !== "ru" && nextLang !== "en") return;
        if (state.lang === nextLang) return;
        state.lang = nextLang;
        storageSet(STORAGE_KEYS.lang, nextLang);
        applyTranslations();
      });
    });

    // Collapsible API Settings
    dom.apiToggleBtn.addEventListener("click", () => {
      const isExpanded = dom.apiToggleBtn.getAttribute("aria-expanded") === "true";
      setApiPanelOpen(!isExpanded);
    });

    // Auto-save API keys on input
    dom.ytApiKey.addEventListener("input", () => {
      dom.ytApiKey.classList.remove("is-invalid");
      storageSet(STORAGE_KEYS.ytApiKey, dom.ytApiKey.value.trim());
      updateApiStatusBadge();
      flashSaveHint();
    });

    dom.geminiApiKey.addEventListener("input", () => {
      dom.geminiApiKey.classList.remove("is-invalid");
      storageSet(STORAGE_KEYS.geminiApiKey, dom.geminiApiKey.value.trim());
      updateApiStatusBadge();
      flashSaveHint();
    });

    // Show/Hide Password Toggles
    dom.visibilityToggles.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const input = targetId ? document.getElementById(targetId) : null;
        if (!input) return;

        const revealing = input.type === "password";
        input.type = revealing ? "text" : "password";

        const eyeOpen = btn.querySelector(".eye-open");
        const eyeClosed = btn.querySelector(".eye-closed");
        if (eyeOpen) eyeOpen.hidden = revealing;
        if (eyeClosed) eyeClosed.hidden = !revealing;

        btn.setAttribute("aria-label", revealing ? t("hideKeyAria") : t("showKeyAria"));
      });
    });

    // Clear Keys (removes ONLY ytcm_* keys)
    dom.clearKeysBtn.addEventListener("click", () => {
      clearOnlyYtcmStorage();
      dom.ytApiKey.value = "";
      dom.geminiApiKey.value = "";
      dom.ytApiKey.classList.remove("is-invalid");
      dom.geminiApiKey.classList.remove("is-invalid");
      updateApiStatusBadge();
      showToast(t("toastKeysCleared"));
    });

    // Depth Selector persistence
    dom.depthSelect.addEventListener("change", () => {
      const val = Number(dom.depthSelect.value) === 300 ? 300 : 100;
      state.depth = val;
      storageSet(STORAGE_KEYS.depth, String(val));
    });

    // Clear invalid state when typing URL
    dom.videoUrl.addEventListener("input", () => {
      dom.videoUrl.classList.remove("is-invalid");
    });

    // Analyze Submit
    dom.analyzeForm.addEventListener("submit", handleAnalyzeSubmit);

    // Instant Demo Report (no API keys required)
    if (dom.demoReportBtn) {
      dom.demoReportBtn.addEventListener("click", () => {
        if (state.isLoading) return;
        clearError();
        const demoReport = buildDemoReport(state.lang);
        state.lastReport = demoReport;
        renderResults(demoReport, { resetSections: true });
        showToast(t("toastDemoLoaded"));
        dom.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Collapsible Report Section Toggles
    dom.sectionToggles.forEach((btn) => {
      btn.addEventListener("click", () => {
        const isExpanded = btn.getAttribute("aria-expanded") === "true";
        setReportSectionExpanded(btn, !isExpanded);
      });
    });

    // Export: Copy Markdown
    dom.copyMdBtn.addEventListener("click", async () => {
      if (!state.lastReport) return;
      const md = buildMarkdownReport(state.lastReport);
      const ok = await copyTextToClipboard(md);

      if (!ok) {
        showToast(t("toastCopyError"));
        return;
      }

      dom.copyMdBtnText.textContent = t("copiedBtn");
      showToast(t("toastCopied"));

      if (state.copyResetTimer) {
        window.clearTimeout(state.copyResetTimer);
      }
      state.copyResetTimer = window.setTimeout(() => {
        dom.copyMdBtnText.textContent = t("copyMdBtn");
      }, 2000);
    });

    // Export: Download .md
    dom.downloadMdBtn.addEventListener("click", () => {
      if (!state.lastReport) return;
      const md = buildMarkdownReport(state.lastReport);
      downloadMarkdownFile(md, state.lastReport.videoId);
      showToast(t("toastDownloaded"));
    });
  }

  function init() {
    // Load persisted preferences (strictly ytcm_* keys)
    const savedLang = storageGet(STORAGE_KEYS.lang);
    state.lang = savedLang === "en" ? "en" : "ru";

    const savedDepth = storageGet(STORAGE_KEYS.depth);
    state.depth = savedDepth === "300" ? 300 : 100;
    dom.depthSelect.value = String(state.depth);

    const savedYtKey = storageGet(STORAGE_KEYS.ytApiKey) || "";
    const savedGeminiKey = storageGet(STORAGE_KEYS.geminiApiKey) || "";
    dom.ytApiKey.value = savedYtKey;
    dom.geminiApiKey.value = savedGeminiKey;

    const savedPanel = storageGet(STORAGE_KEYS.apiPanelOpen);
    const hasBothKeys = savedYtKey.trim().length > 0 && savedGeminiKey.trim().length > 0;
    if (savedPanel === "0" && hasBothKeys) {
      setApiPanelOpen(false, false);
    } else if (savedPanel === "1") {
      setApiPanelOpen(true, false);
    } else {
      // Auto-collapse when both keys are already stored; open when missing
      setApiPanelOpen(!hasBothKeys, false);
    }

    applyTranslations();
    bindEvents();
  }

  init();
})();
