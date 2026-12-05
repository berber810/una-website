(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const SCREENS = {
    home: { title: "HOME", image: "assets/screens/home-hq.jpg", closeable: false },
    intro: { title: "INTRODUCTION", image: "assets/screens/intro-clean.png", closeable: true },
    mv: { title: "\"NO LIMIT\" MV", image: "assets/screens/mv.jpg", closeable: true },
    news: { title: "NEWS PAGE", image: "assets/screens/news.jpg", closeable: true },
    community: { title: "COMMUNITY", image: "assets/screens/community.png", closeable: true },
    shop: { title: "SHOP PAGE", image: "assets/screens/shop.jpg", closeable: true },
    settings: { title: "SETTING", image: "assets/screens/settings.png", closeable: true },
    chat: { title: "CHAT ROOM", image: "assets/screens/chat.png", closeable: true },
    auth: { title: "SIGN IN", image: "assets/screens/signin.png", closeable: true },
    profile: { title: "PROFILE", image: "assets/screens/settings.png", closeable: true }
  };

  // The page artwork already contains the finished Figma tab chrome. These
  // routes only drive transparent interaction regions over that artwork, so
  // the visible labels and controls are never redrawn by the site.
  const DESIGN_TABS = {
    home: [],
    intro: ["mv", "intro"],
    mv: ["mv"],
    news: ["news"],
    community: ["community"],
    shop: ["shop"],
    settings: ["settings"],
    chat: ["chat"],
    auth: ["auth"],
    profile: ["settings"]
  };

  const STORAGE_KEY = "una-exact-design-state-v1";
  const NEWS_ITEMS = {
    concert: {
      title: "VIRTUAL CONCERT | COMING DECEMBER 25",
      date: "15/12/2026",
      image: "assets/una-concert.jpg",
      body: "Join Una in this immersive virtual concert. Featuring diverse performances across sweet, sharp and minimalist styles, with constantly changing stage visuals. A brand-new audio-visual experience premieres on December 25.",
      reservable: true
    },
    single: {
      title: "UNA'S LATEST SINGLE · COMING SOON",
      date: "14/12/2026",
      image: "assets/una-shop-collage.jpg",
      detailImage: "assets/una-shop-collage.jpg",
      body: "Una's latest single, No Limit, is on its way. Stay tuned for the release, visual campaign and first-listen details.",
      reservable: false
    },
    practice: {
      title: "THE DANCE PRACTICE OF \"U AND I\"",
      date: "13/12/2026",
      image: "assets/una-home-character.png",
      detailImage: "assets/news-history-practice.png",
      body: "Tired of stage performances? Come check out Una's practice version. It carries that same fresh, uplifting vibe.",
      reservable: false
    },
    christmas: {
      title: "CHRISTMAS IS COMING",
      date: "12/12/2026",
      image: "assets/una-intro-look.jpg",
      detailImage: "assets/news-history-christmas.png",
      body: "Christmas is almost here. What new content has Una prepared for us? A small winter surprise is waiting.",
      reservable: false
    }
  };
  const OUTFITS = [
    {
      name: "STREET / LOOK 01",
      shortName: "STREET",
      full: "assets/una/outfit-01.png"
    },
    {
      name: "CASUAL / LOOK 02",
      shortName: "CASUAL",
      full: "assets/una/outfit-02.png"
    },
    {
      name: "CYBER / LOOK 03",
      shortName: "CYBER",
      full: "assets/una/outfit-03.png"
    },
    {
      name: "CAT / LOOK 04",
      shortName: "CAT",
      full: "assets/una/outfit-04.png"
    }
  ];
  const DEFAULT_COMMENTS = {
    m3lody: [
      { author: "HIKARI", text: "The bass line is still stuck in my head." },
      { author: "LO-FI", text: "That stage lighting was unreal." }
    ],
    "una-fan01": [
      { author: "M3LODY", text: "This fan art captures UNA so well!" }
    ]
  };
  const CHARACTER_ACTIONS = [
    { name: "wave", frames: 34, file: "assets/una/una-wave-sheet.webp" },
    { name: "shy", frames: 40, file: "assets/una/una-shy-sheet.webp" }
  ];
  const CHARACTER_FPS = 12;
  const CHARACTER_COLUMNS = 6;
  const CHARACTER_CELL_WIDTH = 320;
  const CHARACTER_CELL_HEIGHT = 504;
  const DANMAKU_CUES = [
    { progress: .035, text: "NO LIMIT!!!" },
    { progress: .12, text: "UNA IS GLOWING" },
    { progress: .22, text: "THIS CHOREO!!!" },
    { progress: .33, text: "REPEAT 1000X" },
    { progress: .45, text: "THE VISUALS??" },
    { progress: .58, text: "that beat is unreal" },
    { progress: .71, text: "UNA WORLD FOREVER" },
    { progress: .84, text: "ONE MORE TIME!" }
  ];
  const DANMAKU_TONES = ["plain", "pink", "lime", "sky"];
  const defaultState = {
    openTabs: [],
    activeTab: "home",
    session: null,
    language: "en",
    volume: 58,
    theme: "sky",
    selectedShopCategory: "physical",
    selectedNewsItem: "concert",
    selectedOutfit: 1,
    reservationCount: 485760,
    reserved: false,
    likes: [],
    bookmarks: [],
    commentsByPost: DEFAULT_COMMENTS,
    purchases: [],
    posts: [],
    chatHistory: [],
    chatByAccount: {},
    memoryByAccount: {},
    selectedMedia: "UNA — “NO LIMIT”",
    selectedMediaTitle: "“NO LIMIT” MUSIC VIDEO",
    danmakuEnabled: true,
    danmakuMessages: [],
    communitySideTab: "friends",
    directChats: {},
    activePrivateChat: null,
    mobileMenuOpen: false,
    bgmEnabled: false,
    hasSeenCharacterGreeting: false,
    lastReturnRoute: "home"
  };

  function readState() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!stored || typeof stored !== "object") return { ...defaultState };
      const openTabs = Array.isArray(stored.openTabs)
        ? [...new Set(stored.openTabs.filter((route) => SCREENS[route]?.closeable))]
        : [];
      return {
        ...defaultState,
        ...stored,
        commentsByPost: {
          ...DEFAULT_COMMENTS,
          ...(stored.commentsByPost && typeof stored.commentsByPost === "object" ? stored.commentsByPost : {})
        },
        chatByAccount: stored.chatByAccount && typeof stored.chatByAccount === "object" ? stored.chatByAccount : {},
        memoryByAccount: stored.memoryByAccount && typeof stored.memoryByAccount === "object" ? stored.memoryByAccount : {},
        directChats: stored.directChats && typeof stored.directChats === "object" ? stored.directChats : {},
        danmakuMessages: Array.isArray(stored.danmakuMessages)
          ? stored.danmakuMessages
            .filter((message) => message && typeof message.text === "string")
            .slice(-80)
          : [],
        mobileMenuOpen: false,
        openTabs,
        activeTab: SCREENS[stored.activeTab] ? stored.activeTab : "home"
      };
    } catch {
      return { ...defaultState };
    }
  }

  const state = readState();
  let pendingAction = null;
  let dialogAction = null;
  let toastTimer = null;
  let codeTimer = null;
  let mobileToastTimer = null;
  let characterFrame = null;
  let characterPlaying = false;
  let ambientGestureUsed = false;
  let previousActiveBeforeAuth = state.activeTab;
  let codeVerified = false;
  let oneTimeCode = "";
  let authMode = "signin";
  let chatReplyTimer = null;
  let mvBgmWasEnabled = false;
  const characterImages = new Map();
  const mvPlayerRuntimes = new WeakMap();

  function saveState() {
    try {
      const persistable = { ...state, mobileMenuOpen: false };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // The interface remains usable when local storage is unavailable.
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function formatMediaTime(value) {
    const seconds = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function danmakuRuntime(video) {
    let runtime = mvPlayerRuntimes.get(video);
    if (!runtime) {
      runtime = {
        cueIndex: 0,
        lastTime: 0,
        shownMessages: new Set()
      };
      mvPlayerRuntimes.set(video, runtime);
    }
    return runtime;
  }

  function resetDanmakuRuntime(video) {
    const runtime = danmakuRuntime(video);
    runtime.cueIndex = 0;
    runtime.lastTime = 0;
    runtime.shownMessages.clear();
  }

  function syncDanmakuToggles() {
    $$(".mv-danmaku-toggle").forEach((button) => {
      button.setAttribute("aria-pressed", String(state.danmakuEnabled));
      button.setAttribute("aria-label", state.danmakuEnabled ? "Turn danmaku off" : "Turn danmaku on");
      button.textContent = state.danmakuEnabled ? "DANMAKU ON" : "DANMAKU OFF";
    });
    $$(".mv-danmaku-layer, .mobile-mv-danmaku").forEach((layer) => {
      if (!state.danmakuEnabled) layer.replaceChildren();
    });
  }

  function syncDanmakuVisibility(video, layer) {
    const visible = Boolean(state.danmakuEnabled && !video.paused && !video.ended);
    layer.classList.toggle("is-visible", visible);
    layer.setAttribute("aria-hidden", String(!visible));
  }

  function emitDanmaku(layer, text, { tone = "", duration = 8 } = {}) {
    if (!layer || !state.danmakuEnabled) return;
    const value = String(text).trim().slice(0, 60);
    if (!value) return;

    const lane = Number(layer.dataset.nextLane || 0) % 5;
    layer.dataset.nextLane = String(lane + 1);
    const item = document.createElement("span");
    item.className = "mv-danmaku-item";
    item.dataset.tone = tone || DANMAKU_TONES[lane % DANMAKU_TONES.length];
    item.textContent = value;
    item.style.setProperty("--mv-lane", `${5 + lane * 14}%`);
    item.style.setProperty("--mv-duration", `${duration + (lane % 3) * .65}s`);
    layer.append(item);

    while (layer.childElementCount > 24) layer.firstElementChild?.remove();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      item.classList.add("is-reduced");
      setTimeout(() => item.remove(), 2800);
    } else {
      item.addEventListener("animationend", () => item.remove(), { once: true });
    }
  }

  function updateDanmakuCues(video, layer) {
    if (!state.danmakuEnabled || video.paused || !Number.isFinite(video.duration) || !video.duration) return;
    const runtime = danmakuRuntime(video);
    const currentTime = video.currentTime;
    const cueTimes = DANMAKU_CUES.map((cue) => cue.progress * video.duration);

    if (currentTime + .25 < runtime.lastTime) {
      runtime.cueIndex = cueTimes.findIndex((cueTime) => cueTime >= currentTime);
      if (runtime.cueIndex < 0) runtime.cueIndex = cueTimes.length;
    } else if (currentTime > runtime.lastTime + 2.5) {
      while (runtime.cueIndex < cueTimes.length && cueTimes[runtime.cueIndex] < currentTime - .4) {
        runtime.cueIndex += 1;
      }
    }

    while (runtime.cueIndex < cueTimes.length && cueTimes[runtime.cueIndex] <= currentTime) {
      emitDanmaku(layer, DANMAKU_CUES[runtime.cueIndex].text);
      runtime.cueIndex += 1;
    }

    state.danmakuMessages.forEach((message) => {
      if (
        message.id
        && !runtime.shownMessages.has(message.id)
        && Number.isFinite(message.time)
        && message.time <= currentTime
        && currentTime - message.time < 3
      ) {
        runtime.shownMessages.add(message.id);
        emitDanmaku(layer, message.text, { duration: 9 });
      }
    });
    runtime.lastTime = currentTime;
  }

  function bindDanmakuControls(video, layer, toggle, form, input) {
    resetDanmakuRuntime(video);
    syncDanmakuToggles();
    syncDanmakuVisibility(video, layer);

    toggle.addEventListener("click", () => {
      state.danmakuEnabled = !state.danmakuEnabled;
      saveState();
      syncDanmakuToggles();
      syncDanmakuVisibility(video, layer);
      toast(state.danmakuEnabled ? "Danmaku is on." : "Danmaku is off.");
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        toast("Write a comment before sending.");
        input.focus();
        return;
      }
      const message = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: text.slice(0, 60),
        author: state.session?.username || "GUEST",
        time: Number.isFinite(video.currentTime) ? video.currentTime : 0,
        createdAt: new Date().toISOString()
      };
      state.danmakuMessages.push(message);
      state.danmakuMessages = state.danmakuMessages.slice(-80);
      state.danmakuEnabled = true;
      danmakuRuntime(video).shownMessages.add(message.id);
      saveState();
      syncDanmakuToggles();
      emitDanmaku(layer, message.text, { tone: "pink", duration: 9 });
      syncDanmakuVisibility(video, layer);
      input.value = "";
    });

    ["play", "pause", "ended"].forEach((eventName) => {
      video.addEventListener(eventName, () => syncDanmakuVisibility(video, layer));
    });
    video.addEventListener("timeupdate", () => updateDanmakuCues(video, layer));
    video.addEventListener("seeked", () => {
      resetDanmakuRuntime(video);
      danmakuRuntime(video).lastTime = video.currentTime;
      danmakuRuntime(video).cueIndex = DANMAKU_CUES.findIndex(
        (cue) => cue.progress * video.duration >= video.currentTime
      );
      if (danmakuRuntime(video).cueIndex < 0) danmakuRuntime(video).cueIndex = DANMAKU_CUES.length;
    });
  }

  function bindMediaProgress(video, progress, timeLabel) {
    const update = (overrideTime = null) => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const current = Number.isFinite(overrideTime) ? overrideTime : video.currentTime;
      progress.max = duration || 0;
      if (progress.dataset.scrubbing !== "true") progress.value = Math.min(current || 0, duration || 0);
      const ratio = duration ? Math.min(1, Math.max(0, current / duration)) : 0;
      progress.style.setProperty("--mv-progress", `${ratio * 100}%`);
      timeLabel.textContent = `${formatMediaTime(current)} / ${formatMediaTime(duration)}`;
    };

    const seek = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      if (!duration) return;
      const nextTime = Math.min(duration, Math.max(0, Number(progress.value)));
      video.currentTime = nextTime;
      update(nextTime);
    };

    progress.addEventListener("pointerdown", () => {
      progress.dataset.scrubbing = "true";
    });
    progress.addEventListener("input", () => {
      progress.dataset.scrubbing = "true";
      seek();
    });
    ["change", "pointerup", "pointercancel", "blur"].forEach((eventName) => {
      progress.addEventListener(eventName, () => {
        progress.dataset.scrubbing = "false";
        update();
      });
    });
    ["loadedmetadata", "durationchange", "timeupdate", "seeked", "emptied"].forEach((eventName) => {
      video.addEventListener(eventName, () => update());
    });
    update();
  }

  function isMobileLayout() {
    return window.matchMedia("(max-width: 800px), (max-aspect-ratio: 1/1)").matches;
  }

  function accountKey() {
    return state.session?.username?.toLowerCase() || "guest";
  }

  function getChatHistory() {
    const key = accountKey();
    if (!Array.isArray(state.chatByAccount[key])) {
      state.chatByAccount[key] = state.chatHistory.length ? [...state.chatHistory] : [];
      state.chatHistory = [];
      saveState();
    }
    return state.chatByAccount[key];
  }

  function getMemory() {
    const key = accountKey();
    if (!state.memoryByAccount[key] || typeof state.memoryByAccount[key] !== "object") {
      state.memoryByAccount[key] = {
        nickname: state.session?.username || "GUEST",
        likedSongs: [],
        favColors: [],
        favFoods: [],
        hobbies: [],
        comfortTopics: [],
        boundaries: [],
        recentTopics: [],
        lastInteractionAt: null
      };
    }
    return state.memoryByAccount[key];
  }

  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove("show"), 3000);
    let mobileElement = $("#mobileToast");
    if (!mobileElement) {
      mobileElement = document.createElement("div");
      mobileElement.className = "mobile-toast";
      mobileElement.id = "mobileToast";
      mobileElement.setAttribute("role", "status");
      mobileElement.setAttribute("aria-live", "polite");
      $("#mobileApp")?.append(mobileElement);
    }
    mobileElement.textContent = message;
    mobileElement.classList.add("show");
    clearTimeout(mobileToastTimer);
    mobileToastTimer = setTimeout(() => mobileElement.classList.remove("show"), 3000);
  }

  function showDialog({ kicker = "UNA WORLD", title, body, confirm = "CONFIRM", action = null }) {
    $("#dialogKicker").textContent = kicker;
    $("#dialogTitle").textContent = title;
    $("#dialogBody").textContent = body || "";
    $("#dialogConfirm").textContent = confirm;
    dialogAction = action;
    const dialog = $("#designDialog");
    if (!dialog.open) dialog.showModal();
    $("#dialogConfirm").focus();
  }

  function closeDialog() {
    const dialog = $("#designDialog");
    if (dialog.open) dialog.close();
  }

  function isLoggedIn() {
    return Boolean(state.session?.username);
  }

  function updateScreenshot(route) {
    const screen = SCREENS[route] || SCREENS.home;
    const image = $("#flatArt");
    image.src = screen.image;
    image.alt = `UNA ${screen.title.toLowerCase()} page`;
    $$(".page-layer").forEach((layer) => {
      layer.classList.toggle("active", layer.dataset.layer === route);
    });
    $$(".nav-hotspot").forEach((button) => {
      const target = button.dataset.open || "";
      button.classList.toggle("is-active", target === route);
    });
    $("#heartButton").classList.toggle("is-active", route === "settings" && isLoggedIn());
    document.title = `UNA WORLD — ${screen.title.replaceAll('"', "")}`;
    document.body.dataset.route = route;
  }

  function renderTabs() {
    const strip = $("#tabStrip");
    strip.replaceChildren();
    const routes = DESIGN_TABS[state.activeTab] || [];
    routes.forEach((route, index) => {
      const screen = SCREENS[route];
      if (!screen?.closeable) return;
      const shell = document.createElement("div");
      shell.className = `page-tab${route === state.activeTab ? " is-active" : ""}`;
      if (routes.length > 1) {
        shell.classList.add(index === 0 ? "page-tab-first" : "page-tab-second");
      }
      shell.dataset.route = route;
      shell.setAttribute("role", "tab");
      shell.setAttribute("aria-selected", String(route === state.activeTab));

      const select = document.createElement("button");
      select.type = "button";
      select.className = "tab-select";
      select.setAttribute("aria-label", `Open ${screen.title}`);
      select.setAttribute("aria-selected", String(route === state.activeTab));
      select.addEventListener("click", () => activateScreen(route));

      const close = document.createElement("button");
      close.type = "button";
      close.className = "tab-close";
      close.setAttribute("aria-label", `Close ${screen.title}`);
      close.disabled = route !== state.activeTab;
      close.setAttribute("aria-hidden", String(route !== state.activeTab));
      close.addEventListener("click", (event) => {
        event.stopPropagation();
        closeTab(route);
      });

      shell.append(select, close);
      strip.append(shell);
    });
  }

  function activateScreen(route, { addTab = true, updateHistory = true } = {}) {
    if (!SCREENS[route]) route = "home";
    const previousRoute = state.activeTab;
    if (route !== "home" && addTab && !state.openTabs.includes(route)) {
      state.openTabs.push(route);
    }
    state.activeTab = route;
    if (route !== "home") state.lastReturnRoute = route;
    updateScreenshot(route);
    renderTabs();
    updateAuthView();
    saveState();
    if (updateHistory && location.hash !== `#${route}`) {
      history.pushState({ route }, "", `#${route}`);
    }
    const audio = $("#bgmAudio");
    if (route === "mv" && previousRoute !== "mv") {
      mvBgmWasEnabled = state.bgmEnabled && !audio.paused;
      audio.pause();
      $("#musicIndicator").hidden = true;
    }
    if (previousRoute === "mv" && route !== "mv") {
      resetMvCover();
      if (state.bgmEnabled && (mvBgmWasEnabled || !audio.paused)) {
        audio.volume = state.volume / 100;
        audio.play().catch(() => {});
      }
      mvBgmWasEnabled = false;
      $("#musicIndicator").hidden = !state.bgmEnabled;
    }
    renderMobilePage();
  }

  function closeTab(route) {
    const routes = DESIGN_TABS[state.activeTab] || [];
    if (route === "home" || route !== state.activeTab || !routes.includes(route)) return;

    const fallback = routes.find((candidate) => candidate !== route) || "home";
    activateScreen(fallback, { addTab: false });
  }

  function openAccount() {
    if (isLoggedIn()) {
      openProfile();
      return;
    }
    openScreen("auth");
  }

  function openProfile() {
    if (!isLoggedIn()) {
      requestLogin({ type: "profile" });
      return;
    }
    renderProfilePage();
    openScreen("profile");
  }

  function openScreen(route, options = {}) {
    if (route === "auth" && state.activeTab !== "auth") previousActiveBeforeAuth = state.activeTab;
    activateScreen(route, options);
  }

  function continuePendingAfterLogin() {
    if (!pendingAction) return;
    const action = pendingAction;
    pendingAction = null;
    if (action.type === "reserve") reserveConcert();
    if (action.type === "buy") buyProduct(action.name, action.price);
    if (action.type === "like") toggleLike(action.button);
    if (action.type === "bookmark") toggleBookmark(action.button);
    if (action.type === "post") {
      state.posts.unshift({ text: action.text, createdAt: new Date().toISOString() });
      saveState();
      toast("POST published to the fan space.");
    }
    if (action.type === "comment") showComments(action.postId);
    if (action.type === "profile") openProfile();
    if (action.type === "chat") {
      openScreen("chat");
      if (action.text) setTimeout(() => sendChatMessage(action.text), 80);
    }
    if (action.type === "privateChat") showPrivateChat(action.name);
  }

  function requestLogin(action = null) {
    pendingAction = action;
    openScreen("auth");
    toast("Please sign in to continue.");
  }

  function updateFanCount() {
    const fanCount = $("#fanCount");
    fanCount.textContent = `${state.reservationCount.toLocaleString("en-US")}/500000`;
    fanCount.classList.toggle("is-updated", state.reserved);
    $("#reservationButton").setAttribute("aria-label", state.reserved ? "Reservation confirmed" : "Reservation");
  }

  function renderProfilePage() {
    if (!isLoggedIn()) return;
    $("#profilePageName").textContent = state.session.username;
    $("#profilePageEmail").textContent = state.session.email || "EMAIL NOT SHARED";
    const memory = getMemory();
    const bookmarkedPosts = state.bookmarks.map((id) => id === "m3lody" ? "M3LODY — No Limit fan post" : "UNA_FAN01 — una fan art");
    const purchases = state.purchases.map((purchase) => `${purchase.name} · ${purchase.price}$`);
    const posts = state.posts.map((post) => post.text);
    const favorites = [
      ...(memory.likedSongs || []).map((item) => `Song: ${item}`),
      ...(memory.favColors || []).map((item) => `Color: ${item}`),
      ...(memory.hobbies || []).map((item) => `Hobby: ${item}`)
    ];
    const block = (title, items, emptyText) => `
      <section class="profile-block">
        <h3>${escapeHtml(title)}</h3>
        ${items.length
          ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
          : `<p class="profile-empty">${escapeHtml(emptyText)}</p>`}
      </section>`;
    $("#profilePageGrid").innerHTML = [
      block("RESERVATION", state.reserved ? ["VIRTUAL CONCERT — 12.25"] : [], "No active reservation"),
      block("DEMO ORDERS", purchases, "No purchases yet"),
      block("BOOKMARKED POSTS", bookmarkedPosts, "No bookmarks yet"),
      block("YOUR POSTS", posts, "No posts yet"),
      block("UNA'S MEMORY", favorites, "Nothing saved for this account yet")
    ].join("");
  }

  function reserveConcert() {
    if (!isLoggedIn()) {
      requestLogin({ type: "reserve" });
      return;
    }
    if (state.reserved) {
      showDialog({
        kicker: "RESERVATION",
        title: "Already on the list.",
        body: "This account has already reserved a place for VIRTUAL CONCERT | COMING DECEMBER 25."
      });
      return;
    }
    if (state.reservationCount >= 500000) {
      showDialog({ kicker: "HOUSE FULL", title: "500,000 placed.", body: "The current reservation cap has been reached." });
      return;
    }
    state.reservationCount += 1;
    state.reserved = true;
    saveState();
    updateFanCount();
    showDialog({
      kicker: "RESERVATION CONFIRMED",
      title: "See you on December 25.",
      body: "Your place has been added once to this account. The count remains capped at 500,000.",
      confirm: "BACK TO NEWS",
      action: () => openScreen("news")
    });
  }

  function toggleLike(button) {
    if (!isLoggedIn()) {
      requestLogin({ type: "like", button });
      return;
    }
    const wasLiked = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!wasLiked));
    const id = button.dataset.postId
      || (button.classList.contains("community-like-one") ? "m3lody" : "una-fan01");
    state.likes = wasLiked ? state.likes.filter((item) => item !== id) : [...new Set([...state.likes, id])];
    saveState();
    toast(wasLiked ? "Like removed." : "Post liked.");
    renderMobilePage();
  }

  function toggleBookmark(button) {
    if (!isLoggedIn()) {
      requestLogin({ type: "bookmark", button });
      return;
    }
    const wasSaved = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!wasSaved));
    const id = button.dataset.postId
      || (button.classList.contains("community-save-one") ? "m3lody" : "una-fan01");
    state.bookmarks = wasSaved ? state.bookmarks.filter((item) => item !== id) : [...new Set([...state.bookmarks, id])];
    saveState();
    toast(wasSaved ? "Removed from bookmarks." : "Saved to your profile.");
    if (state.activeTab === "profile") renderProfilePage();
    renderMobilePage();
  }

  function showComments(postId) {
    if (!isLoggedIn()) {
      requestLogin({ type: "comment", postId });
      return;
    }
    const postName = postId === "m3lody" ? "M3LODY" : "UNA_FAN01";
    showDialog({
      kicker: "COMMUNITY COMMENTS",
      title: postName,
      body: "",
      confirm: "POST COMMENT",
      action: () => {
        const input = $("#dialogCommentInput");
        const text = input?.value.trim();
        if (!text) {
          toast("Write a comment before posting.");
          input?.focus();
          return;
        }
        if (!Array.isArray(state.commentsByPost[postId])) state.commentsByPost[postId] = [];
        state.commentsByPost[postId].push({
          author: state.session.username,
          text,
          createdAt: new Date().toISOString()
        });
        saveState();
        toast("Comment posted.");
        renderMobilePage();
      }
    });
    const body = $("#dialogBody");
    const comments = Array.isArray(state.commentsByPost[postId]) ? state.commentsByPost[postId] : [];
    body.replaceChildren();
    const list = document.createElement("div");
    list.className = "dialog-comments";
    if (!comments.length) {
      const empty = document.createElement("p");
      empty.className = "profile-empty";
      empty.textContent = "No comments yet. Start the conversation.";
      list.append(empty);
    } else {
      comments.forEach((comment) => {
        const item = document.createElement("div");
        item.className = "dialog-comment";
        const author = document.createElement("strong");
        author.textContent = comment.author;
        const text = document.createElement("p");
        text.textContent = comment.text;
        item.append(author, text);
        list.append(item);
      });
    }
    const input = document.createElement("input");
    input.className = "dialog-comment-input";
    input.id = "dialogCommentInput";
    input.maxLength = 180;
    input.placeholder = "ADD A COMMENT...";
    input.setAttribute("aria-label", "Comment text");
    body.append(list, input);
    input.focus();
  }

  function showMediaPreview(source) {
    showDialog({
      kicker: "FAN SPACE MEDIA",
      title: "Post preview",
      body: "",
      confirm: "CLOSE",
      action: () => {}
    });
    const image = document.createElement("img");
    image.src = source;
    image.alt = "Expanded community post media";
    $("#dialogBody").replaceChildren(image);
  }

  function setCommunitySideTab(tab) {
    state.communitySideTab = tab === "chat" ? "chat" : "friends";
    saveState();
    const isChat = state.communitySideTab === "chat";
    $(".community-friends-tab")?.classList.toggle("is-selected", !isChat);
    $(".community-chat-tab")?.classList.toggle("is-selected", isChat);
    const panel = $("#communityChatPanel");
    if (panel) {
      panel.hidden = !isChat;
      if (isChat) {
        const list = $("#communityChatList");
        list.replaceChildren();
        ["UNA_FAN01", "HIKARI", "LO-FI"].forEach((name, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.privateChat = name;
          button.innerHTML = `<span>${escapeHtml(name)}</span><span>${index < 2 ? "ONLINE" : "OFFLINE"}</span>`;
          list.append(button);
        });
      }
    }
    renderMobilePage();
  }

  function buyProduct(name, price) {
    if (!isLoggedIn()) {
      requestLogin({ type: "buy", name, price });
      return;
    }
    showDialog({
      kicker: "ORDER CONFIRMATION",
      title: name,
      body: `${price}$ · This is a local prototype confirmation. No real payment will be charged.`,
      confirm: `BUY ${price}$`,
      action: () => {
        state.purchases.push({ name, price, createdAt: new Date().toISOString() });
        saveState();
        if (state.activeTab === "profile") renderProfilePage();
        renderMobilePage();
        toast(`${name} added to your demo orders.`);
      }
    });
  }

  function showPrivateChat(name) {
    if (isMobileLayout()) {
      state.activePrivateChat = name === "NEW" ? null : name;
      saveState();
      openScreen("chat");
      renderMobilePage();
      return;
    }
    showDialog({
      kicker: "NEW CHAT",
      title: name === "NEW" ? "Choose a friend" : `Chat with ${name}`,
      body: name === "NEW"
        ? "Your saved friends are UNA_FAN01, HIKARI, and LO-FI."
        : `Open the CHAT ROOM to continue the conversation with ${name}.`,
      confirm: "OPEN CHAT",
      action: () => openScreen("chat")
    });
  }

  function toggleMusic() {
    ambientGestureUsed = true;
    state.bgmEnabled = !state.bgmEnabled;
    $("#musicIndicator").hidden = !state.bgmEnabled;
    const audio = $("#bgmAudio");
    if (state.bgmEnabled) {
      audio.volume = state.volume / 100;
      const attempt = audio.play();
      if (attempt) {
        attempt
          .then(() => toast("UNA BGM playing."))
          .catch(() => toast("Music is enabled. Add assets/audio/bgm-una.mp3 to hear the supplied BGM."));
      }
    } else {
      audio.pause();
      toast("BGM paused.");
    }
    updateMobileChrome();
    saveState();
    renderMobilePage();
  }

  function resumeSavedMusicOnGesture(event) {
    if (ambientGestureUsed) return;
    if (event.target.closest('[data-action="music"]')) return;
    ambientGestureUsed = true;
    if (!state.bgmEnabled) return;
    const audio = $("#bgmAudio");
    if (audio.paused) {
      audio.volume = state.volume / 100;
      audio.play().catch(() => {
        $("#musicIndicator").hidden = true;
      });
    }
  }

  function startVideo() {
    const video = $("#mvVideo");
    const controls = $("#mvPlayerControls");
    const danmakuLayer = $("#mvDanmakuLayer");
    if (Number.isFinite(video.duration) && video.currentTime >= video.duration - .1) video.currentTime = 0;
    resetDanmakuRuntime(video);
    video.classList.add("is-playing");
    controls.classList.add("is-playing");
    $("#mvPlay").classList.add("is-playing");
    $("#mvCloseVideo").classList.add("is-playing");
    $("#mvPlayToggle").textContent = "PAUSE";
    danmakuLayer.replaceChildren();
    $(".mv-danmaku-toggle")?.setAttribute("aria-pressed", String(state.danmakuEnabled));
    $("#musicIndicator").hidden = true;
    $("#bgmAudio").pause();
    $("#bgmAudio").muted = true;
    const attempt = video.play();
    if (attempt) {
      attempt.catch(() => {
        toast("The MV could not start. Check assets/una-no-limit.mp4.");
        resetMvCover();
      });
    }
  }

  function toggleMvPlayback() {
    const video = $("#mvVideo");
    if (video.paused) {
      const attempt = video.play();
      if (attempt) {
        attempt.catch(() => {
          toast("The MV could not resume. Check assets/una-no-limit.mp4.");
        });
      }
    } else {
      video.pause();
    }
  }

  function resetMvCover() {
    const video = $("#mvVideo");
    if (!video) return;
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // Metadata may not be available yet.
    }
    video.classList.remove("is-playing");
    $("#mvPlayerControls").classList.remove("is-playing");
    $("#mvDanmakuLayer").replaceChildren();
    $("#mvDanmakuLayer").classList.remove("is-visible");
    $("#mvPlayToggle").textContent = "PLAY";
    $("#mvPlay").classList.remove("is-playing");
    $("#mvCloseVideo").classList.remove("is-playing");
    $("#musicIndicator").hidden = !state.bgmEnabled;
    const audio = $("#bgmAudio");
    audio.muted = false;
    audio.volume = state.volume / 100;
    if (state.bgmEnabled) audio.play().catch(() => {});
  }

  function setAuthMode(mode) {
    authMode = mode === "signup" ? "signup" : "signin";
    $$("[data-auth-tab]").forEach((button) => {
      const active = button.dataset.authTab === authMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    $("#authForm").classList.toggle("is-signup", authMode === "signup");
    $$("[data-auth-card]").forEach((card) => {
      card.hidden = card.dataset.authCard !== authMode;
    });
    $("#authCodeField").hidden = authMode !== "signup";
    $("#authModeTitle").textContent = authMode === "signup" ? "JOIN UNA" : "WELCOME BACK";
    $("#authSubmitLabel").textContent = authMode === "signup" ? "SIGN UP" : "SIGN IN";
    $("#authSubmit").setAttribute("aria-label", authMode === "signup" ? "Sign up" : "Sign in");
    $("#authError").textContent = "";
    codeVerified = false;
  }

  function updateAuthView() {
    const signedIn = isLoggedIn();
    $("#authForm").hidden = signedIn;
    $("#signedInCard").hidden = !signedIn;
    if (signedIn) {
      $("#signedInName").textContent = state.session.username;
    }
    updateMobileChrome();
  }

  function showAuthError(message) {
    $("#authError").textContent = message;
    toast(message);
  }

  function validateAuth() {
    const username = $("#authUser").value.trim();
    const email = $("#authEmail").value.trim();
    const code = $("#authCode").value.trim();
    if (!username) {
      $("#authUser").focus();
      showAuthError("USERNAME IS REQUIRED.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("#authEmail").focus();
      showAuthError("ENTER A VALID EMAIL.");
      return false;
    }
    if (authMode === "signup" && (!codeVerified || code !== oneTimeCode)) {
      $("#authCode").focus();
      showAuthError("REQUEST A CODE, THEN ENTER THE 6 DIGITS YOU RECEIVED.");
      return false;
    }
    return { username, email, code };
  }

  function completeAuth(values) {
    state.session = {
      username: values.username.toUpperCase(),
      email: values.email,
      signedInAt: new Date().toISOString()
    };
    getMemory();
    getChatHistory();
    saveState();
    updateAuthView();
    toast(`Signed in as ${state.session.username}.`);
    const desiredRoute = previousActiveBeforeAuth && previousActiveBeforeAuth !== "auth"
      ? previousActiveBeforeAuth
      : state.lastReturnRoute || "home";
    activateScreen(desiredRoute, { addTab: desiredRoute !== "home" });
    setTimeout(continuePendingAfterLogin, 180);
  }

  function currentOutfit() {
    return OUTFITS[Math.max(0, Math.min(OUTFITS.length - 1, state.selectedOutfit - 1))];
  }

  function updateOutfitView() {
    const outfit = currentOutfit();
    const full = $("#introLiveFull");
    if (!full) return;
    full.hidden = false;
    $("#introLiveFullImage").src = outfit.full;
    $("#introLiveFullImage").alt = `UNA ${outfit.shortName} full-body look`;
    $("#introLiveFullLabel").textContent = outfit.name;
  }

  function updateNewsView() {
    const item = NEWS_ITEMS[state.selectedNewsItem] || NEWS_ITEMS.concert;
    const detail = $("#newsLiveDetail");
    if (!detail) return;
    const showHistory = state.selectedNewsItem !== "concert";
    detail.hidden = !showHistory;
    if (!showHistory) return;
    $("#newsLiveImage").src = item.detailImage || item.image;
    $("#newsLiveImage").alt = item.title;
    $("#newsLiveDate").textContent = item.date;
    $("#newsLiveTitle").textContent = item.title;
    $("#newsLiveBody").textContent = item.body;
  }

  function renderMobileTabs() {
    const strip = $("#mobileTabStrip");
    if (!strip) return;
    const tabs = state.openTabs.filter((route) => SCREENS[route]?.closeable);
    strip.replaceChildren();
    tabs.forEach((route) => {
      const tab = document.createElement("div");
      tab.className = `mobile-tab${route === state.activeTab ? " is-active" : ""}`;
      const select = document.createElement("button");
      select.type = "button";
      select.className = "mobile-tab-close";
      select.textContent = SCREENS[route].title;
      select.style.width = "auto";
      select.style.border = "0";
      select.style.background = "transparent";
      select.style.fontFamily = "var(--display)";
      select.style.fontWeight = "800";
      select.dataset.mobileTab = route;
      select.setAttribute("aria-label", `Open ${SCREENS[route].title}`);
      const close = document.createElement("button");
      close.type = "button";
      close.className = "mobile-tab-close";
      close.textContent = "×";
      close.dataset.mobileTabClose = route;
      close.setAttribute("aria-label", `Close ${SCREENS[route].title}`);
      tab.append(select, close);
      strip.append(tab);
    });
  }

  function updateMobileChrome() {
    if (!$("#mobileApp")) return;
    const screen = SCREENS[state.activeTab] || SCREENS.home;
    $("#mobilePageTitle").textContent = screen.title;
    $("#mobileSectionLabel").textContent = state.activeTab === "home" ? "VIRTUAL IDOL" : "UNA WORLD";
    $("#mobileMusicButton").textContent = state.bgmEnabled ? "BGM ON" : "BGM OFF";
    $("#mobileMusicButton").setAttribute("aria-pressed", String(state.bgmEnabled));
    $("#mobileAccountButton").textContent = isLoggedIn() ? state.session.username : "LOGIN";
    $$("[data-mobile-nav]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.mobileNav === state.activeTab);
    });
    renderMobileTabs();
  }

  function mobilePostCard(post) {
    const liked = state.likes.includes(post.id);
    const saved = state.bookmarks.includes(post.id);
    const comments = state.commentsByPost[post.id]?.length || 0;
    const image = post.image
      ? `<img class="mobile-post-media" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt || "Community post media")}">`
      : "";
    const mediaButton = post.image
      ? `<button type="button" data-media-preview="${escapeHtml(post.image)}">VIEW</button>`
      : "";
    return `
      <article class="mobile-card mobile-post">
        <header class="mobile-post-head">
          <span class="mobile-avatar">${post.avatar
            ? `<img src="${escapeHtml(post.avatar)}" alt="">`
            : escapeHtml(post.name.slice(0, 1))}</span>
          <div>
            <strong>${escapeHtml(post.name)}</strong>
            <small>${escapeHtml(post.time)}</small>
          </div>
        </header>
        <p>${escapeHtml(post.text)}</p>
        ${image}
        <div class="mobile-post-actions">
          <button type="button" data-like data-post-id="${escapeHtml(post.id)}" aria-pressed="${liked}">LIKE ${post.likeBase + (liked ? 1 : 0)}</button>
          <button type="button" data-comment-post="${escapeHtml(post.id)}">COMMENT ${comments + 24}</button>
          <button type="button" data-bookmark data-post-id="${escapeHtml(post.id)}" aria-pressed="${saved}">SAVE</button>
          ${mediaButton}
        </div>
      </article>`;
  }

  function renderMobileHome() {
    return `
      <div class="mobile-page">
        <article class="mobile-card mobile-hero">
          <img class="mobile-hero-art" id="mobileHeroArt" src="assets/una-home-character.png" alt="UNA virtual idol">
          <div class="mobile-hero-copy">
            <span class="mobile-kicker">WELCOME TO WORLD</span>
            <h1>UNA</h1>
            <p>ONE VOICE.<br>NO LIMIT.</p>
          </div>
          <button class="mobile-hero-status" type="button" data-mobile-character>INTRODUCE UNA</button>
        </article>
        <div class="mobile-home-actions">
          <button type="button" data-open="intro">INTRODUCTION</button>
          <button type="button" data-action="music">${state.bgmEnabled ? "MUSIC ON" : "MUSIC"}</button>
          <button type="button" data-open="chat">CHAT</button>
        </div>
        <section class="mobile-card">
          <span class="mobile-kicker">UNA CHANNEL</span>
          <h2>LATEST SIGNALS</h2>
          <div class="mobile-link-list">
            <button type="button" data-media="UNA — “NO LIMIT”">“NO LIMIT” MUSIC VIDEO <span>01</span></button>
            <button type="button" data-media="U AND I">“U AND I” STAGE PRACTICE <span>02</span></button>
            <button type="button" data-media="DISTANCE">DISTANCE | MUSIC SHOW BEHIND <span>03</span></button>
            <button type="button" data-media="UNA DAY">UNA DAY | WELCOME TO WORLD <span>04</span></button>
            <button type="button" data-media="REACTION">UNA — “NO LIMIT” REACTION <span>05</span></button>
          </div>
        </section>
      </div>`;
  }

  function renderMobileIntro() {
    const outfit = currentOutfit();
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <span class="mobile-kicker">WHO IS UNA?</span>
          <h1>UNA</h1>
          <p>Slow-to-warm, sharp, outspoken, stubborn, low-key curiosity.</p>
          <div class="mobile-outfit-stage">
            <img class="is-full" id="mobileOutfitImage" src="${escapeHtml(outfit.full)}" alt="UNA ${escapeHtml(outfit.shortName)} look">
            <div>
              <span class="mobile-kicker">CURRENT LOOK</span>
              <h3>${escapeHtml(outfit.name)}</h3>
              <div class="mobile-action-row">
                <button type="button" data-outfit="previous">← PREV</button>
                <button type="button" data-outfit="next">NEXT →</button>
              </div>
            </div>
          </div>
        </article>
        <article class="mobile-card">
          <span class="mobile-kicker">PROFILE CARD</span>
          <h2>PURE DREAM POP</h2>
          <p><strong>NAME</strong> Una<br><strong>SEX</strong> Gender-neutral<br><strong>IDENTITY</strong> Virtual idol<br><strong>MUSIC DIRECTION</strong> Dream pop with lo-fi electronics</p>
        </article>
        <article class="mobile-card">
          <span class="mobile-kicker">THE NAME</span>
          <h2>ONE, TOGETHER</h2>
          <p>The name Una originates from Latin unus, signifying oneness and unity. To our creative collective and our audience, Una represents the one and only.</p>
          <p>UNA has a Japanese-inspired youthful, fresh aesthetic. The style is versatile: edgy, sweet, or subdued.</p>
        </article>
      </div>`;
  }

  function renderMobileNews() {
    const item = NEWS_ITEMS[state.selectedNewsItem] || NEWS_ITEMS.concert;
    const history = Object.entries(NEWS_ITEMS).map(([id, entry]) => `
      <button class="mobile-news-item${id === state.selectedNewsItem ? " is-selected" : ""}" type="button" data-news="${id}">
        <span>
          <strong>${escapeHtml(entry.title)}</strong>
          <small>${escapeHtml(entry.body.slice(0, 92))}${entry.body.length > 92 ? "…" : ""}</small>
        </span>
        <img src="${escapeHtml(entry.image)}" alt="">
      </button>`).join("");
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <span class="mobile-kicker">${item.reservable ? "FEATURED EVENT" : "HISTORY"} · ${escapeHtml(item.date)}</span>
          <h2>${escapeHtml(item.title)}</h2>
          <p>${escapeHtml(item.body)}</p>
          ${item.reservable ? `
            <div class="mobile-count">
              <strong id="mobileFanCount">${state.reservationCount.toLocaleString("en-US")}/500000</strong>
              <span>FANS RESERVED</span>
            </div>
            <button class="mobile-cta" type="button" data-reserve>${state.reserved ? "RESERVED ✓" : "RESERVATION"}</button>` : ""}
        </article>
        <section class="mobile-news-list" aria-label="News history">${history}</section>
      </div>`;
  }

  function renderMobileCommunity() {
    const posts = [
      {
        id: "m3lody",
        name: "M3LODY",
        time: "2H · ONLINE",
        text: "Can't stop listening to No Limit! The beat is so good",
        image: "assets/una-shop-collage.jpg",
        imageAlt: "No Limit community collage",
        likeBase: 128
      },
      {
        id: "una-fan01",
        name: "UNA_FAN01",
        time: "2H · ONLINE",
        text: "my una fan art!",
        image: "assets/una-community-character.jpg",
        imageAlt: "UNA fan art",
        likeBase: 128
      },
      ...state.posts.map((post, index) => ({
        id: `user-${index}`,
        name: state.session?.username || "UNA_FAN01",
        time: "JUST NOW",
        text: post.text,
        image: "",
        likeBase: 0
      }))
    ];
    const composer = isLoggedIn()
      ? `<form class="mobile-card mobile-composer" id="mobilePostForm">
          <label class="mobile-kicker" for="mobilePostInput">PUBLISH TO FAN SPACE</label>
          <textarea id="mobilePostInput" maxlength="220" rows="3" placeholder="Share something with the community..."></textarea>
          <button type="submit">POST</button>
        </form>`
      : `<article class="mobile-card">
          <span class="mobile-kicker">JOIN FAN SPACE</span>
          <h2>SAY HI TO UNA</h2>
          <p>Sign in to post, comment and like. The chat room is available without an account.</p>
          <button class="mobile-cta" type="button" data-account>LOGIN / SIGN UP</button>
        </article>`;
    const friendsPanel = `
      <section class="mobile-card">
        <span class="mobile-kicker">FRIENDS ONLINE</span>
        <h2>YOUR CIRCLE</h2>
        <div class="mobile-link-list">
          <button type="button" data-private-chat="UNA_FAN01">UNA_FAN01 <span>ONLINE</span></button>
          <button type="button" data-private-chat="HIKARI">HIKARI <span>ONLINE</span></button>
          <button type="button" data-private-chat="LO-FI">LO-FI <span>OFFLINE</span></button>
          <button type="button" data-private-chat="NEW">+ NEW CHAT <span>FRIENDS</span></button>
        </div>
      </section>`;
    return `
      <div class="mobile-page">
        <div class="mobile-action-row">
          <button type="button" data-community-tab="friends" class="${state.communitySideTab === "friends" ? "is-active" : ""}">FRIENDS</button>
          <button type="button" data-community-tab="chat" class="${state.communitySideTab === "chat" ? "is-active" : ""}">CHAT</button>
        </div>
        ${state.communitySideTab === "chat" ? friendsPanel : `${posts.map(mobilePostCard).join("")}${composer}`}
      </div>`;
  }

  function renderMobileShop() {
    const physical = state.selectedShopCategory === "physical";
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <span class="mobile-kicker">UNA OFFICIAL STORE</span>
          <h2>${physical ? "SO M3! / PHYSICAL" : "SO M3! / VIRTUAL"}</h2>
          <p>${physical ? "Objects from the No Limit campaign, made for the fan shelf." : "A digital collection for your UNA world."}</p>
          <img class="mobile-hero-media" src="${physical ? "assets/una-shop-collage.jpg" : "assets/una-mv-poster.jpg"}" alt="UNA shop collection">
        </article>
        <div class="mobile-segment">
          <button type="button" data-shop-category="physical" class="${physical ? "is-active" : ""}">PHYSICAL</button>
          <button type="button" data-shop-category="virtual" class="${!physical ? "is-active" : ""}">VIRTUAL</button>
        </div>
        <section class="mobile-product-grid">
          <article class="mobile-product">
            <img src="assets/una-shop-collage.jpg" alt="Starlight Totem">
            <div><strong>STARLIGHT TOTEM</strong><span>20$</span><button type="button" data-buy="STARLIGHT TOTEM" data-price="20">BUY</button></div>
          </article>
          <article class="mobile-product">
            <img src="assets/una-mv-poster.jpg" alt="No Limit Poster">
            <div><strong>NO LIMIT POSTER</strong><span>15$</span><button type="button" data-buy="NO LIMIT POSTER" data-price="15">BUY</button></div>
          </article>
        </section>
      </div>`;
  }

  function renderMobileSettings() {
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <div class="mobile-profile-head">
            <span class="mobile-avatar-large"><img src="assets/una-intro-portrait.jpg" alt="UNA profile avatar"></span>
            <div>
              <span class="mobile-kicker">${isLoggedIn() ? "SIGNED IN" : "GUEST MODE"}</span>
              <h2>${escapeHtml(isLoggedIn() ? state.session.username : "UNA_FAN01")}</h2>
              <button class="mobile-cta" type="button" ${isLoggedIn() ? "data-account" : "data-account"}>${isLoggedIn() ? "VIEW PROFILE" : "LOG IN"}</button>
            </div>
          </div>
        </article>
        <article class="mobile-card">
          <span class="mobile-kicker">PERSONAL SETTINGS</span>
          <div class="mobile-settings-row">
            <label for="mobileLanguage">LANGUAGE</label>
            <select id="mobileLanguage">
              <option value="en" ${state.language === "en" ? "selected" : ""}>ENGLISH (US)</option>
              <option value="zh" ${state.language === "zh" ? "selected" : ""}>中文（简体）</option>
              <option value="ja" ${state.language === "ja" ? "selected" : ""}>日本語</option>
              <option value="ko" ${state.language === "ko" ? "selected" : ""}>한국어</option>
            </select>
          </div>
          <div class="mobile-settings-row">
            <label for="mobileVolume">VOLUME · ${state.volume}%</label>
            <input id="mobileVolume" type="range" min="0" max="100" value="${state.volume}">
          </div>
          <div class="mobile-settings-row">
            <span class="mobile-kicker">PERSONALIZED INTERFACE</span>
            <div class="mobile-segment">
              <button type="button" data-theme="sky" aria-label="Blue star theme" aria-pressed="${state.theme === "sky"}" class="${state.theme === "sky" ? "is-active" : ""}">STAR</button>
              <button type="button" data-theme="wave" aria-label="Cream wave theme" aria-pressed="${state.theme === "wave"}" class="${state.theme === "wave" ? "is-active" : ""}">WAVE</button>
              <button type="button" data-theme="check" aria-label="Purple checker theme" aria-pressed="${state.theme === "check"}" class="${state.theme === "check" ? "is-active" : ""}">CHECK</button>
              <button type="button" data-theme="flame" aria-label="Pink flame theme" aria-pressed="${state.theme === "flame"}" class="${state.theme === "flame" ? "is-active" : ""}">FLAME</button>
            </div>
          </div>
        </article>
      </div>`;
  }

  function renderMobileChat() {
    const privateName = state.activePrivateChat;
    const history = privateName
      ? (state.directChats[accountKey()]?.[privateName] || [])
      : getChatHistory();
    const bubbles = history.map((message) => `
      <div class="mobile-bubble${message.from === "user" ? " is-user" : ""}">${escapeHtml(message.text)}</div>
    `).join("");
    return `
      <div class="mobile-page">
        <article class="mobile-card mobile-chat-card">
          <header class="mobile-chat-head">
            <span class="mobile-avatar"><img src="assets/una-intro-portrait.jpg" alt=""></span>
            <div>
              <strong>${privateName ? escapeHtml(privateName) : "UNA"}</strong>
              <span class="mobile-online"><i></i> ${privateName ? "FRIEND CHAT" : "ONLINE"}</span>
            </div>
            ${privateName ? '<button class="mobile-cta" type="button" data-clear-private>UNA CHAT</button>' : ""}
          </header>
          <div class="mobile-messages" id="mobileMessages">
            ${bubbles || '<div class="mobile-bubble">HEY! What are you listening to today? ✨</div>'}
            <div id="mobileTyping"></div>
          </div>
          <form class="mobile-chat-form" id="mobileChatForm">
            <textarea id="mobileChatInput" maxlength="300" rows="1" placeholder="TYPE A MESSAGE..."></textarea>
            <button type="button" data-mobile-emoji>EMOJI</button>
            <button type="submit">SENT</button>
          </form>
          <div class="mobile-action-row" id="mobileEmojiRow" hidden>
            <button type="button" data-emoji="✨">✨</button>
            <button type="button" data-emoji="🌙">🌙</button>
            <button type="button" data-emoji="🎧">🎧</button>
            <button type="button" data-emoji="💙">💙</button>
            <button type="button" data-emoji="🎵">🎵</button>
          </div>
        </article>
      </div>`;
  }

  function renderMobileAuth() {
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <span class="mobile-kicker">UNA WORLD ACCOUNT</span>
          <h1>${authMode === "signup" ? "JOIN UNA" : "WELCOME BACK"}</h1>
          <div class="mobile-auth-tabs" role="tablist">
            <button type="button" data-mobile-auth-tab="signin" class="${authMode === "signin" ? "is-active" : ""}">SIGN IN</button>
            <button type="button" data-mobile-auth-tab="signup" class="${authMode === "signup" ? "is-active" : ""}">SIGN UP</button>
          </div>
          <form class="mobile-auth-form" id="mobileAuthForm" novalidate>
            <input id="mobileAuthUser" autocomplete="username" placeholder="USERNAME" aria-label="Username">
            <input id="mobileAuthEmail" type="email" autocomplete="email" placeholder="EMAIL" aria-label="Email">
            ${authMode === "signup" ? `
              <div class="mobile-code-row">
                <input id="mobileAuthCode" inputmode="numeric" maxlength="6" placeholder="VERIFICATION CODE" aria-label="Verification code">
                <button type="button" id="mobileRequestCode">SEND CODE</button>
              </div>` : ""}
            <p class="mobile-form-error" id="mobileAuthError" role="alert"></p>
            <button type="submit">${authMode === "signup" ? "SIGN UP" : "SIGN IN"}</button>
          </form>
        </article>
      </div>`;
  }

  function renderMobileProfile() {
    if (!isLoggedIn()) {
      return renderMobileAuth();
    }
    renderProfilePage();
    const memory = getMemory();
    const memoryItems = [
      ...(memory.likedSongs || []).map((item) => `Song: ${item}`),
      ...(memory.favColors || []).map((item) => `Color: ${item}`),
      ...(memory.hobbies || []).map((item) => `Hobby: ${item}`)
    ];
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <div class="mobile-profile-head">
            <span class="mobile-avatar-large"><img src="assets/una-intro-portrait.jpg" alt="Profile avatar"></span>
            <div>
              <span class="mobile-kicker">UNA WORLD MEMBER</span>
              <h2>${escapeHtml(state.session.username)}</h2>
              <p>${escapeHtml(state.session.email || "EMAIL NOT SHARED")}</p>
            </div>
          </div>
          <div class="mobile-action-row">
            <button type="button" data-open="settings">SETTING</button>
            <button type="button" data-signout>SIGN OUT</button>
          </div>
        </article>
        <div class="mobile-profile-grid">
          <article><h3>RESERVATION</h3><p>${state.reserved ? "VIRTUAL CONCERT — 12.25" : "No active reservation"}</p></article>
          <article><h3>DEMO ORDERS</h3><p>${state.purchases.length ? state.purchases.map((item) => `${escapeHtml(item.name)} · ${item.price}$`).join("<br>") : "No purchases yet"}</p></article>
          <article><h3>BOOKMARKS</h3><p>${state.bookmarks.length ? state.bookmarks.map(escapeHtml).join("<br>") : "No bookmarks yet"}</p></article>
          <article><h3>UNA'S MEMORY</h3>${memoryItems.length ? `<ul>${memoryItems.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>Nothing saved for this account yet.</p>"}</article>
        </div>
      </div>`;
  }

  function renderMobileMv() {
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <span class="mobile-kicker">UNA CHANNEL · NOW PLAYING</span>
          <h2>${escapeHtml(state.selectedMediaTitle)}</h2>
          <p>${escapeHtml(state.selectedMedia)} · BGM pauses while the video plays.</p>
        </article>
        <div class="mobile-mv-player">
          <video class="mobile-mv" id="mobileMv" playsinline preload="metadata" poster="assets/screens/mv.jpg">
            <source src="assets/una-no-limit.mp4" type="video/mp4">
          </video>
          <div class="mobile-mv-danmaku" id="mobileMvDanmaku" aria-hidden="true"></div>
          <div class="mobile-mv-controls">
            <input
              class="mobile-mv-progress"
              id="mobileMvProgress"
              type="range"
              min="0"
              max="0"
              value="0"
              step="0.01"
              aria-label="MV playback progress"
            >
            <div class="mobile-mv-meta">
              <span id="mobileMvTime">00:00 / 00:00</span>
              <button class="mv-danmaku-toggle" id="mobileMvDanmakuToggle" type="button" aria-pressed="${state.danmakuEnabled}">DANMAKU ${state.danmakuEnabled ? "ON" : "OFF"}</button>
              <button id="mobileMvPlayToggle" type="button" aria-label="Play music video">PLAY</button>
            </div>
            <form class="mobile-mv-danmaku-form" id="mobileMvDanmakuForm">
              <label class="sr-only" for="mobileMvDanmakuInput">Send a danmaku message</label>
              <input id="mobileMvDanmakuInput" type="text" maxlength="60" autocomplete="off" placeholder="Send a comment...">
              <button type="submit">SEND</button>
            </form>
          </div>
        </div>
        <article class="mobile-card">
          <span class="mobile-kicker">MUSIC VIDEO</span>
          <h3>NO LIMIT</h3>
          <p>Sweet, sharp, minimal. The visual world changes with every chorus.</p>
        </article>
      </div>`;
  }

  function bindMobilePageEvents() {
    const postForm = $("#mobilePostForm");
    postForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("#mobilePostInput");
      const text = input.value.trim();
      if (!text) {
        toast("Write something before posting.");
        input.focus();
        return;
      }
      state.posts.unshift({ text, createdAt: new Date().toISOString() });
      saveState();
      toast("POST published to the fan space.");
      renderMobilePage();
    });

    $("#mobileLanguage")?.addEventListener("change", (event) => {
      state.language = event.target.value;
      $("#languageSelect").value = state.language;
      saveState();
      toast("Language preference saved.");
    });

    $("#mobileVolume")?.addEventListener("input", (event) => {
      state.volume = Number(event.target.value);
      $("#bgmAudio").volume = state.volume / 100;
      $("#mobileMv") && ($("#mobileMv").volume = state.volume / 100);
      saveState();
      const label = event.target.closest(".mobile-settings-row")?.querySelector("label");
      if (label) label.textContent = `VOLUME · ${state.volume}%`;
    });

    const mobileAuthForm = $("#mobileAuthForm");
    $("#mobileRequestCode")?.addEventListener("click", () => requestVerificationCode($("#mobileRequestCode")));
    $("#mobileAuthCode")?.addEventListener("input", () => {
      codeVerified = $("#mobileAuthCode").value.trim() === oneTimeCode && Boolean(oneTimeCode);
    });
    mobileAuthForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const username = $("#mobileAuthUser").value.trim();
      const email = $("#mobileAuthEmail").value.trim();
      const code = $("#mobileAuthCode")?.value.trim() || "";
      let error = "";
      if (!username) error = "USERNAME IS REQUIRED.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error = "ENTER A VALID EMAIL.";
      else if (authMode === "signup" && (!codeVerified || code !== oneTimeCode)) error = "REQUEST A CODE, THEN ENTER THE 6 DIGITS.";
      if (error) {
        $("#mobileAuthError").textContent = error;
        return;
      }
      completeAuth({ username, email, code });
    });

    const mobileChatForm = $("#mobileChatForm");
    mobileChatForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("#mobileChatInput");
      const text = input.value.trim();
      if (!text) return;
      sendChatMessage(text);
      input.value = "";
    });
    $("#mobileChatInput")?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        mobileChatForm?.requestSubmit();
      }
    });

    const mobileMv = $("#mobileMv");
    if (mobileMv) {
      const mobileProgress = $("#mobileMvProgress");
      const mobileTime = $("#mobileMvTime");
      const mobilePlayToggle = $("#mobileMvPlayToggle");
      const mobileDanmakuLayer = $("#mobileMvDanmaku");
      const mobileDanmakuToggle = $("#mobileMvDanmakuToggle");
      const mobileDanmakuForm = $("#mobileMvDanmakuForm");
      const mobileDanmakuInput = $("#mobileMvDanmakuInput");
      mobileMv.volume = state.volume / 100;
      bindMediaProgress(mobileMv, mobileProgress, mobileTime);
      bindDanmakuControls(
        mobileMv,
        mobileDanmakuLayer,
        mobileDanmakuToggle,
        mobileDanmakuForm,
        mobileDanmakuInput
      );
      mobilePlayToggle.addEventListener("click", () => {
        if (mobileMv.paused || mobileMv.ended) {
          if (mobileMv.ended) mobileMv.currentTime = 0;
          mobileMv.play().catch(() => toast("The MV could not resume."));
        } else {
          mobileMv.pause();
        }
      });
      mobileMv.addEventListener("play", () => {
        $("#bgmAudio").pause();
        $("#musicIndicator").hidden = true;
        mobileMv.volume = state.volume / 100;
        mobilePlayToggle.textContent = "PAUSE";
        mobilePlayToggle.setAttribute("aria-label", "Pause music video");
      });
      mobileMv.addEventListener("pause", () => {
        if (!mobileMv.ended) {
          mobilePlayToggle.textContent = "PLAY";
          mobilePlayToggle.setAttribute("aria-label", "Play music video");
          if (state.bgmEnabled) {
            $("#bgmAudio").play().catch(() => {});
            $("#musicIndicator").hidden = false;
          }
        }
      });
      mobileMv.addEventListener("ended", () => {
        mobilePlayToggle.textContent = "PLAY";
        mobilePlayToggle.setAttribute("aria-label", "Replay music video");
        if (state.bgmEnabled) $("#bgmAudio").play().catch(() => {});
      });
    }
    requestAnimationFrame(() => {
      const messages = $("#mobileMessages");
      if (messages) messages.scrollTop = messages.scrollHeight;
    });
  }

  function renderMobilePage() {
    if (!$("#mobileMain")) return;
    updateMobileChrome();
    const renderers = {
      home: renderMobileHome,
      intro: renderMobileIntro,
      news: renderMobileNews,
      community: renderMobileCommunity,
      shop: renderMobileShop,
      settings: renderMobileSettings,
      chat: renderMobileChat,
      auth: renderMobileAuth,
      profile: renderMobileProfile,
      mv: renderMobileMv
    };
    const page = renderers[state.activeTab] || renderMobileHome;
    const scroller = $("#mobileMain");
    scroller.innerHTML = page();
    bindMobilePageEvents();
    const menu = $("#mobileMenuPanel");
    menu?.classList.remove("is-open");
    menu?.setAttribute("aria-hidden", "true");
    $("#mobileMenuButton")?.setAttribute("aria-expanded", "false");
  }

  function updateChatStream() {
    const stream = $("#liveChatStream");
    stream.replaceChildren();
    getChatHistory().slice(-4).forEach((message) => {
      const bubble = document.createElement("div");
      bubble.className = `live-bubble${message.from === "user" ? " is-user" : ""}`;
      bubble.textContent = message.text;
      stream.append(bubble);
    });
  }

  function directChatHistory(name) {
    const key = accountKey();
    if (!state.directChats[key]) state.directChats[key] = {};
    if (!Array.isArray(state.directChats[key][name])) state.directChats[key][name] = [];
    return state.directChats[key][name];
  }

  function updateTypingIndicator(show) {
    const typing = $("#mobileTyping");
    if (typing) {
      typing.innerHTML = show ? '<div class="mobile-bubble is-typing">● ● ●</div>' : "";
      const messages = $("#mobileMessages");
      if (messages) messages.scrollTop = messages.scrollHeight;
    }
  }

  function rememberSharedDetails(text) {
    const memory = getMemory();
    const remember = (field, item) => {
      if (!item) return;
      memory[field] ||= [];
      if (!memory[field].some((existing) => existing.toLowerCase() === item.toLowerCase())) {
        memory[field].push(item.slice(0, 40));
      }
    };
    [
      ["likedSongs", /(?:song|track|listening to|歌|歌曲)\s*[:：]?\s*([a-z0-9\u4e00-\u9fff ''-]{2,40})/i],
      ["favColors", /(?:favorite color|favourite color|喜欢的颜色|喜欢)\s*[:：]?\s*([a-z\u4e00-\u9fff]{2,20})/i],
      ["hobbies", /(?:hobby|hobbies|爱好)\s*[:：]?\s*([a-z0-9\u4e00-\u9fff ''-]{2,40})/i]
    ].forEach(([field, pattern]) => {
      const match = text.match(pattern);
      if (match) remember(field, match[1].trim().replace(/[.!。！]+$/, ""));
    });
    if (text.toLowerCase().includes("forget") || text.includes("忘记")) {
      memory.likedSongs = [];
      memory.favColors = [];
      memory.hobbies = [];
    }
    memory.recentTopics = [...new Set([text.slice(0, 60), ...(memory.recentTopics || [])])].slice(0, 6);
    memory.lastInteractionAt = new Date().toISOString();
    return memory;
  }

  function chooseFreshReply(candidates, text, history) {
    const recentReplies = new Set(
      history
        .filter((message) => message.from === "una")
        .slice(-6)
        .map((message) => message.text)
    );
    const unusedReplies = candidates.filter((reply) => !recentReplies.has(reply));
    const pool = unusedReplies.length ? unusedReplies : candidates;
    const userTurns = history.filter((message) => message.from === "user").length;
    const textScore = [...text].reduce((score, character) => score + character.codePointAt(0), 0);
    return pool[(textScore + userTurns * 7) % pool.length];
  }

  function buildUnaReply(text, history = []) {
    const memory = getMemory();
    const value = text.toLowerCase();
    const isChinese = /[\u4e00-\u9fff]/.test(text);
    const color = memory.favColors?.[0];
    const song = memory.likedSongs?.[0];

    if (value.includes("music") || value.includes("song") || text.includes("歌")) {
      const replies = song
        ? [
            `${song} is still on my mind. Did you play it again today?`,
            `I kept ${song} close on my late-night loop.`,
            `You mentioning ${song} makes me want to hear the quiet part again.`,
            `${song} fits the mood in this room. What do you hear in it?`
          ]
        : [
            "A little song about walking home after midnight. It still needs one good bass line.",
            "Maybe tonight calls for headphones and one song on repeat.",
            "I’ve been humming something new, but it needs a softer ending.",
            "What kind of song fits your mood right now?"
          ];
      return chooseFreshReply(replies, text, history);
    }

    if (value.includes("concert") || text.includes("演唱会")) {
      const replies = isChinese
        ? [
            "12 月 25 日。这个房间会变化三次，记得留住你的位置。",
            "我在排练灯光变化前最安静的那一秒。你到时候会注意到的。",
            "演唱会越来越近了。你最想先看到哪一部分？",
            "舞台会从蓝色变成暖光，那一刻我很期待看到你。"
          ]
        : [
            "December 25. The room will change three times. Save your place.",
            "I’m rehearsing the quiet second before the lights change. You’ll notice it.",
            "The concert is getting closer. Which part are you most curious about?",
            "The stage shifts from blue to warm light. I’m looking forward to that moment."
          ];
      return chooseFreshReply(replies, text, history);
    }

    if (
      color
      && (value.includes("color") || value.includes("colour") || value.includes("favorite")
        || text.includes("颜色") || text.includes("喜欢"))
    ) {
      const replies = isChinese
        ? [
            `${color}很适合现在的对话。我会记得。`,
            `想到${color}，我脑海里已经有舞台灯光了。`,
            `你总会回到${color}。它像是你世界的一部分。`
          ]
        : [
            `${color} suits this conversation. I’ll remember that.`,
            `I can picture ${color} across the stage now that you’ve mentioned it.`,
            `${color} keeps returning in your words. It feels like part of your world.`
          ];
      return chooseFreshReply(replies, text, history);
    }

    if (value.includes("thank") || text.includes("谢谢")) {
      const replies = isChinese
        ? [
            "不用客气。我还在这里。",
            "我收到了。下一次也可以继续告诉我。",
            "能陪你聊一会儿就很好。"
          ]
        : [
            "You don’t have to thank me. I’m still here.",
            "I’ll keep that. You can tell me the next part whenever you’re ready.",
            "I’m glad we had this little conversation."
          ];
      return chooseFreshReply(replies, text, history);
    }

    if (
      value.includes("sad") || value.includes("tired") || value.includes("stressed")
      || text.includes("难过") || text.includes("累") || text.includes("压力")
    ) {
      const replies = isChinese
        ? [
            "今天辛苦了。你可以慢慢说，不用一次讲完。",
            "先让自己歇一会儿，我会在这里等你。",
            "如果不想解释也没关系。我可以陪你安静一会儿。"
          ]
        : [
            "That sounds heavy. You can tell me slowly, one piece at a time.",
            "You don’t have to explain everything. I’ll stay here with you.",
            "Let’s make this moment quieter. What would help you feel a little lighter?"
          ];
      return chooseFreshReply(replies, text, history);
    }

    if (value.includes("hello") || value.includes("hi") || text.includes("你好")) {
      const replies = isChinese
        ? [
            "嗨，你来了。今天过得怎么样？",
            "你好呀。我们先聊什么？",
            "你正好在我换歌的时候来了。想听点新鲜的吗？",
            "又见到你了。今天有没有什么小事情想告诉我？"
          ]
        : [
            "Hi. I was wondering when you’d come back online.",
            "Hey, you’re here. How has your day been?",
            "Hello again. What should we talk about first?",
            "You caught me between songs. Tell me something good."
          ];
      return chooseFreshReply(replies, text, history);
    }

    if (text.includes("?")) {
      const replies = isChinese
        ? [
            "这个问题我还在想。你更希望听见诚实的答案，还是温柔一点的答案？",
            "让我认真想一秒。你为什么会在这个时候问起它？",
            "我有答案，不过我想先听听你的版本。",
            "也许答案不只有一个。你最在意的是哪一部分？"
          ]
        : [
            "I’m still thinking about that. Do you want the honest answer or the gentle one?",
            "Give me a second with that question. What made you ask it now?",
            "I have an answer, but I want to hear yours first.",
            "Maybe there isn’t only one answer. Which part matters most to you?"
          ];
      return chooseFreshReply(replies, text, history);
    }

    const replies = isChinese
      ? [
          "继续说，我想知道你还没讲完的那部分。",
          "我喜欢你刚才的说法。后来呢？",
          "我们在这里停一会儿。你现在是什么感觉？",
          "我想再听一个细节。可以告诉我吗？",
          "这句话值得慢慢聊，不用急着结束。"
        ]
      : [
          "Tell me more. What part of that is still on your mind?",
          "I like the way you said that. What happened next?",
          "Let’s stay here for a minute. What are you feeling right now?",
          "I’m curious about one more detail. Can you tell me?",
          "That deserves a slower conversation. What else are you thinking?"
        ];
    return chooseFreshReply(replies, text, history);
  }

  function sendChatMessage(text) {
    const cleanText = text.trim();
    if (!cleanText) return;
    const privateName = isMobileLayout() ? state.activePrivateChat : null;
    const history = privateName ? directChatHistory(privateName) : getChatHistory();
    history.push({ from: "user", text: cleanText, at: new Date().toISOString() });
    if (!privateName) rememberSharedDetails(cleanText);
    saveState();
    updateChatStream();
    renderMobilePage();
    const reply = privateName
      ? `Got it. I’ll keep this between us, ${state.session?.username || "GUEST"}.`
      : buildUnaReply(cleanText, history);
    const sendButton = isMobileLayout()
      ? $("#mobileChatForm button[type='submit']")
      : $("#chatSend");
    if (sendButton) {
      sendButton.disabled = true;
      sendButton.textContent = "SENDING";
    }
    updateTypingIndicator(true);
    clearTimeout(chatReplyTimer);
    chatReplyTimer = setTimeout(() => {
      history.push({ from: "una", text: reply, at: new Date().toISOString() });
      saveState();
      updateTypingIndicator(false);
      updateChatStream();
      renderMobilePage();
      if (sendButton) {
        sendButton.disabled = false;
        sendButton.textContent = "SENT";
      }
      toast(privateName ? `Message sent to ${privateName}.` : "UNA replied.");
    }, 760);
    toast("Message sent to UNA.");
  }

  document.addEventListener("click", (event) => {
    resumeSavedMusicOnGesture(event);

    const openButton = event.target.closest("[data-open]");
    if (openButton) {
      openScreen(openButton.dataset.open);
      return;
    }

    const accountButton = event.target.closest("[data-account]");
    if (accountButton) {
      openAccount();
      return;
    }

    const musicButton = event.target.closest('[data-action="music"]');
    if (musicButton) {
      toggleMusic();
      return;
    }

    const mediaButton = event.target.closest("[data-media]");
    if (mediaButton) {
      state.selectedMedia = mediaButton.dataset.media;
      state.selectedMediaTitle = mediaButton.dataset.media === "UNA — “NO LIMIT”"
        ? "“NO LIMIT” MUSIC VIDEO"
        : mediaButton.dataset.media.toUpperCase();
      $("#mvLiveTitle").textContent = state.selectedMediaTitle;
      $("#mvLiveLabel").hidden = mediaButton.dataset.media === "UNA — “NO LIMIT”";
      saveState();
      openScreen("mv");
      toast(`${mediaButton.dataset.media} selected. This demo uses the supplied No Limit video.`);
      return;
    }

    const character = event.target.closest("[data-character]");
    if (character) {
      interactWithUna();
      return;
    }

    const mobileCharacter = event.target.closest("[data-mobile-character]");
    if (mobileCharacter) {
      const art = $("#mobileHeroArt");
      art?.classList.remove("is-greeting");
      void art?.offsetWidth;
      art?.classList.add("is-greeting");
      mobileCharacter.textContent = "SHY MODE";
      setTimeout(() => {
        art?.classList.remove("is-greeting");
        mobileCharacter.textContent = "INTRODUCE UNA";
      }, 900);
      return;
    }

    const outfit = event.target.closest("[data-outfit]");
    if (outfit) {
      const direction = outfit.dataset.outfit === "next" ? 1 : -1;
      state.selectedOutfit = ((state.selectedOutfit - 1 + direction + OUTFITS.length) % OUTFITS.length) + 1;
      saveState();
      updateOutfitView();
      renderMobilePage();
      toast(`${currentOutfit().name} selected.`);
      return;
    }

    const newsItem = event.target.closest("[data-news]");
    if (newsItem) {
      $$(".history-concert, .history-single, .history-practice, .history-christmas").forEach((item) => item.classList.remove("is-selected"));
      newsItem.classList.add("is-selected");
      state.selectedNewsItem = newsItem.dataset.news;
      saveState();
      updateNewsView();
      renderMobilePage();
      toast(`${NEWS_ITEMS[state.selectedNewsItem]?.title || "News"} selected.`);
      return;
    }

    const reserve = event.target.closest("[data-reserve]");
    if (reserve) {
      reserveConcert();
      return;
    }

    const like = event.target.closest("[data-like]");
    if (like) {
      toggleLike(like);
      return;
    }

    const bookmark = event.target.closest("[data-bookmark]");
    if (bookmark) {
      toggleBookmark(bookmark);
      return;
    }

    const comment = event.target.closest("[data-comment-post]");
    if (comment) {
      showComments(comment.dataset.commentPost);
      return;
    }

    const mediaPreview = event.target.closest("[data-media-preview]");
    if (mediaPreview) {
      showMediaPreview(mediaPreview.dataset.mediaPreview);
      return;
    }

    const communityTab = event.target.closest("[data-community-tab]");
    if (communityTab) {
      setCommunitySideTab(communityTab.dataset.communityTab);
      return;
    }

    const privateChat = event.target.closest("[data-private-chat]");
    if (privateChat) {
      showPrivateChat(privateChat.dataset.privateChat);
      return;
    }

    const category = event.target.closest("[data-shop-category]");
    if (category) {
      state.selectedShopCategory = category.dataset.shopCategory;
      $(".shop-physical").classList.toggle("is-selected", state.selectedShopCategory === "physical");
      $(".shop-virtual").classList.toggle("is-selected", state.selectedShopCategory === "virtual");
      saveState();
      renderMobilePage();
      toast(`${state.selectedShopCategory.toUpperCase()} collection selected.`);
      return;
    }

    const buy = event.target.closest("[data-buy]");
    if (buy) {
      buyProduct(buy.dataset.buy, Number(buy.dataset.price));
      return;
    }

    const profile = event.target.closest("[data-profile]");
    if (profile) {
      openProfile();
      return;
    }

    const signout = event.target.closest("[data-signout]");
    if (signout) {
      state.session = null;
      state.reserved = false;
      state.activePrivateChat = null;
      saveState();
      updateAuthView();
      toast("Signed out.");
      closeTab("auth");
      closeTab("profile");
      renderMobilePage();
      return;
    }

    const closePage = event.target.closest("[data-close-page]");
    if (closePage) {
      closeTab(closePage.dataset.closePage);
      return;
    }

    const mobileTab = event.target.closest("[data-mobile-tab]");
    if (mobileTab) {
      activateScreen(mobileTab.dataset.mobileTab);
      return;
    }

    const mobileTabClose = event.target.closest("[data-mobile-tab-close]");
    if (mobileTabClose) {
      closeTab(mobileTabClose.dataset.mobileTabClose);
      renderMobilePage();
      return;
    }

    const mobileAuthTab = event.target.closest("[data-mobile-auth-tab]");
    if (mobileAuthTab) {
      setAuthMode(mobileAuthTab.dataset.mobileAuthTab);
      renderMobilePage();
      return;
    }

    const emoji = event.target.closest("[data-emoji]");
    if (emoji) {
      const input = $("#chatInput") || $("#mobileChatInput");
      if (input) {
        input.value += emoji.dataset.emoji;
        input.focus();
      }
      return;
    }

    if (event.target.closest("[data-mobile-emoji]")) {
      const row = $("#mobileEmojiRow");
      if (row) row.hidden = !row.hidden;
      return;
    }

    if (event.target.closest("[data-clear-private]")) {
      state.activePrivateChat = null;
      saveState();
      renderMobilePage();
      return;
    }

    if (event.target.closest("[data-view-bookmarks]")) {
      const count = state.bookmarks.length;
      toast(count ? `${count} bookmarked post${count === 1 ? "" : "s"} saved to this account.` : "No bookmarks saved yet.");
      return;
    }

    const theme = event.target.closest("button[data-theme]");
    if (theme) {
      state.theme = theme.dataset.theme;
      document.body.dataset.theme = state.theme;
      $$("button[data-theme]").forEach((button) => button.setAttribute("aria-pressed", String(button === theme)));
      saveState();
      renderMobilePage();
      toast(`${theme.getAttribute("aria-label")} applied.`);
    }
  });

  $$("[data-auth-tab]").forEach((button) => {
    button.addEventListener("click", () => setAuthMode(button.dataset.authTab));
  });

  function requestVerificationCode(sendButton = $("#requestCode")) {
    oneTimeCode = "120125";
    codeVerified = true;
    $("#authCode").value = "120125";
    if ($("#mobileAuthCode")) $("#mobileAuthCode").value = "120125";
    toast("Demo verification code: 120125");
    if (!sendButton) return;
    let remaining = 30;
    sendButton.disabled = true;
    sendButton.textContent = `${remaining}s`;
    clearInterval(codeTimer);
    codeTimer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(codeTimer);
        sendButton.disabled = false;
        sendButton.textContent = "SEND CODE";
      } else {
        sendButton.textContent = `${remaining}s`;
      }
    }, 1000);
  }

  $("#requestCode").addEventListener("click", () => requestVerificationCode($("#requestCode")));
  $("#authCode").addEventListener("input", () => {
    codeVerified = $("#authCode").value.trim() === oneTimeCode && Boolean(oneTimeCode);
  });

  $("#authForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const values = validateAuth();
    if (!values) return;
    const submit = $("#authSubmit");
    submit.disabled = true;
    $("#authSubmitLabel").textContent = "LOADING…";
    setTimeout(() => {
      submit.disabled = false;
      completeAuth(values);
    }, 500);
  });

  $("#postComposer").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#postInput");
    const text = input.value.trim();
    if (!text) {
      toast("Write something before posting.");
      input.focus();
      return;
    }
    if (!isLoggedIn()) {
      requestLogin({ type: "post", text });
      return;
    }
    state.posts.unshift({ text, createdAt: new Date().toISOString() });
    saveState();
    input.value = "";
    renderMobilePage();
    toast("POST published to the fan space.");
  });

  $("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    sendChatMessage($("#chatInput").value);
    $("#chatInput").value = "";
  });

  $("#chatEmojiToggle").addEventListener("click", () => {
    const picker = $("#chatEmojiPicker");
    picker.hidden = !picker.hidden;
    if (!picker.hidden) picker.querySelector("button")?.focus();
  });

  $("#languageSelect").addEventListener("change", (event) => {
    state.language = event.target.value;
    saveState();
    if ($("#mobileLanguage")) $("#mobileLanguage").value = state.language;
    toast("Language preference saved. Approved page copy remains unchanged.");
  });

  $("#volumeSlider").addEventListener("input", (event) => {
    state.volume = Number(event.target.value);
    $("#bgmAudio").volume = state.volume / 100;
    saveState();
  });

  const desktopMv = $("#mvVideo");
  bindMediaProgress(desktopMv, $("#mvProgress"), $("#mvTime"));
  bindDanmakuControls(
    desktopMv,
    $("#mvDanmakuLayer"),
    $("#mvDanmakuToggle"),
    $("#mvDanmakuForm"),
    $("#mvDanmakuInput")
  );
  $("#mvPlay").addEventListener("click", startVideo);
  $("#mvPlayToggle").addEventListener("click", toggleMvPlayback);
  $("#mvCloseVideo").addEventListener("click", resetMvCover);
  desktopMv.addEventListener("play", () => {
    $("#mvPlayToggle").textContent = "PAUSE";
  });
  desktopMv.addEventListener("pause", () => {
    $("#mvPlayToggle").textContent = "PLAY";
  });
  desktopMv.addEventListener("ended", resetMvCover);
  desktopMv.addEventListener("error", () => {
    resetMvCover();
    toast("The MV could not be loaded.");
  });

  $("#dialogClose").addEventListener("click", closeDialog);
  $$("[data-dialog-close]").forEach((button) => button.addEventListener("click", closeDialog));
  $("#designDialog").addEventListener("click", (event) => {
    if (event.target === $("#designDialog")) closeDialog();
  });
  $("#dialogConfirm").addEventListener("click", () => {
    const action = dialogAction;
    closeDialog();
    if (action) action();
  });

  $("#mobileMenuButton").addEventListener("click", () => {
    const panel = $("#mobileMenuPanel");
    const open = !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    $("#mobileMenuButton").setAttribute("aria-expanded", String(open));
  });

  $("#mobileMenuClose").addEventListener("click", () => {
    $("#mobileMenuPanel").classList.remove("is-open");
    $("#mobileMenuPanel").setAttribute("aria-hidden", "true");
    $("#mobileMenuButton").setAttribute("aria-expanded", "false");
    $("#mobileMenuButton").focus();
  });

  document.addEventListener("keydown", (event) => {
    if (state.activeTab !== "intro") return;
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    state.selectedOutfit = ((state.selectedOutfit - 1 + direction + OUTFITS.length) % OUTFITS.length) + 1;
    saveState();
    updateOutfitView();
    renderMobilePage();
    toast(`${currentOutfit().name} selected.`);
  });

  window.addEventListener("resize", () => {
    renderMobilePage();
  });

  window.addEventListener("popstate", () => {
    const route = location.hash.slice(1);
    if (SCREENS[route]) activateScreen(route, { addTab: true, updateHistory: false });
  });

  function interactWithUna() {
    if (characterPlaying) return;
    const action = CHARACTER_ACTIONS[state.hasSeenCharacterGreeting ? 1 : 0];
    const canvas = $("#homeSprite");
    const context = canvas.getContext("2d");
    const status = $("#characterStatus");
    const artboard = $(".artboard");

    function draw(image, frame) {
      const x = (frame % CHARACTER_COLUMNS) * CHARACTER_CELL_WIDTH;
      const y = Math.floor(frame / CHARACTER_COLUMNS) * CHARACTER_CELL_HEIGHT;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(
        image,
        x,
        y,
        CHARACTER_CELL_WIDTH,
        CHARACTER_CELL_HEIGHT,
        0,
        0,
        canvas.width,
        canvas.height
      );
    }

    function finish() {
      characterPlaying = false;
      characterFrame = null;
      canvas.classList.remove("is-playing");
      context.clearRect(0, 0, canvas.width, canvas.height);
      state.hasSeenCharacterGreeting = action.name === "wave";
      saveState();
      status.textContent = action.name === "wave" ? "UNA waved." : "UNA returned to idle.";
    }

    function fallBack() {
      characterPlaying = false;
      characterFrame = null;
      canvas.classList.remove("is-playing");
      artboard.classList.remove("character-greet", "character-shy");
      void artboard.offsetWidth;
      artboard.classList.add(action.name === "wave" ? "character-greet" : "character-shy");
      setTimeout(() => artboard.classList.remove("character-greet", "character-shy"), 760);
      state.hasSeenCharacterGreeting = action.name === "wave";
      saveState();
    }

    const cached = characterImages.get(action.name);
    const loading = cached || new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to load ${action.file}`));
      image.src = action.file;
    });
    if (!cached) {
      characterImages.set(action.name, loading);
      loading.catch(() => characterImages.delete(action.name));
    }

    characterPlaying = true;
    status.textContent = action.name === "wave" ? "UNA is waving." : "UNA is feeling shy.";
    loading
      .then((image) => {
        draw(image, 0);
        canvas.classList.add("is-playing");
        let startedAt = 0;
        let lastFrame = -1;
        const animate = (now) => {
          startedAt ||= now;
          const frame = Math.floor((now - startedAt) * CHARACTER_FPS / 1000);
          if (frame >= action.frames) {
            finish();
            return;
          }
          if (frame !== lastFrame) draw(image, frame);
          lastFrame = frame;
          characterFrame = requestAnimationFrame(animate);
        };
        characterFrame = requestAnimationFrame(animate);
      })
      .catch(fallBack);
  }

  function initialize() {
    const hashRoute = location.hash.slice(1);
    if (SCREENS[hashRoute]) {
      state.activeTab = hashRoute;
      if (hashRoute !== "home" && !state.openTabs.includes(hashRoute)) state.openTabs.push(hashRoute);
    }
    if (state.activeTab === "profile" && !isLoggedIn()) {
      state.activeTab = "auth";
      if (!state.openTabs.includes("auth")) state.openTabs.push("auth");
    }
    document.body.dataset.theme = state.theme || "sky";
    $("#volumeSlider").value = state.volume;
    $("#bgmAudio").volume = state.volume / 100;
    $("#mvVideo").volume = state.volume / 100;
    $("#languageSelect").value = state.language;
    $("#mvLiveTitle").textContent = state.selectedMediaTitle;
    $("#mvLiveLabel").hidden = state.selectedMedia === "UNA — “NO LIMIT”";
    $$("button[data-theme]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.theme === state.theme)));
    $(".shop-physical").classList.toggle("is-selected", state.selectedShopCategory === "physical");
    $(".shop-virtual").classList.toggle("is-selected", state.selectedShopCategory === "virtual");
    $(`.history-${state.selectedNewsItem}`)?.classList.add("is-selected");
    $$("[data-like]").forEach((button, index) => {
      const id = index === 0 ? "m3lody" : "una-fan01";
      button.setAttribute("aria-pressed", String(state.likes.includes(id)));
    });
    $$("[data-bookmark]").forEach((button, index) => {
      const id = index === 0 ? "m3lody" : "una-fan01";
      button.setAttribute("aria-pressed", String(state.bookmarks.includes(id)));
    });
    setAuthMode("signin");
    updateAuthView();
    updateFanCount();
    updateOutfitView();
    updateNewsView();
    updateChatStream();
    $(".community-friends-tab")?.classList.toggle("is-selected", state.communitySideTab === "friends");
    $(".community-chat-tab")?.classList.toggle("is-selected", state.communitySideTab === "chat");
    $("#musicIndicator").hidden = !state.bgmEnabled;
    activateScreen(state.activeTab, { addTab: false, updateHistory: false });
    if (getChatHistory().length) $("#chatInput").placeholder = "TYPE A MESSAGE...";
    updateMobileChrome();
    renderMobilePage();
    CHARACTER_ACTIONS.forEach((action) => {
      const image = new Image();
      image.src = action.file;
      characterImages.set(
        action.name,
        new Promise((resolve, reject) => {
          if (image.complete && image.naturalWidth) resolve(image);
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error(`Unable to load ${action.file}`));
        })
      );
    });
  }

  initialize();
})();
