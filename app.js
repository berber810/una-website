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

  // Use the original art for the tab bar when it matches the actual open pages.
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
    profile: []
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
    reservationsByAccount: {},
    reserved: false,
    activityByAccount: {},
    commentsByPost: DEFAULT_COMMENTS,
    posts: [],
    chatHistory: [],
    chatByAccount: {},
    memoryByAccount: {},
    communitySideTab: "friends",
    directChats: {},
    mobileMenuOpen: false,
    bgmEnabled: true,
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
        posts: (Array.isArray(stored.posts) ? stored.posts : []).map((post, index) => ({
          id: `user-${index}`,
          ...post
        })),
        commentsByPost: {
          ...DEFAULT_COMMENTS,
          ...(stored.commentsByPost && typeof stored.commentsByPost === "object" ? stored.commentsByPost : {})
        },
        chatByAccount: stored.chatByAccount && typeof stored.chatByAccount === "object" ? stored.chatByAccount : {},
        memoryByAccount: stored.memoryByAccount && typeof stored.memoryByAccount === "object" ? stored.memoryByAccount : {},
        directChats: stored.directChats && typeof stored.directChats === "object" ? stored.directChats : {},
        mobileMenuOpen: false,
        openTabs,
        activeTab: SCREENS[stored.activeTab] ? stored.activeTab : "home",
        activityByAccount: stored.activityByAccount || (stored.session?.email ? {
          [stored.session.email.toLowerCase()]: {
            likes: stored.likes || [], bookmarks: stored.bookmarks || [], purchases: stored.purchases || []
          }
        } : {}),
        reservationsByAccount: stored.reservationsByAccount || (
          stored.reserved && stored.session?.email ? { [stored.session.email.toLowerCase()]: true } : {}
        )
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
  let characterPlaying = false;
  let ambientGestureUsed = false;
  let previousActiveBeforeAuth = state.activeTab;
  let codeVerified = false;
  let oneTimeCode = "";
  let authMode = "signin";
  let mvPlayback = null;
  const characterImages = new Map();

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

  function isMobileLayout() {
    return window.matchMedia("(max-width: 800px), (max-aspect-ratio: 1/1)").matches;
  }

  function accountKey() {
    return state.session?.email?.toLowerCase() || state.session?.username?.toLowerCase() || "guest";
  }

  function accountActivity() {
    const empty = { likes: [], bookmarks: [], purchases: [] };
    if (!isLoggedIn()) return empty;
    return state.activityByAccount[accountKey()] ||= empty;
  }

  function migrateLegacyChat() {
    if (!isLoggedIn()) return;
    const legacyKey = state.session.username.toLowerCase();
    const key = accountKey();
    for (const collection of [state.memoryByAccount, state.chatByAccount, state.directChats]) {
      if (!collection[key] && Object.hasOwn(collection, legacyKey) && legacyKey !== key) {
        collection[key] = collection[legacyKey];
        delete collection[legacyKey];
      }
    }
  }

  function getChatHistory() {
    if (!isLoggedIn()) return [];
    const key = accountKey();
    if (!Array.isArray(state.chatByAccount[key])) {
      state.chatByAccount[key] = state.chatHistory.length ? [...state.chatHistory] : [];
      state.chatHistory = [];
      saveState();
    }
    return state.chatByAccount[key];
  }

  function getMemory() {
    if (!isLoggedIn()) return {};
    const key = accountKey();
    if (!state.memoryByAccount[key] || typeof state.memoryByAccount[key] !== "object") {
      state.memoryByAccount[key] = {
        nickname: state.session.username,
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
    dialogAction = null;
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
    $("#heartButton").classList.toggle("is-active", route === "profile" && isLoggedIn());
    document.title = `UNA WORLD — ${screen.title.replaceAll('"', "")}`;
    document.body.dataset.route = route;
  }

  function renderTabs() {
    const strip = $("#tabStrip");
    strip.replaceChildren();
    const routes = state.openTabs;
    const baked = DESIGN_TABS[state.activeTab] || [];
    const nativeTabs = !(state.activeTab === "profile") &&
      baked.length === routes.length && baked.every((route, index) => route === routes[index]);
    strip.classList.toggle("is-live", !nativeTabs);
    routes.forEach((route, index) => {
      const screen = SCREENS[route];
      const active = route === state.activeTab;
      const shell = document.createElement("div");
      shell.className = `page-tab${active ? " is-active" : ""}`;
      if (nativeTabs && routes.length > 1) {
        shell.classList.add(index === 0 ? "page-tab-first" : "page-tab-second");
      }
      shell.dataset.route = route;

      const select = document.createElement("button");
      select.type = "button";
      select.className = "tab-select";
      select.setAttribute("aria-label", `Open ${screen.title}`);
      if (active) select.setAttribute("aria-current", "page");
      if (!nativeTabs) select.textContent = screen.title;
      select.addEventListener("click", () => activateScreen(route));

      const close = document.createElement("button");
      close.type = "button";
      close.className = "tab-close";
      close.setAttribute("aria-label", `Close ${screen.title}`);
      if (!nativeTabs) close.textContent = "×";
      close.addEventListener("click", () => closeTab(route));

      shell.append(select, close);
      strip.append(shell);
    });
    strip.querySelector(".is-active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function activateScreen(route, { addTab = true, updateHistory = true } = {}) {
    if (!Object.hasOwn(SCREENS, route)) route = "home";
    if (route === "profile" && !isLoggedIn()) route = "auth";
    const previousRoute = state.activeTab;
    if (route !== "home" && addTab && !state.openTabs.includes(route)) {
      state.openTabs.push(route);
    }
    state.activeTab = route;
    if (route !== "home") state.lastReturnRoute = route;
    updateScreenshot(route);
    if (route === "profile") renderProfilePage();
    renderTabs();
    updateAuthView();
    saveState();
    if (updateHistory && location.hash !== `#${route}`) {
      history.pushState({ route }, "", `#${route}`);
    }
    if (previousRoute === "mv" && route !== "mv") resetMvCover();
    renderMobilePage();
  }

  function closeTab(route) {
    const index = state.openTabs.indexOf(route);
    if (index === -1) return;
    state.openTabs.splice(index, 1);
    if (route === "auth") pendingAction = null;
    if (route === state.activeTab) {
      const fallback = state.openTabs[index - 1] || state.openTabs[index] || "home";
      activateScreen(fallback, { addTab: false });
    } else {
      saveState();
      renderTabs();
      renderMobileTabs();
    }
    const layout = isMobileLayout() ? "#mobileTabStrip" : "#tabStrip";
    const target = $(
      isMobileLayout() ? `[data-mobile-tab="${state.activeTab}"]` : `[data-route="${state.activeTab}"] .tab-select`, $(layout)
    );
    (target || $(isMobileLayout() ? ".mobile-brand" : ".home-icon"))?.focus({ preventScroll: true });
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
    if (action.type === "like" || action.type === "bookmark") togglePostAction(action.type, action.postId);
    if (action.type === "post") publishLocalPost(action.text);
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
    state.reserved = isLoggedIn() && Boolean(state.reservationsByAccount[accountKey()]);
    fanCount.textContent = `${state.reservationCount.toLocaleString("en-US")}/500000`;
    fanCount.classList.toggle("is-updated", state.reserved || state.reservationCount !== defaultState.reservationCount);
    fanCount.title = "Prototype count stored in this browser";
    $("#reservationButton").setAttribute("aria-label", state.reserved ? "Demo reservation confirmed" : "Demo reservation");
  }

  function renderProfilePage() {
    if (!isLoggedIn()) return;
    $("#profilePageName").textContent = state.session.username;
    $("#profilePageEmail").textContent = state.session.email || "EMAIL NOT SHARED";
    const memory = getMemory();
    const bookmarkedPosts = accountActivity().bookmarks.map(postTitle);
    const purchases = accountActivity().purchases.map((purchase) => `${purchase.name} · ${purchase.price}$`);
    const posts = state.posts.filter((post) => post.authorKey === accountKey()).map((post) => post.text);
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
        kicker: "DEMO RESERVATION",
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
    state.reservationsByAccount[accountKey()] = true;
    updateFanCount();
    saveState();
    renderMobilePage();
    showDialog({
      kicker: "DEMO RESERVATION",
      title: "See you on December 25.",
      body: "Your demo reservation is saved for this account in this browser. The display count is local.",
      confirm: "BACK TO NEWS",
      action: () => openScreen("news")
    });
  }

  function postIdFor(button) {
    return button.dataset.postId
      || (button.matches(".community-like-one, .community-save-one") ? "m3lody" : "una-fan01");
  }

  function syncPostActions() {
    const activity = accountActivity();
    $$("[data-like], [data-bookmark]").forEach((button) => {
      const list = button.hasAttribute("data-like") ? activity.likes : activity.bookmarks;
      button.setAttribute("aria-pressed", String(list.includes(postIdFor(button))));
    });
  }

  function togglePostAction(type, postId) {
    if (!isLoggedIn()) {
      requestLogin({ type, postId });
      return;
    }
    const list = accountActivity()[type === "like" ? "likes" : "bookmarks"];
    const index = list.indexOf(postId);
    if (index === -1) list.push(postId);
    else list.splice(index, 1);
    const text = type === "like"
      ? (index === -1 ? "Post liked." : "Like removed.")
      : (index === -1 ? "Saved to your profile." : "Removed from bookmarks.");
    saveState();
    syncPostActions();
    toast(text);
    if (state.activeTab === "profile") renderProfilePage();
    renderMobilePage();
    $(`#mobileMain [data-${type}][data-post-id="${CSS.escape(postId)}"]`)?.focus({ preventScroll: true });
  }

  function showComments(postId) {
    if (!isLoggedIn()) {
      requestLogin({ type: "comment", postId });
      return;
    }
    const postName = postTitle(postId);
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
          return false;
        }
        if (!Array.isArray(state.commentsByPost[postId])) state.commentsByPost[postId] = [];
        state.commentsByPost[postId].push({
          author: state.session.username,
          text,
          createdAt: new Date().toISOString()
        });
        saveState();
        toast("Comment saved to this local demo.");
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
        accountActivity().purchases.push({ name, price, createdAt: new Date().toISOString() });
        saveState();
        if (state.activeTab === "profile") renderProfilePage();
        renderMobilePage();
        toast(`${name} added to your demo orders.`);
      }
    });
  }

  function showPrivateChat(name) {
    if (!isLoggedIn()) {
      requestLogin({ type: "privateChat", name });
      return;
    }
    if (name === "NEW") {
      showDialog({ kicker: "FRIEND CHAT", title: "Choose a friend", confirm: "CLOSE" });
      const list = document.createElement("div");
      list.className = "dialog-friends";
      for (const friend of ["UNA_FAN01", "HIKARI", "LO-FI"]) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.privateChat = friend;
        button.textContent = friend;
        list.append(button);
      }
      $("#dialogBody").append(list);
      list.firstElementChild.focus();
      return;
    }

    const messages = directChatHistory(name);
    showDialog({
      kicker: "LOCAL FRIEND CHAT",
      title: `Chat with ${name}`,
      body: "Messages are saved on this device for the demo.",
      confirm: "SEND",
      action: () => {
        const text = input.value.trim();
        if (!text) {
          input.focus();
          return false;
        }
        messages.push({ from: "user", text, at: new Date().toISOString() });
        saveState();
        showPrivateChat(name);
        return false;
      }
    });
    const body = $("#dialogBody");
    const history = document.createElement("div");
    history.className = "dialog-comments";
    for (const message of messages) {
      const line = document.createElement("p");
      line.textContent = message.text;
      history.append(line);
    }
    const input = document.createElement("input");
    input.className = "dialog-comment-input";
    input.id = "privateChatInput";
    input.maxLength = 300;
    input.placeholder = "TYPE A MESSAGE...";
    input.setAttribute("aria-label", `Message ${name}`);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        $("#dialogConfirm").click();
      }
    });
    const emoji = document.createElement("button");
    emoji.type = "button";
    emoji.className = "demo-inline-button";
    emoji.textContent = "＋ ✨";
    emoji.setAttribute("aria-label", "Insert sparkle emoji");
    emoji.addEventListener("click", () => {
      input.value += "✨";
      input.focus();
    });
    body.append(history, input, emoji);
    history.scrollTop = history.scrollHeight;
    input.focus();
  }

  function syncMusic() {
    const audio = $("#bgmAudio");
    $("#musicIndicator").hidden = audio.paused || Boolean(mvPlayback);
    const playing = !audio.paused && !mvPlayback;
    const mobileMusic = $("#mobileMusicButton");
    mobileMusic.textContent = playing ? "BGM ON" : "BGM OFF";
    $$('[data-action="music"]').forEach((button) => {
      button.setAttribute("aria-pressed", String(playing));
      if (button.closest(".mobile-home-actions")) button.textContent = playing ? "MUSIC ON" : "MUSIC";
    });
  }

  function playBgm() {
    if (!state.bgmEnabled || mvPlayback) return Promise.resolve();
    const audio = $("#bgmAudio");
    audio.volume = state.volume / 100;
    return audio.play();
  }

  function toggleMusic() {
    ambientGestureUsed = true;
    state.bgmEnabled = mvPlayback ? !state.bgmEnabled : $("#bgmAudio").paused;
    if (state.bgmEnabled) {
      playBgm().catch((error) => {
        if (error.name === "AbortError") return;
        if (!state.bgmEnabled) return;
        state.bgmEnabled = false;
        saveState();
        syncMusic();
        toast("The BGM could not play. Tap Music to retry.");
      });
    } else {
      $("#bgmAudio").pause();
    }
    saveState();
    syncMusic();
  }

  function resumeSavedMusicOnGesture(event) {
    if (ambientGestureUsed || event.target.closest('[data-action="music"]')) return;
    ambientGestureUsed = true;
    playBgm().catch(syncMusic);
  }

  function syncVideoPlayback(video) {
    if (!video.paused && !video.ended) {
      mvPlayback = video;
      $("#bgmAudio").pause();
    } else if (mvPlayback === video) {
      mvPlayback = null;
      playBgm().catch(syncMusic);
    }
    syncMusic();
  }

  function startVideo() {
    const video = $("#mvVideo");
    video.classList.add("is-playing");
    $("#mvPlay").classList.add("is-playing");
    $("#mvCloseVideo").classList.add("is-playing");
    video.play().catch(() => {
      toast("The MV could not start. Press Play to retry.");
      resetMvCover();
    });
  }

  function resetMvCover() {
    for (const video of [$("#mvVideo"), $("#mobileMv")].filter(Boolean)) {
      video.pause();
      if (video.readyState) video.currentTime = 0;
      syncVideoPlayback(video);
    }
    $("#mvVideo").classList.remove("is-playing");
    $("#mvPlay").classList.remove("is-playing");
    $("#mvCloseVideo").classList.remove("is-playing");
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
    updateChatStream();
    syncPostActions();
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
    migrateLegacyChat();
    getMemory();
    getChatHistory();
    updateFanCount();
    saveState();
    updateAuthView();
    toast(`Signed in as ${state.session.username}.`);
    const desiredRoute = previousActiveBeforeAuth && previousActiveBeforeAuth !== "auth"
      ? previousActiveBeforeAuth
      : state.lastReturnRoute || "home";
    state.openTabs = state.openTabs.filter((route) => route !== "auth");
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
      if (route === state.activeTab) select.setAttribute("aria-current", "page");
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
    syncMusic();
    $("#mobileAccountButton").textContent = isLoggedIn() ? state.session.username : "LOGIN";
    $$("[data-mobile-nav]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.mobileNav === state.activeTab);
    });
    renderMobileTabs();
  }

  function postTitle(id) {
    if (id === "m3lody") return "M3LODY — No Limit fan post";
    if (id === "una-fan01") return "UNA_FAN01 — una fan art";
    return state.posts.find((post) => post.id === id)?.text || "Local post";
  }

  function showLocalPosts() {
    showDialog({
      kicker: "FAN SPACE", title: "Local posts",
      body: state.posts.length ? "Saved in this browser." : "Posts you add on this device will appear here.",
      confirm: "CLOSE"
    });
    if (!state.posts.length) return;
    const list = document.createElement("div");
    list.className = "dialog-comments";
    for (const post of state.posts) {
      const article = document.createElement("article");
      article.className = "dialog-comment";
      const author = document.createElement("strong");
      author.textContent = post.author || "LOCAL FAN";
      const message = document.createElement("p");
      message.textContent = post.text;
      article.append(author, message);
      list.append(article);
    }
    $("#dialogBody").append(list);
  }

  function publishLocalPost(text) {
    state.posts.unshift({
      id: "user-" + (globalThis.crypto.randomUUID?.() || Date.now()),
      text,
      author: state.session.username,
      authorKey: accountKey(),
      createdAt: new Date().toISOString()
    });
    saveState();
    renderMobilePage();
    if (!isMobileLayout()) showLocalPosts();
    toast("Post saved to this local demo.");
  }

  function mobilePostCard(post) {
    const commentBase = post.likeBase ? 24 : 0;
    const liked = accountActivity().likes.includes(post.id);
    const saved = accountActivity().bookmarks.includes(post.id);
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
          <button type="button" data-comment-post="${escapeHtml(post.id)}">COMMENT ${comments + commentBase}</button>
          <button type="button" data-bookmark data-post-id="${escapeHtml(post.id)}" aria-pressed="${saved}">SAVE</button>
          ${mediaButton}
        </div>
      </article>`;
  }

  function renderMobileHome() {
    return `
      <div class="mobile-page">
        <article class="mobile-card mobile-hero">
          <img class="mobile-hero-art" src="assets/una-home-character.png" alt="UNA virtual idol">
          <canvas class="mobile-hero-art mobile-hero-sprite" id="mobileHomeSprite" width="480" height="756" aria-hidden="true"></canvas>
          <button class="mobile-hero-target" type="button" data-mobile-character aria-label="Interact with UNA"></button>
          <p class="sr-only" id="mobileCharacterStatus" role="status"></p>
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
            <button type="button" data-open="mv">“NO LIMIT” MUSIC VIDEO <span>01</span></button>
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
              <span>DEMO RESERVATION COUNT</span>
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
      ...state.posts.map((post) => ({
        id: post.id,
        name: post.author || "LOCAL FAN",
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
          <p>Sign in to post, comment, like and send a private message.</p>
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
        ${state.communitySideTab === "chat" ? friendsPanel : ""}
        ${posts.map(mobilePostCard).join("")}${composer}
      </div>`;
  }

  function updateShopCategory() {
    const virtual = state.selectedShopCategory === "virtual";
    $("#virtualShopNotice").hidden = !virtual;
    $$(".shop-buy-one, .shop-buy-two").forEach((button) => { button.hidden = virtual; });
    $$("[data-shop-category]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.shopCategory === state.selectedShopCategory));
    });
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
        ${physical ? `<section class="mobile-product-grid">
          <article class="mobile-product">
            <img src="assets/una-shop-collage.jpg" alt="Starlight Totem">
            <div><strong>STARLIGHT TOTEM</strong><span>20$</span><button type="button" data-buy="STARLIGHT TOTEM" data-price="20">BUY</button></div>
          </article>
          <article class="mobile-product">
            <img src="assets/una-mv-poster.jpg" alt="No Limit Poster">
            <div><strong>NO LIMIT POSTER</strong><span>15$</span><button type="button" data-buy="NO LIMIT POSTER" data-price="15">BUY</button></div>
          </article>
        </section>` : '<article class="mobile-card"><p>Virtual merchandise has not been listed yet.</p></article>'}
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
    if (!isLoggedIn()) {
      return `
        <div class="mobile-page">
          <article class="mobile-card">
            <span class="mobile-kicker">PRIVATE CHAT ROOM</span>
            <h1>HIIII UNA</h1>
            <p>Sign in so UNA can keep your conversation and remember only what you choose to share.</p>
            <button class="mobile-cta" type="button" data-account>LOGIN / SIGN UP</button>
          </article>
        </div>`;
    }
    const history = getChatHistory();
    const bubbles = history.map((message) => `
      <div class="mobile-bubble${message.from === "user" ? " is-user" : ""}">${escapeHtml(message.text)}</div>
    `).join("");
    return `
      <div class="mobile-page">
        <article class="mobile-card mobile-chat-card">
          <header class="mobile-chat-head">
            <span class="mobile-avatar"><img src="assets/una-intro-portrait.jpg" alt=""></span>
            <div>
              <strong>UNA</strong>
              <span class="mobile-online"><i></i> LOCAL DEMO</span>
            </div>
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
                <button type="button" id="mobileRequestCode">DEMO CODE</button>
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
          <article><h3>DEMO ORDERS</h3><p>${accountActivity().purchases.length ? accountActivity().purchases.map((item) => `${escapeHtml(item.name)} · ${item.price}$`).join("<br>") : "No purchases yet"}</p></article>
          <article><h3>BOOKMARKS</h3><p>${accountActivity().bookmarks.length ? accountActivity().bookmarks.map((id) => escapeHtml(postTitle(id))).join("<br>") : "No bookmarks yet"}</p></article>
          <article><h3>UNA'S MEMORY</h3>${memoryItems.length ? `<ul>${memoryItems.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>Nothing saved for this account yet.</p>"}</article>
        </div>
      </div>`;
  }

  function renderMobileMv() {
    return `
      <div class="mobile-page">
        <article class="mobile-card">
          <span class="mobile-kicker">UNA CHANNEL · NOW PLAYING</span>
          <h2>“NO LIMIT” MUSIC VIDEO</h2>
          <p>UNA — “NO LIMIT” · BGM pauses while the video plays.</p>
        </article>
        <video class="mobile-mv" id="mobileMv" controls playsinline preload="metadata" poster="assets/screens/mv.jpg">
          <source src="assets/una-no-limit.mp4" type="video/mp4">
        </video>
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
      publishLocalPost(text);
    });

    $("#mobileLanguage")?.addEventListener("change", (event) => {
      state.language = event.target.value;
      $("#languageSelect").value = state.language;
      saveState();
      toast("Language preference saved. This edition is in English.");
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
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        mobileChatForm?.requestSubmit();
      }
    });

    const mobileMv = $("#mobileMv");
    if (mobileMv) bindMvEvents(mobileMv);
    syncMusic();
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
    if (menu) menu.inert = true;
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
    if (/\bforget\b/i.test(text) || text.includes("忘记")) {
      memory.likedSongs = [];
      memory.favColors = [];
      memory.hobbies = [];
    }
    memory.recentTopics = [...new Set([text.slice(0, 60), ...(memory.recentTopics || [])])].slice(0, 6);
    memory.lastInteractionAt = new Date().toISOString();
    return memory;
  }

  function buildUnaReply(text) {
    const memory = getMemory();
    const value = text.toLowerCase();
    if (/\bforget\b/i.test(text) || text.includes("忘记")) return "Okay. I cleared the saved preferences for this demo.";
    const color = memory.favColors?.at(-1);
    const song = memory.likedSongs?.[0];
    if (value.includes("music") || value.includes("song") || text.includes("歌")) {
      return song
        ? `You told me about ${song} before… I put it on my late-night playlist.`
        : "A little song about walking home after midnight. It still needs one good bass line.";
    }
    if (value.includes("concert") || text.includes("演唱会")) {
      return "December 25. The room will change three times. Save your place.";
    }
    if (color && /favorite color|favourite color|喜欢的颜色/i.test(text)) {
      return `${color}… I’ll remember that. Thanks for telling me.`;
    }
    if (/\b(hello|hi|hey)\b/.test(value) || text.includes("你好")) {
      return "Hi. I was wondering when you’d come back online.";
    }
    return "I’m listening. Tell me the part you haven’t said yet.";
  }

  function sendChatMessage(text) {
    const cleanText = text.trim();
    if (!cleanText) return;
    if (!isLoggedIn()) {
      requestLogin({ type: "chat", text: cleanText });
      return;
    }
    const history = getChatHistory();
    const key = accountKey();
    history.push({ from: "user", text: cleanText, at: new Date().toISOString() });
    rememberSharedDetails(cleanText);
    const reply = buildUnaReply(cleanText);
    saveState();
    updateChatStream();
    renderMobilePage();
    updateTypingIndicator(true);
    setTimeout(() => {
      history.push({ from: "una", text: reply, at: new Date().toISOString() });
      saveState();
      if (accountKey() !== key || state.activeTab !== "chat") return;
      const draft = $("#mobileChatInput")?.value;
      const restoreFocus = document.activeElement === $("#mobileChatInput");
      updateChatStream();
      renderMobilePage();
      const input = $("#mobileChatInput");
      if (input) input.value = draft || "";
      if (restoreFocus) input?.focus();
      toast("UNA replied in this local demo.");
    }, 760);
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
      const title = mediaButton.querySelector(".sr-only")?.textContent
        || mediaButton.firstChild.textContent.trim();
      showDialog({
        title, kicker: "UNA CHANNEL", body: "This video has not been released yet.", confirm: "CLOSE"
      });
      return;
    }

    const character = event.target.closest("[data-character], [data-mobile-character]");
    if (character) {
      interactWithUna(character);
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
      togglePostAction("like", postIdFor(like));
      return;
    }

    const bookmark = event.target.closest("[data-bookmark]");
    if (bookmark) {
      togglePostAction("bookmark", postIdFor(bookmark));
      return;
    }

    if (event.target.closest("[data-local-posts]")) {
      showLocalPosts();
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
      updateShopCategory();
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
      updateFanCount();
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
      const input = $(isMobileLayout() ? "#mobileChatInput" : "#chatInput");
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

    if (event.target.closest("[data-view-bookmarks]")) {
      const count = accountActivity().bookmarks.length;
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
        sendButton.textContent = "DEMO CODE";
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
    input.value = "";
    publishLocalPost(text);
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
    $("#mvVideo").volume = state.volume / 100;
    saveState();
  });

  $("#mvPlay").addEventListener("click", startVideo);
  $("#mvCloseVideo").addEventListener("click", resetMvCover);
  function bindMvEvents(video) {
    video.volume = state.volume / 100;
    for (const event of ["playing", "pause", "ended", "error"]) {
      video.addEventListener(event, () => syncVideoPlayback(video));
    }
  }
  bindMvEvents($("#mvVideo"));
  $("#mvVideo").addEventListener("ended", resetMvCover);
  for (const event of ["playing", "pause", "error"]) {
    $("#bgmAudio").addEventListener(event, syncMusic);
  }
  $("#mvVideo").addEventListener("error", () => {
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
    if (action?.() === false) return;
    closeDialog();
  });

  $("#mobileMenuButton").addEventListener("click", () => {
    const panel = $("#mobileMenuPanel");
    const open = !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    panel.inert = !open;
    if (open) $("#mobileMenuClose").focus();
    $("#mobileMenuButton").setAttribute("aria-expanded", String(open));
  });

  $("#mobileMenuClose").addEventListener("click", () => {
    $("#mobileMenuPanel").classList.remove("is-open");
    $("#mobileMenuPanel").setAttribute("aria-hidden", "true");
    $("#mobileMenuPanel").inert = true;
    $("#mobileMenuButton").setAttribute("aria-expanded", "false");
    $("#mobileMenuButton").focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("#mobileMenuPanel").classList.contains("is-open")) {
      $("#mobileMenuClose").click();
      return;
    }
    if (state.activeTab !== "intro" || $("#designDialog").open) return;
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

  window.matchMedia("(max-width: 800px), (max-aspect-ratio: 1/1)").addEventListener("change", () => {
    if (state.activeTab === "mv") resetMvCover();
    updateMobileChrome();
  });

  window.addEventListener("popstate", () => {
    const route = location.hash.slice(1);
    if (!route || Object.hasOwn(SCREENS, route)) activateScreen(route || "home", { updateHistory: false });
  });

  function loadCharacterAction(action) {
    if (!characterImages.has(action.name)) {
      const request = new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = action.file;
      });
      characterImages.set(action.name, request);
      request.catch(() => characterImages.delete(action.name));
    }
    return characterImages.get(action.name);
  }

  async function interactWithUna(trigger) {
    if (characterPlaying) return;
    const action = CHARACTER_ACTIONS[state.hasSeenCharacterGreeting ? 1 : 0];
    const mobile = trigger.hasAttribute("data-mobile-character");
    const canvas = $(mobile ? "#mobileHomeSprite" : "#homeSprite");
    const status = $(mobile ? "#mobileCharacterStatus" : "#characterStatus");
    const context = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    characterPlaying = true;
    trigger.setAttribute("aria-busy", "true");
    try {
      const image = await loadCharacterAction(action);
      if (!trigger.isConnected || state.activeTab !== "home") return;
      function draw(frame) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image,
          (frame % CHARACTER_COLUMNS) * CHARACTER_CELL_WIDTH,
          Math.floor(frame / CHARACTER_COLUMNS) * CHARACTER_CELL_HEIGHT,
          CHARACTER_CELL_WIDTH, CHARACTER_CELL_HEIGHT, 0, 0, canvas.width, canvas.height);
      }
      draw(still ? 13 : 0);
      canvas.classList.add("is-playing");
      canvas.dataset.action = action.name;
      status.textContent = action.name === "wave" ? "UNA is waving." : "UNA is feeling shy.";
      await new Promise((resolve) => {
        if (still) {
          setTimeout(resolve, 1000);
          return;
        }
        let start;
        let last = 0;
        const animate = (now) => {
          start ??= now;
          const frame = Math.floor((now - start) * CHARACTER_FPS / 1000);
          if (frame >= action.frames || !canvas.isConnected || state.activeTab !== "home") {
            resolve();
            return;
          }
          if (frame !== last) draw(frame);
          last = frame;
          requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      });
      state.hasSeenCharacterGreeting = action.name === "wave";
      saveState();
      status.textContent = "UNA returned to idle.";
    } catch {
      toast("The character animation could not load. Tap to try again.");
    } finally {
      canvas.classList.remove("is-playing");
      delete canvas.dataset.action;
      context.clearRect(0, 0, canvas.width, canvas.height);
      trigger.removeAttribute("aria-busy");
      characterPlaying = false;
    }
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
    if (state.activeTab !== "home" && !state.openTabs.includes(state.activeTab)) state.openTabs.push(state.activeTab);
    $("#volumeSlider").value = state.volume;
    $("#bgmAudio").volume = state.volume / 100;
    $("#mvVideo").volume = state.volume / 100;
    $("#languageSelect").value = state.language;
    $("#mvLiveLabel").hidden = true;
    $$("button[data-theme]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.theme === state.theme)));
    $(".shop-physical").classList.toggle("is-selected", state.selectedShopCategory === "physical");
    $(".shop-virtual").classList.toggle("is-selected", state.selectedShopCategory === "virtual");
    $(`.history-${state.selectedNewsItem}`)?.classList.add("is-selected");
    syncPostActions();
    updateShopCategory();
    setAuthMode("signin");
    migrateLegacyChat();
    updateAuthView();
    updateFanCount();
    updateOutfitView();
    updateNewsView();
    updateChatStream();
    $(".community-friends-tab")?.classList.toggle("is-selected", state.communitySideTab === "friends");
    $(".community-chat-tab")?.classList.toggle("is-selected", state.communitySideTab === "chat");
    syncMusic();
    activateScreen(state.activeTab, { addTab: false, updateHistory: false });
    if (isLoggedIn() && getChatHistory().length) $("#chatInput").placeholder = "TYPE A MESSAGE...";
    updateMobileChrome();
    renderMobilePage();
  }

  initialize();
})();
