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

  // =========================================================================
  // Internationalization (RU / EN)
  // =========================================================================
  const I18N = {
    ru: {
      appSubtitle: "Анализ комментариев YouTube и поиск инсайтов аудитории",
      apiSettingsTitle: "Настройки API",
      apiStatusReady: "Ключи готовы",
      apiStatusMissing: "Ключи не заданы",
      apiStatusPartial: "Нужен ещё 1 ключ",
      apiPrivacyNote:
        "Ключи хранятся только локально в вашем браузере (localStorage) и отправляются напрямую в официальные API Google.",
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
      catPains: "Главные боли, проблемы и возражения зрителей",
      catQuestions: "Прямые вопросы аудитории",
      catIdeas: "Готовые идеи для следующих видео и Shorts",
      catInsights: "Топ-3 самых важных инсайта с наибольшим откликом",
      likesLabel: (n) => `👍 ${n}`,
      emptyCategory: "В выбранных комментариях не найдено явных пунктов для этой категории.",
      footerNote: "YT Comment Miner · Работает полностью в браузере · Без бэкенда и трекинга",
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
      mdTitle: "Отчет анализа комментариев YouTube",
      mdVideo: "Видео",
      mdDate: "Дата",
      mdCount: "Проанализировано комментариев",
      mdExamples: "Примеры из комментариев",
      mdFormat: "Формат",
      mdLikes: "Лайков",
    },
    en: {
      appSubtitle: "YouTube comment analysis & audience insight discovery",
      apiSettingsTitle: "API Settings",
      apiStatusReady: "Keys ready",
      apiStatusMissing: "Keys missing",
      apiStatusPartial: "1 key missing",
      apiPrivacyNote:
        "Keys are stored strictly locally in your browser (localStorage) and sent directly to official Google APIs.",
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
      catPains: "Top Audience Pains, Problems & Objections",
      catQuestions: "Direct Audience Questions",
      catIdeas: "Ready-to-Make Video & Shorts Ideas",
      catInsights: "Top-3 High-Impact Insights (Most Liked)",
      likesLabel: (n) => `👍 ${n}`,
      emptyCategory: "No clear items found for this category in the analyzed comments.",
      footerNote: "YT Comment Miner · Runs 100% in your browser · No backend or tracking",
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
      mdTitle: "YouTube Comment Analysis Report",
      mdVideo: "Video",
      mdDate: "Date",
      mdCount: "Comments analyzed",
      mdExamples: "Comment examples",
      mdFormat: "Format",
      mdLikes: "Likes",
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
    btnSpinner: document.querySelector(".btn-spinner"),
    progressBox: document.getElementById("progressBox"),
    progressBarFill: document.getElementById("progressBarFill"),
    progressSteps: document.querySelectorAll(".progress-step"),
    step2Text: document.getElementById("step2Text"),
    step3Text: document.querySelector('.progress-step[data-step="3"] .step-text'),
    errorBox: document.getElementById("errorBox"),
    errorMessage: document.getElementById("errorMessage"),
    resultsSection: document.getElementById("resultsSection"),
    statAnalyzedCount: document.getElementById("statAnalyzedCount"),
    statSubMeta: document.getElementById("statSubMeta"),
    copyMdBtn: document.getElementById("copyMdBtn"),
    copyMdBtnText: document.getElementById("copyMdBtnText"),
    downloadMdBtn: document.getElementById("downloadMdBtn"),
    painsList: document.getElementById("painsList"),
    questionsList: document.getElementById("questionsList"),
    ideasList: document.getElementById("ideasList"),
    insightsList: document.getElementById("insightsList"),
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
      renderResults(state.lastReport);
    }
  }

  function setLoading(isLoading) {
    state.isLoading = isLoading;
    dom.analyzeBtn.disabled = isLoading;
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
        const snippet = item?.snippet?.topLevelComment?.snippet;
        if (!snippet || typeof snippet.textDisplay !== "string") continue;

        const normalizedText = snippet.textDisplay.replace(/\s+/g, " ").trim();
        if (normalizedText.length < 10) continue;

        const dedupeKey = normalizedText.toLowerCase();
        if (seenTexts.has(dedupeKey)) continue;
        seenTexts.add(dedupeKey);

        cleanedComments.push({
          text: normalizedText,
          likes: Number.isFinite(Number(snippet.likeCount)) ? Number(snippet.likeCount) : 0,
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

    const formattedComments = comments
      .map((c) => {
        const clipped = c.text.length > 700 ? `${c.text.slice(0, 700)}…` : c.text;
        return `[Лайков: ${c.likes}] ${clipped}`;
      })
      .join("\n");

    const isRu = lang === "ru";

    const systemPrompt = isRu
      ? [
          "Ты — опытный продуктовый аналитик, контент-стратег и исследователь YouTube-аудитории.",
          "Проанализируй предоставленные комментарии под видео и верни СТРОГО валидный JSON по заданной схеме.",
          "Весь текст ответа обязан быть на русском языке (кроме оригинальных цитат комментариев, если они на другом языке).",
          "Опирайся только на реальные комментарии из списка, не выдумывай факты и числа лайков.",
          "Категории:",
          "1. pains (3–6 пунктов): главные боли, проблемы, фрустрации и возражения зрителей; в examples приведи 1–3 коротких реальных цитаты из комментов.",
          "2. questions (3–6 пунктов): прямые вопросы аудитории, на которые автору стоит ответить; в context объясни суть запроса.",
          "3. ideas (4–6 пунктов): готовые идеи для следующих видео и Shorts с цепляющими заголовками; в format укажи «Видео» или «Shorts», в concept — краткий угол подачи.",
          "4. insights (ровно 3 пункта): Топ-3 самых важных инсайта с наибольшим откликом (лайками), отсортированных по значимости и числу лайков; укажи реальное число likes из комментариев и краткое обоснование в evidence.",
        ].join("\n")
      : [
          "You are an expert product researcher and YouTube content strategist.",
          "Analyze the provided YouTube comments and return STRICTLY valid JSON matching the requested schema.",
          "Write the entire analysis in English (short verbatim comment quotes may stay in their original language with brief English context if needed).",
          "Ground every point strictly in the provided comments; never fabricate quotes or like counts.",
          "Categories:",
          "1. pains (3–6 items): top audience pains, problems, frustrations, and objections; include 1–3 short verbatim comment quotes in examples.",
          "2. questions (3–6 items): direct audience questions worth answering; briefly explain why viewers ask in context.",
          "3. ideas (4–6 items): ready-to-make next video & Shorts ideas with catchy titles; set format to 'Video' or 'Shorts', and explain the angle in concept.",
          "4. insights (strictly 3 items): Top-3 most important insights backed by the highest like counts, sorted by impact/likes; provide the actual likes number from the comments and brief evidence.",
        ].join("\n");

    const userPrompt = isRu
      ? `Вот ${comments.length} комментариев под YouTube-видео (с количеством лайков). Проведи глубокий анализ аудитории:\n\n${formattedComments}`
      : `Here are ${comments.length} YouTube comments (with like counts). Perform a deep audience analysis:\n\n${formattedComments}`;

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
        temperature: 0.4,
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
                    items: { type: "STRING" },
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
                },
                required: ["question", "context"],
              },
            },
            ideas: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  title: { type: "STRING" },
                  format: { type: "STRING" },
                  concept: { type: "STRING" },
                },
                required: ["title", "format", "concept"],
              },
            },
            insights: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  insight: { type: "STRING" },
                  evidence: { type: "STRING" },
                  likes: { type: "INTEGER" },
                },
                required: ["insight", "evidence", "likes"],
              },
            },
          },
          required: ["pains", "questions", "ideas", "insights"],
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
    return normalizeAnalysis(parsed);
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

  function normalizeAnalysis(raw) {
    const safeStr = (val) => (typeof val === "string" ? val.trim() : "");
    const safeNum = (val) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
    };

    const pains = Array.isArray(raw?.pains)
      ? raw.pains
          .map((item) => ({
            title: safeStr(item?.title),
            description: safeStr(item?.description),
            examples: Array.isArray(item?.examples)
              ? item.examples.map(safeStr).filter(Boolean)
              : [],
          }))
          .filter((item) => item.title || item.description)
      : [];

    const questions = Array.isArray(raw?.questions)
      ? raw.questions
          .map((item) => ({
            question: safeStr(item?.question),
            context: safeStr(item?.context),
          }))
          .filter((item) => item.question)
      : [];

    const ideas = Array.isArray(raw?.ideas)
      ? raw.ideas
          .map((item) => ({
            title: safeStr(item?.title),
            format: safeStr(item?.format),
            concept: safeStr(item?.concept),
          }))
          .filter((item) => item.title)
      : [];

    const insights = Array.isArray(raw?.insights)
      ? raw.insights
          .slice(0, 3)
          .map((item) => ({
            insight: safeStr(item?.insight),
            evidence: safeStr(item?.evidence),
            likes: safeNum(item?.likes),
          }))
          .filter((item) => item.insight)
      : [];

    return { pains, questions, ideas, insights };
  }

  // =========================================================================
  // Results Renderer (Safe DOM APIs only — zero innerHTML on API content)
  // =========================================================================
  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined && textContent !== null) {
      el.textContent = String(textContent);
    }
    return el;
  }

  function renderEmpty(container) {
    container.replaceChildren(createEl("p", "empty-state", t("emptyCategory")));
  }

  function renderResults(report) {
    dom.resultsSection.hidden = false;
    dom.statAnalyzedCount.textContent = String(report.analyzedCount);

    // Sub-metadata + video link
    dom.statSubMeta.replaceChildren();
    const countsSpan = createEl(
      "span",
      null,
      t("statSubTemplate", report.fetchedCount, report.filteredCount)
    );
    const videoLink = createEl("a", null, t("openVideoLink"));
    videoLink.href = report.videoUrl;
    videoLink.target = "_blank";
    videoLink.rel = "noopener noreferrer";
    dom.statSubMeta.append(countsSpan, videoLink);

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
          item.examples.forEach((quote) => {
            const li = createEl("li");
            li.append(createEl("blockquote", "example-quote", `«${quote}»`));
            list.append(li);
          });
          block.append(list);
        }
        return block;
      });
      dom.painsList.replaceChildren(...nodes);
    }

    // 2. Questions
    if (report.analysis.questions.length === 0) {
      renderEmpty(dom.questionsList);
    } else {
      const nodes = report.analysis.questions.map((item) => {
        const block = createEl("div", "item-block");
        block.append(createEl("h3", "item-title", item.question));
        if (item.context) block.append(createEl("p", "item-desc", item.context));
        return block;
      });
      dom.questionsList.replaceChildren(...nodes);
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
          const tag = createEl(
            "span",
            `tag ${isShorts ? "tag--shorts" : "tag--video"}`,
            item.format
          );
          top.append(tag);
        }

        block.append(top);
        if (item.concept) block.append(createEl("p", "item-desc", item.concept));
        return block;
      });
      dom.ideasList.replaceChildren(...nodes);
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
        return block;
      });
      dom.insightsList.replaceChildren(...nodes);
    }
  }

  // =========================================================================
  // Markdown Builder & Export
  // =========================================================================
  function buildMarkdownReport(report) {
    const { analysis } = report;
    const dateStr = report.generatedAt.slice(0, 10);
    const lines = [
      `# ${t("mdTitle")}`,
      "",
      `- **${t("mdVideo")}:** ${report.videoUrl}`,
      `- **${t("mdDate")}:** ${dateStr}`,
      `- **${t("mdCount")}:** ${report.analyzedCount}`,
      "",
      `## 🔥 ${t("catPains")}`,
      "",
    ];

    if (analysis.pains.length === 0) {
      lines.push(`_${t("emptyCategory")}_`, "");
    } else {
      analysis.pains.forEach((item, i) => {
        lines.push(`### ${i + 1}. ${item.title || "—"}`);
        if (item.description) lines.push(item.description);
        if (item.examples.length > 0) {
          lines.push("", `**${t("mdExamples")}:**`);
          item.examples.forEach((quote) => {
            lines.push(`> ${quote}`);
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
        lines.push(`${i + 1}. **${item.question}**`);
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
        if (item.concept) lines.push(`   ${item.concept}`);
      });
      lines.push("");
    }

    lines.push(`## 🏆 ${t("catInsights")}`, "");
    if (analysis.insights.length === 0) {
      lines.push(`_${t("emptyCategory")}_`, "");
    } else {
      analysis.insights.forEach((item, i) => {
        lines.push(`${i + 1}. **${item.insight}** (${t("mdLikes")}: ${item.likes})`);
        if (item.evidence) lines.push(`   ${item.evidence}`);
      });
      lines.push("");
    }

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
    const filename = `yt-comment-miner-${videoId}-${datePart}.md`;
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

      // Step 2: Fetch YouTube Comments
      const depth = Number(dom.depthSelect.value) === 300 ? 300 : 100;
      const ytResult = await fetchYouTubeComments(videoId, ytKey, depth, (page, max) => {
        const pct = 28 + Math.round((page / max) * 30);
        const stepLabel = max > 1 ? t("step2Page", page, max) : t("step2");
        setProgressStep(2, pct, stepLabel);
      });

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
        videoId,
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
        analyzedCount: ytResult.comments.length,
        fetchedCount: ytResult.fetchedCount,
        filteredCount: ytResult.filteredCount,
        lang: state.lang,
        generatedAt: new Date().toISOString(),
        analysis,
      };

      state.lastReport = report;
      renderResults(report);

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
