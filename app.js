(function () {
  const STORAGE_KEY = "habit_planner_2027_v2";
  const THEME_KEY = "habit_planner_2027_theme";
  const YEAR = 2027;

  const MONTHS_TR = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];
  const MONTHS_SHORT_TR = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"
  ];
  const DAYS_TR = [
    "Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"
  ];
  const DAYS_SHORT_MON_TR = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  const MOODS = [
    { id: "great", label: "Harika" },
    { id: "good", label: "İyi" },
    { id: "ok", label: "Normal" },
    { id: "tired", label: "Yorgun" },
    { id: "tough", label: "Zor" }
  ];

  const FREQUENCY_LABELS = {
    daily: "Her gün",
    weekdays: "Hafta içi",
    weekends: "Hafta sonu",
    weekly3: "Haftada 3 gün",
    weekly4: "Haftada 4 gün",
    weekly5: "Haftada 5 gün"
  };

  const PRIORITY_META = {
    high: { label: "Yüksek", cls: "pill-danger", order: 0 },
    medium: { label: "Orta", cls: "pill-warning", order: 1 },
    low: { label: "Düşük", cls: "pill-accent", order: 2 }
  };

  const HABIT_PRESETS = [
    { name: "Sabah 1 bardak su iç", category: "Sağlık", frequency: "daily", type: "check", cue: "Uyanır uyanmaz" },
    { name: "20 dk kitap oku", category: "Gelişim", frequency: "daily", type: "counter", target: 20, unit: "dk", cue: "Uyumadan önce" },
    { name: "2 L su iç", category: "Sağlık", frequency: "daily", type: "counter", target: 8, unit: "bardak", cue: "Gün boyu" },
    { name: "30 dk yürüyüş / spor", category: "Sağlık", frequency: "weekly4", type: "check", cue: "Akşamüstü" },
    { name: "Günlük harcamaları kontrol et", category: "Finans", frequency: "daily", type: "check", cue: "Akşam 21:00" }
  ];

  const CHECK_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  const EDIT_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
  const TRASH_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;
  const PREV_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>`;
  const NEXT_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>`;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatDateKey(y, mZeroBased, d) {
    return y + "-" + pad2(mZeroBased + 1) + "-" + pad2(d);
  }

  function parseDateKey(key) {
    const parts = key.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  }

  function addDays(key, delta) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + delta);
    return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }

  function getMondayOfWeek(key) {
    const dt = parseDateKey(key);
    const day = dt.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    dt.setDate(dt.getDate() + diff);
    return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }

  function getDayOfYear2027(key) {
    const dt = parseDateKey(key);
    const start = new Date(YEAR, 0, 1, 12, 0, 0);
    const diff = Math.round((dt - start) / 86400000) + 1;
    return Math.max(1, Math.min(365, diff));
  }

  function formatReadableDate(key) {
    const dt = parseDateKey(key);
    return dt.getDate() + " " + MONTHS_TR[dt.getMonth()] + " " + dt.getFullYear() + ", " + DAYS_TR[dt.getDay()];
  }

  function formatShortDate(key) {
    if (!key) return "Genel";
    const dt = parseDateKey(key);
    return dt.getDate() + " " + MONTHS_SHORT_TR[dt.getMonth()];
  }

  function getInitialActiveDate() {
    const now = new Date();
    if (now.getFullYear() === YEAR) {
      return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
    }
    return "2027-01-01";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getAll2027DateKeys() {
    const list = [];
    let cur = "2027-01-01";
    for (let i = 0; i < 365; i++) {
      list.push(cur);
      cur = addDays(cur, 1);
    }
    return list;
  }

  const ALL_2027_KEYS = getAll2027DateKeys();

  function createDefaultState() {
    return {
      version: 2,
      habits: [
        { id: "h1", name: "2 L su iç", category: "Sağlık", frequency: "daily", type: "counter", target: 8, unit: "bardak", cue: "Gün boyu" },
        { id: "h2", name: "20 dk kitap oku", category: "Gelişim", frequency: "daily", type: "check", target: 1, unit: "birim", cue: "Akşam ekranı kapatınca" },
        { id: "h3", name: "30 dk hareket / spor", category: "Sağlık", frequency: "weekly4", type: "check", target: 1, unit: "birim", cue: "Haftada 4 gün" },
        { id: "h4", name: "10 dk zihin molası", category: "Zihin", frequency: "weekdays", type: "check", target: 1, unit: "birim", cue: "Öğle arası" }
      ],
      logs: {},
      todos: [
        { id: "t1", title: "2027 için ilk 3 hedefini belirle", priority: "high", category: "Kişisel", date: "2027-01-01", time: "", note: "Hedefler sekmesinden güncelleyebilirsin", done: false },
        { id: "t2", title: "Çalışma masasını ve haftayı düzenle", priority: "medium", category: "Ev", date: "2027-01-01", time: "", note: "", done: false },
        { id: "t3", title: "Okunacak kitap listesi hazırla", priority: "low", category: "Kişisel", date: "", time: "", note: "Genel yapılacaklar örneği", done: false }
      ],
      journal: {},
      updatedAt: 0,
      goals: [
        { id: "g1", title: "2027'de 24 kitap bitir", quarter: "2027 Yılı", category: "Gelişim", current: 0, target: 24, unit: "kitap" },
        { id: "g2", title: "Düzenli spor rutini", quarter: "Q1 (Oca-Mar)", category: "Sağlık", current: 0, target: 48, unit: "antrenman" },
        { id: "g3", title: "Acil durum birikimi", quarter: "2027 Yılı", category: "Finans", current: 0, target: 100, unit: "%" }
      ]
    };
  }

  function normalizeState(parsed) {
    const def = createDefaultState();
    if (!parsed || typeof parsed !== "object") return def;
    const journal = parsed.journal || {};
    if (parsed.notes && !parsed.journal) {
      for (const dk of Object.keys(parsed.notes)) {
        const n = parsed.notes[dk];
        journal[dk] = {
          mood: n.mood || "",
          energy: 0,
          title: "",
          gratitude: ["", "", ""],
          text: n.text || "",
          updatedAt: ""
        };
      }
    }
    return {
      version: 2,
      updatedAt: Number(parsed.updatedAt) || 0,
      habits: Array.isArray(parsed.habits) ? parsed.habits : def.habits,
      logs: parsed.logs || {},
      todos: Array.isArray(parsed.todos) ? parsed.todos : [],
      journal,
      goals: Array.isArray(parsed.goals) ? parsed.goals : []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("habit_planner_2027_v1");
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      return createDefaultState();
    }
  }

  const GIST_CFG_KEY = "habit_planner_2027_gist_cfg";
  const GIST_FILENAME = "planner-2027.json";

  function loadGistCfg() {
    try {
      const raw = localStorage.getItem(GIST_CFG_KEY);
      if (!raw) return { token: "", gistId: "" };
      const p = JSON.parse(raw);
      return { token: p.token || "", gistId: p.gistId || "" };
    } catch (e) {
      return { token: "", gistId: "" };
    }
  }

  function saveGistCfg(cfg) {
    try {
      localStorage.setItem(GIST_CFG_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function getInitialTabFromUrl() {
    try {
      const t = new URLSearchParams(window.location.search).get("tab");
      if (["today", "todos", "journal", "week", "year"].includes(t)) return t;
    } catch (e) {}
    return "today";
  }

  let state = loadState();
  let gistCfg = loadGistCfg();
  let currentTab = getInitialTabFromUrl();
  let activeDate = getInitialActiveDate();
  let activeWeekStart = getMondayOfWeek(activeDate);
  let todoFilter = "today";
  let todoSearch = "";
  let journalSearch = "";
  let yearSubTab = "heatmap";
  let yearFilterHabitId = "all";
  let selectedHeatmapDate = activeDate;
  let syncTimer = null;
  let syncStatus = gistCfg.token && gistCfg.gistId ? "ready" : "off";

  function updateSyncPillUi() {
    const label = document.getElementById("sync-pill-label");
    const badge = document.getElementById("gist-status-badge");
    const disBtn = document.getElementById("btn-disconnect-gist");
    const copyWidgetBtn = document.getElementById("btn-copy-widget-setup");
    const configured = Boolean(gistCfg.token && gistCfg.gistId);

    if (disBtn) disBtn.classList.toggle("hidden", !configured);
    if (copyWidgetBtn) copyWidgetBtn.classList.toggle("hidden", !configured);

    if (!configured) {
      if (label) label.textContent = "Bulut Eşitle";
      if (badge) { badge.textContent = "Bağlı değil"; badge.className = "pill"; }
      return;
    }
    if (syncStatus === "syncing") {
      if (label) label.textContent = "Eşitleniyor...";
      if (badge) { badge.textContent = "Eşitleniyor..."; badge.className = "pill pill-warning"; }
    } else if (syncStatus === "error") {
      if (label) label.textContent = "Eşitleme Hatası";
      if (badge) { badge.textContent = "Hata"; badge.className = "pill pill-danger"; }
    } else {
      if (label) label.textContent = "Senkron ✓";
      if (badge) { badge.textContent = "Bağlı ✓"; badge.className = "pill pill-success"; }
    }
  }

  async function pushToGist() {
    if (!gistCfg.token || !gistCfg.gistId) return false;
    syncStatus = "syncing";
    updateSyncPillUi();
    try {
      const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistCfg.gistId)}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${gistCfg.token}`,
          "Accept": "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          files: {
            [GIST_FILENAME]: { content: JSON.stringify(state, null, 2) }
          }
        })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      syncStatus = "ready";
      updateSyncPillUi();
      return true;
    } catch (e) {
      syncStatus = "error";
      updateSyncPillUi();
      return false;
    }
  }

  async function pullAndMergeGist(quiet) {
    if (!gistCfg.token || !gistCfg.gistId) return false;
    syncStatus = "syncing";
    updateSyncPillUi();
    try {
      const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistCfg.gistId)}?_t=${Date.now()}`, {
        cache: "no-store",
        headers: {
          "Authorization": `Bearer ${gistCfg.token}`,
          "Accept": "application/vnd.github+json"
        }
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const file = data.files && data.files[GIST_FILENAME];
      if (file && file.content) {
        const remote = normalizeState(JSON.parse(file.content));
        if (remote.updatedAt > (state.updatedAt || 0)) {
          state = remote;
          saveState(true);
          render();
          if (!quiet) showToast("Buluttan güncel veriler alındı");
        } else if ((state.updatedAt || 0) > remote.updatedAt) {
          await pushToGist();
        }
      } else {
        await pushToGist();
      }
      syncStatus = "ready";
      updateSyncPillUi();
      return true;
    } catch (e) {
      syncStatus = "error";
      updateSyncPillUi();
      if (!quiet) showToast("Gist bağlantısı başarısız (token/ID kontrol et)");
      return false;
    }
  }

  function saveState(skipRemote) {
    if (!skipRemote) {
      state.updatedAt = Date.now();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("Depolama alanı dolu olabilir.");
    }
    if (!skipRemote && gistCfg.token && gistCfg.gistId) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => { pushToGist(); }, 1100);
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.classList.remove("show");
    }, 2400);
  }

  // Theme management
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", theme === "light" ? "#e7f1f5" : "#09131d");
    const sun = document.getElementById("icon-sun");
    const moon = document.getElementById("icon-moon");
    if (sun && moon) {
      if (theme === "light") {
        sun.classList.add("hidden");
        moon.classList.remove("hidden");
      } else {
        sun.classList.remove("hidden");
        moon.classList.add("hidden");
      }
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }

  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem(THEME_KEY) || "dark";
    } catch (e) {}
    applyTheme(saved);
  }

  // Habit helpers
  function isHabitScheduledOnDate(habit, dateKey) {
    const dt = parseDateKey(dateKey);
    const dow = dt.getDay();
    if (habit.frequency === "weekdays") return dow >= 1 && dow <= 5;
    if (habit.frequency === "weekends") return dow === 0 || dow === 6;
    return true;
  }

  function isWeeklyQuotaHabit(habit) {
    return habit.frequency === "weekly3" || habit.frequency === "weekly4" || habit.frequency === "weekly5";
  }

  function getWeeklyTargetCount(habit) {
    if (habit.frequency === "weekly3") return 3;
    if (habit.frequency === "weekly4") return 4;
    if (habit.frequency === "weekly5") return 5;
    if (habit.frequency === "weekdays") return 5;
    if (habit.frequency === "weekends") return 2;
    return 7;
  }

  function getLogValue(dateKey, habitId) {
    return (state.logs[dateKey] && state.logs[dateKey][habitId]) || 0;
  }

  function isHabitDoneOnDate(habit, dateKey) {
    const val = getLogValue(dateKey, habit.id);
    const target = habit.type === "counter" ? Math.max(1, Number(habit.target) || 1) : 1;
    return val >= target;
  }

  function setLogValue(dateKey, habitId, value) {
    if (!state.logs[dateKey]) state.logs[dateKey] = {};
    if (value <= 0) {
      delete state.logs[dateKey][habitId];
      if (Object.keys(state.logs[dateKey]).length === 0) delete state.logs[dateKey];
    } else {
      state.logs[dateKey][habitId] = value;
    }
    saveState();
  }

  function toggleHabit(habit, dateKey) {
    const target = habit.type === "counter" ? Math.max(1, Number(habit.target) || 1) : 1;
    const done = isHabitDoneOnDate(habit, dateKey);
    setLogValue(dateKey, habit.id, done ? 0 : target);
    render();
  }

  function incrementHabit(habit, dateKey, delta) {
    const next = Math.max(0, getLogValue(dateKey, habit.id) + delta);
    setLogValue(dateKey, habit.id, next);
    render();
  }

  function getWeekDoneCount(habit, weekStartKey) {
    let count = 0;
    for (let i = 0; i < 7; i++) {
      if (isHabitDoneOnDate(habit, addDays(weekStartKey, i))) count++;
    }
    return count;
  }

  function getHabitStreak(habit, refDateKey) {
    if (isWeeklyQuotaHabit(habit)) {
      const target = getWeeklyTargetCount(habit);
      let ws = getMondayOfWeek(refDateKey);
      let streak = 0;
      if (getWeekDoneCount(habit, ws) >= target) {
        streak++;
      }
      ws = addDays(ws, -7);
      for (let i = 0; i < 54; i++) {
        if (ws < "2026-12-28") break;
        if (getWeekDoneCount(habit, ws) >= target) {
          streak++;
          ws = addDays(ws, -7);
        } else {
          break;
        }
      }
      return { count: streak, unit: "hafta" };
    }

    let cursor = refDateKey;
    let streak = 0;
    if (isHabitScheduledOnDate(habit, cursor) && !isHabitDoneOnDate(habit, cursor)) {
      cursor = addDays(cursor, -1);
    }
    for (let i = 0; i < 366; i++) {
      if (cursor < "2027-01-01") break;
      if (!isHabitScheduledOnDate(habit, cursor)) {
        cursor = addDays(cursor, -1);
        continue;
      }
      if (isHabitDoneOnDate(habit, cursor)) {
        streak++;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }
    return { count: streak, unit: "gün" };
  }

  function getDaySummary(dateKey) {
    if (state.habits.length === 0) return { done: 0, total: 0, pct: 0 };
    let total = 0;
    let done = 0;
    for (const h of state.habits) {
      const sch = isHabitScheduledOnDate(h, dateKey);
      const comp = isHabitDoneOnDate(h, dateKey);
      if (sch || comp) {
        total++;
        if (comp) done++;
      }
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, pct };
  }

  // Todo helpers
  function getTodosForDate(dateKey) {
    return state.todos
      .filter((t) => t.date === dateKey)
      .sort(sortTodos);
  }

  function sortTodos(a, b) {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const pa = (PRIORITY_META[a.priority] || PRIORITY_META.medium).order;
    const pb = (PRIORITY_META[b.priority] || PRIORITY_META.medium).order;
    if (pa !== pb) return pa - pb;
    return (a.time || "99:99").localeCompare(b.time || "99:99");
  }

  // Journal helpers
  function getJournalEntry(dateKey) {
    const e = state.journal[dateKey];
    if (!e) return { mood: "", energy: 0, title: "", gratitude: ["", "", ""], text: "", updatedAt: "" };
    return {
      mood: e.mood || "",
      energy: Number(e.energy) || 0,
      title: e.title || "",
      gratitude: Array.isArray(e.gratitude) ? [e.gratitude[0] || "", e.gratitude[1] || "", e.gratitude[2] || ""] : ["", "", ""],
      text: e.text || "",
      updatedAt: e.updatedAt || ""
    };
  }

  function hasJournalContent(entry) {
    if (!entry) return false;
    return Boolean(
      (entry.title && entry.title.trim()) ||
      (entry.text && entry.text.trim()) ||
      entry.mood ||
      entry.energy > 0 ||
      (entry.gratitude && entry.gratitude.some((g) => g && g.trim()))
    );
  }

  function saveJournalField(dateKey, patch) {
    const cur = getJournalEntry(dateKey);
    const updated = { ...cur, ...patch, updatedAt: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) };
    if (!hasJournalContent(updated)) {
      delete state.journal[dateKey];
    } else {
      state.journal[dateKey] = updated;
    }
    saveState();
    const statusEl = document.getElementById("journal-save-status");
    if (statusEl) {
      statusEl.textContent = updated.updatedAt ? `Kaydedildi (${updated.updatedAt})` : "Otomatik kaydedilir";
    }
  }

  // Date Navigator Snippet
  function renderDateNavigatorHtml(subtitleText) {
    const isFirst = activeDate <= "2027-01-01";
    const isLast = activeDate >= "2027-12-31";
    return `
      <div class="row-between">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:nowrap; min-width:0;">
          <button id="btn-prev-day" type="button" class="glass-btn glass-btn-icon" style="flex-shrink:0;" ${isFirst ? "disabled" : ""} aria-label="Önceki Gün">${PREV_SVG}</button>
          <div style="min-width:0;">
            <div style="font-size:15px; font-weight:650;">${escapeHtml(formatReadableDate(activeDate))}</div>
            ${subtitleText ? `<div class="sec-sub">${escapeHtml(subtitleText)}</div>` : ""}
          </div>
          <button id="btn-next-day" type="button" class="glass-btn glass-btn-icon" style="flex-shrink:0;" ${isLast ? "disabled" : ""} aria-label="Sonraki Gün">${NEXT_SVG}</button>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <input id="date-jump-input" class="glass-input" type="date" min="2027-01-01" max="2027-12-31" value="${activeDate}" style="width:auto; padding:6px 10px; font-size:12px;" />
          <button id="btn-today-jump" type="button" class="glass-btn glass-btn-sm">Bugün</button>
        </div>
      </div>
    `;
  }

  function renderHabitCardHtml(h, dateKey) {
    const done = isHabitDoneOnDate(h, dateKey);
    const val = getLogValue(dateKey, h.id);
    const target = h.type === "counter" ? Math.max(1, Number(h.target) || 1) : 1;
    const scheduled = isHabitScheduledOnDate(h, dateKey);
    const streak = getHabitStreak(h, dateKey);
    const ws = getMondayOfWeek(dateKey);
    const weeklyDone = isWeeklyQuotaHabit(h) ? getWeekDoneCount(h, ws) : 0;
    const weeklyTarget = getWeeklyTargetCount(h);

    return `
      <div class="glass-subcard item-row" style="opacity: ${done ? "0.86" : "1"};">
        <div class="item-left">
          <button type="button" data-toggle-habit="${escapeHtml(h.id)}" class="glass-check ${done ? "checked" : ""}" aria-label="${escapeHtml(h.name)}">
            ${done ? CHECK_SVG : ""}
          </button>
          <div style="min-width:0; flex:1;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
              <span class="item-title ${done ? "done" : ""}">${escapeHtml(h.name)}</span>
              <span class="pill">${escapeHtml(h.category)}</span>
              ${!scheduled ? `<span class="pill pill-warning">Dinlenme günü</span>` : ""}
            </div>
            <div class="item-meta">
              <span>${escapeHtml(FREQUENCY_LABELS[h.frequency] || "Her gün")}</span>
              ${isWeeklyQuotaHabit(h) ? `<span class="tabular-nums ${weeklyDone >= weeklyTarget ? "pill pill-success" : ""}">Hafta: ${weeklyDone}/${weeklyTarget}</span>` : ""}
              ${streak.count > 0 ? `<span class="tabular-nums" style="color:var(--accent); font-weight:600;">Seri: ${streak.count} ${streak.unit}</span>` : ""}
              ${h.cue ? `<span>İpucu: ${escapeHtml(h.cue)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="item-actions">
          ${h.type === "counter" ? `
            <div class="counter-group">
              <button type="button" data-inc-habit="${escapeHtml(h.id)}" data-delta="-1" class="glass-btn glass-btn-icon glass-btn-sm" style="width:28px; height:28px;">−</button>
              <span class="counter-readout tabular-nums">${val}/${target} ${escapeHtml(h.unit || "")}</span>
              <button type="button" data-inc-habit="${escapeHtml(h.id)}" data-delta="1" class="glass-btn glass-btn-icon glass-btn-sm" style="width:28px; height:28px;">+</button>
            </div>
          ` : ""}
          <button type="button" data-edit-habit="${escapeHtml(h.id)}" class="glass-btn glass-btn-icon glass-btn-sm" title="Düzenle" aria-label="Düzenle">${EDIT_SVG}</button>
        </div>
      </div>
    `;
  }

  function renderTodoCardHtml(t, showDateBadge) {
    const pm = PRIORITY_META[t.priority] || PRIORITY_META.medium;
    return `
      <div class="glass-subcard item-row" style="opacity: ${t.done ? "0.78" : "1"};">
        <div class="item-left">
          <button type="button" data-toggle-todo="${escapeHtml(t.id)}" class="glass-check ${t.done ? "checked" : ""}" aria-label="${escapeHtml(t.title)}">
            ${t.done ? CHECK_SVG : ""}
          </button>
          <div style="min-width:0; flex:1;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
              <span class="item-title ${t.done ? "done" : ""}">${escapeHtml(t.title)}</span>
              <span class="pill ${pm.cls}">${pm.label}</span>
              <span class="pill">${escapeHtml(t.category || "Kişisel")}</span>
            </div>
            <div class="item-meta">
              ${showDateBadge ? `<span>${t.date ? formatShortDate(t.date) : "Genel liste"}</span>` : ""}
              ${t.time ? `<span class="tabular-nums">Saat ${escapeHtml(t.time)}</span>` : ""}
              ${t.note ? `<span>${escapeHtml(t.note)}</span>` : ""}
            </div>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" data-edit-todo="${escapeHtml(t.id)}" class="glass-btn glass-btn-icon glass-btn-sm" title="Düzenle">${EDIT_SVG}</button>
          <button type="button" data-quick-del-todo="${escapeHtml(t.id)}" class="glass-btn glass-btn-icon glass-btn-sm glass-btn-danger" title="Sil">${TRASH_SVG}</button>
        </div>
      </div>
    `;
  }

  // ================= VIEW: TODAY =================
  function renderTodayView() {
    const summary = getDaySummary(activeDate);
    const dayTodos = getTodosForDate(activeDate);
    const doneTodos = dayTodos.filter((t) => t.done).length;
    const entry = getJournalEntry(activeDate);
    const journalReady = hasJournalContent(entry);

    const sortedHabits = [...state.habits].sort((a, b) => {
      const aSch = isHabitScheduledOnDate(a, activeDate) ? 0 : 1;
      const bSch = isHabitScheduledOnDate(b, activeDate) ? 0 : 1;
      if (aSch !== bSch) return aSch - bSch;
      return (isHabitDoneOnDate(a, activeDate) ? 1 : 0) - (isHabitDoneOnDate(b, activeDate) ? 1 : 0);
    });

    return `
      <section class="glass-card card-pad stack">
        ${renderDateNavigatorHtml("Günün genel özeti ve hızlı takip")}
        <div class="grid-3">
          <div class="glass-subcard" style="padding:11px 12px;">
            <div style="font-size:12px; color:var(--text-muted);">Alışkanlık</div>
            <div class="tabular-nums" style="font-size:17px; font-weight:650; margin-top:2px;">%${summary.pct}</div>
            <div class="tabular-nums" style="font-size:12px; color:var(--text-muted);">${summary.done}/${summary.total}</div>
          </div>
          <div class="glass-subcard" style="padding:11px 12px;">
            <div style="font-size:12px; color:var(--text-muted);">Yapılacaklar</div>
            <div class="tabular-nums" style="font-size:17px; font-weight:650; margin-top:2px;">${doneTodos}/${dayTodos.length}</div>
            <div style="font-size:12px; color:var(--text-muted);">bugünkü görev</div>
          </div>
          <div class="glass-subcard" style="padding:11px 12px;">
            <div style="font-size:12px; color:var(--text-muted);">Günlük</div>
            <div style="font-size:15px; font-weight:650; margin-top:4px; color:${journalReady ? "var(--success)" : "var(--text-muted)"};">
              ${journalReady ? "Yazıldı" : "Bekliyor"}
            </div>
            <div style="font-size:12px; color:var(--text-muted);">${entry.mood ? MOODS.find(m => m.id === entry.mood)?.label || "" : "Not ekle"}</div>
          </div>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${summary.pct}%;"></div>
        </div>
      </section>

      <!-- Habits -->
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div>
            <h2 class="sec-title">Alışkanlıklar</h2>
            <p class="sec-sub">Zinciri kırmadan adım adım ilerle</p>
          </div>
          <button id="today-add-habit" type="button" class="glass-btn glass-btn-sm glass-btn-primary">+ Ekle</button>
        </div>

        ${sortedHabits.length === 0 ? `
          <div class="glass-subcard card-pad stack" style="text-align:center;">
            <div style="font-size:13px; font-weight:500;">Başlamak için hazır şablonlardan seçebilirsin</div>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px;">
              ${HABIT_PRESETS.map((p, idx) => `<button type="button" data-preset-idx="${idx}" class="glass-btn glass-btn-sm">+ ${escapeHtml(p.name)}</button>`).join("")}
            </div>
          </div>
        ` : `<div class="stack" style="gap:10px;">${sortedHabits.map((h) => renderHabitCardHtml(h, activeDate)).join("")}</div>`}
      </section>

      <!-- Today's To-Dos -->
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div>
            <h2 class="sec-title">Bugünün Yapılacakları</h2>
            <p class="sec-sub">Günün görevlerini buradan hızlıca ekle ve işaretle</p>
          </div>
          <button id="btn-go-todos" type="button" class="glass-btn glass-btn-sm">Tümünü Gör →</button>
        </div>

        <form id="today-quick-todo-form" style="display:flex; gap:8px;">
          <input id="today-quick-todo-input" class="glass-input" type="text" maxlength="100" placeholder="Bugün yapılacak bir iş ekle..." />
          <button type="submit" class="glass-btn glass-btn-primary" style="flex-shrink:0;">Ekle</button>
        </form>

        ${dayTodos.length === 0 ? `
          <div class="glass-subcard" style="padding:14px; text-align:center; font-size:12px; color:var(--text-muted);">
            Bu gün için eklenmiş görev yok. Yukarıdan hemen ekleyebilirsin.
          </div>
        ` : `<div class="stack" style="gap:8px;">${dayTodos.map((t) => renderTodoCardHtml(t, false)).join("")}</div>`}
      </section>

      <!-- Daily Journal Preview -->
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div>
            <h2 class="sec-title">Günün Günlüğü</h2>
            <p class="sec-sub">Modunu seç, günün öne çıkan anını kaydet</p>
          </div>
          <button id="btn-go-journal" type="button" class="glass-btn glass-btn-sm glass-btn-primary">
            ${journalReady ? "Günlüğü Düzenle →" : "Günlük Yaz →"}
          </button>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${MOODS.map((m) => `
            <button type="button" data-quick-mood="${m.id}" class="glass-btn glass-btn-sm ${entry.mood === m.id ? "glass-btn-primary" : ""}">
              ${m.label}
            </button>
          `).join("")}
        </div>

        ${entry.title || entry.text ? `
          <div class="glass-subcard" style="padding:12px 14px;">
            ${entry.title ? `<div style="font-size:13px; font-weight:600; margin-bottom:4px;">${escapeHtml(entry.title)}</div>` : ""}
            ${entry.text ? `<div style="font-size:12.5px; color:var(--text-muted); white-space:pre-line;">${escapeHtml(entry.text.slice(0, 240))}${entry.text.length > 240 ? "..." : ""}</div>` : ""}
          </div>
        ` : ""}
      </section>
    `;
  }

  // ================= VIEW: TODOS =================
  function renderTodosView() {
    const q = todoSearch.trim().toLowerCase();
    let list = [...state.todos];

    if (todoFilter === "today") {
      list = list.filter((t) => t.date === activeDate);
    } else if (todoFilter === "general") {
      list = list.filter((t) => !t.date);
    } else if (todoFilter === "done") {
      list = list.filter((t) => t.done);
    }

    if (q) {
      list = list.filter((t) =>
        t.title.toLowerCase().includes(q) ||
        (t.note && t.note.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q))
      );
    }

    list.sort(sortTodos);

    const todayPendingCount = state.todos.filter((t) => t.date === activeDate && !t.done).length;
    const totalPending = state.todos.filter((t) => !t.done).length;
    const totalDone = state.todos.filter((t) => t.done).length;

    return `
      <section class="glass-card card-pad stack">
        ${renderDateNavigatorHtml(`Bekleyen ${totalPending} görev • Tamamlanan ${totalDone} görev`)}
      </section>

      <!-- Quick Add Todo -->
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <h2 class="sec-title">Yeni Yapılacak Ekle</h2>
          <button id="btn-open-todo-detailed" type="button" class="glass-btn glass-btn-sm">Detaylı Ekle</button>
        </div>
        <form id="todos-add-form" class="stack" style="gap:10px;">
          <input id="todos-add-title" class="glass-input" type="text" required maxlength="100" placeholder="Ne yapılması gerekiyor?" />
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <select id="todos-add-priority" class="glass-select" style="width:auto; min-width:120px;">
              <option value="medium">Orta Öncelik</option>
              <option value="high">Yüksek Öncelik</option>
              <option value="low">Düşük Öncelik</option>
            </select>
            <select id="todos-add-scope" class="glass-select" style="width:auto; min-width:140px;">
              <option value="date">${escapeHtml(formatShortDate(activeDate))} için</option>
              <option value="general">Genel (Tarihsiz)</option>
            </select>
            <select id="todos-add-cat" class="glass-select" style="width:auto; min-width:120px;">
              <option value="Kişisel">Kişisel</option>
              <option value="İş">İş / Okul</option>
              <option value="Sağlık">Sağlık</option>
              <option value="Ev">Ev &amp; Düzen</option>
              <option value="Finans">Finans</option>
              <option value="Alışveriş">Alışveriş</option>
            </select>
            <button type="submit" class="glass-btn glass-btn-primary" style="margin-left:auto;">+ Görev Ekle</button>
          </div>
        </form>
      </section>

      <!-- Filters & List -->
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <button type="button" data-todo-filter="today" class="glass-btn glass-btn-sm ${todoFilter === "today" ? "glass-btn-primary" : ""}">Seçili Gün (${escapeHtml(formatShortDate(activeDate))})</button>
            <button type="button" data-todo-filter="all" class="glass-btn glass-btn-sm ${todoFilter === "all" ? "glass-btn-primary" : ""}">Tümü</button>
            <button type="button" data-todo-filter="general" class="glass-btn glass-btn-sm ${todoFilter === "general" ? "glass-btn-primary" : ""}">Genel Liste</button>
            <button type="button" data-todo-filter="done" class="glass-btn glass-btn-sm ${todoFilter === "done" ? "glass-btn-primary" : ""}">Tamamlananlar</button>
          </div>

          ${todoFilter === "today" && todayPendingCount > 0 && activeDate < "2027-12-31" ? `
            <button id="btn-carry-tomorrow" type="button" class="glass-btn glass-btn-sm">
              Kalanları Yarına Aktar (${todayPendingCount})
            </button>
          ` : ""}
        </div>

        <input id="todos-search-input" class="glass-input" type="search" value="${escapeHtml(todoSearch)}" placeholder="Görevlerde ara..." />

        ${list.length === 0 ? `
          <div class="glass-subcard" style="padding:20px; text-align:center; font-size:13px; color:var(--text-muted);">
            Bu görünümde gösterilecek görev bulunamadı.
          </div>
        ` : `<div class="stack" style="gap:8px;">${list.map((t) => renderTodoCardHtml(t, todoFilter !== "today")).join("")}</div>`}
      </section>
    `;
  }

  // ================= VIEW: JOURNAL =================
  function renderJournalView() {
    const entry = getJournalEntry(activeDate);
    const allEntryKeys = Object.keys(state.journal)
      .filter((dk) => hasJournalContent(state.journal[dk]))
      .sort((a, b) => b.localeCompare(a));

    const jq = journalSearch.trim().toLowerCase();
    const filteredKeys = jq
      ? allEntryKeys.filter((dk) => {
          const e = getJournalEntry(dk);
          return (
            dk.includes(jq) ||
            formatReadableDate(dk).toLowerCase().includes(jq) ||
            e.title.toLowerCase().includes(jq) ||
            e.text.toLowerCase().includes(jq) ||
            e.gratitude.some((g) => g.toLowerCase().includes(jq))
          );
        })
      : allEntryKeys;

    return `
      <section class="glass-card card-pad stack">
        ${renderDateNavigatorHtml("2027 kişisel günlüğün • Yazdıkların anında kaydedilir")}
      </section>

      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div class="stack" style="gap:6px;">
            <span class="field-label" style="margin:0;">Ruh Halin</span>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${MOODS.map((m) => `
                <button type="button" data-journal-mood="${m.id}" class="glass-btn glass-btn-sm ${entry.mood === m.id ? "glass-btn-primary" : ""}">
                  ${m.label}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="stack" style="gap:6px;">
            <span class="field-label" style="margin:0;">Enerji Seviyesi (1–5)</span>
            <div style="display:flex; gap:6px;">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button type="button" data-journal-energy="${n}" class="glass-btn glass-btn-icon glass-btn-sm tabular-nums ${entry.energy === n ? "glass-btn-primary" : ""}">
                  ${n}
                </button>
              `).join("")}
            </div>
          </div>
        </div>

        <div>
          <label for="journal-title-input" class="field-label">Günün Başlığı / Öne Çıkan An</label>
          <input id="journal-title-input" class="glass-input" type="text" maxlength="100" value="${escapeHtml(entry.title)}" placeholder="Bugünü tek cümleyle nasıl özetlersin?" />
        </div>

        <div class="stack" style="gap:8px;">
          <span class="field-label" style="margin:0;">Bugün İyi Giden 3 Şey / Şükür</span>
          <div class="grid-3" style="grid-template-columns: 1fr;">
            ${[0, 1, 2].map((idx) => `
              <input data-gratitude-idx="${idx}" class="glass-input journal-gratitude-input" type="text" maxlength="120" value="${escapeHtml(entry.gratitude[idx] || "")}" placeholder="${idx + 1}. iyi giden şey..." />
            `).join("")}
          </div>
        </div>

        <div>
          <div class="row-between" style="margin-bottom:6px;">
            <label for="journal-text-input" class="field-label" style="margin:0;">Günlük Sayfam</label>
            <span id="journal-save-status" style="font-size:12px; color:var(--text-muted);">
              ${entry.updatedAt ? `Son kayıt: ${escapeHtml(entry.updatedAt)}` : "Otomatik kaydedilir"}
            </span>
          </div>
          <textarea id="journal-text-input" class="glass-textarea" rows="7" placeholder="Bugün neler hissettin, neler öğrendin, yarın için ne planlıyorsun?">${escapeHtml(entry.text)}</textarea>
        </div>
      </section>

      <!-- Journal Archive -->
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div>
            <h2 class="sec-title">2027 Günlük Arşivi (${allEntryKeys.length})</h2>
            <p class="sec-sub">Geçmiş günlere tıklayarak okuyabilir veya düzenleyebilirsin</p>
          </div>
        </div>

        <input id="journal-search-input" class="glass-input" type="search" value="${escapeHtml(journalSearch)}" placeholder="Günlüklerinde kelime veya tarih ara..." />

        ${filteredKeys.length === 0 ? `
          <div class="glass-subcard" style="padding:18px; text-align:center; font-size:12px; color:var(--text-muted);">
            Henüz kayıtlı günlük bulunmuyor.
          </div>
        ` : `
          <div class="stack" style="gap:8px;">
            ${filteredKeys.slice(0, 30).map((dk) => {
              const e = getJournalEntry(dk);
              const moodLabel = MOODS.find((m) => m.id === e.mood)?.label;
              const isCur = dk === activeDate;
              return `
                <button type="button" data-open-journal-date="${dk}" class="glass-subcard journal-entry-card" style="${isCur ? "border-color: var(--accent);" : ""}">
                  <div class="row-between" style="margin-bottom:4px;">
                    <span style="font-size:13px; font-weight:600; color:var(--text);">${escapeHtml(formatReadableDate(dk))}</span>
                    <div style="display:flex; gap:6px;">
                      ${moodLabel ? `<span class="pill pill-accent">${escapeHtml(moodLabel)}</span>` : ""}
                      ${e.energy ? `<span class="pill tabular-nums">Enerji ${e.energy}/5</span>` : ""}
                    </div>
                  </div>
                  ${e.title ? `<div style="font-size:13px; font-weight:500; color:var(--text); margin-bottom:2px;">${escapeHtml(e.title)}</div>` : ""}
                  ${e.text ? `<div style="font-size:12px; color:var(--text-muted);">${escapeHtml(e.text.slice(0, 140))}${e.text.length > 140 ? "..." : ""}</div>` : ""}
                </button>
              `;
            }).join("")}
          </div>
        `}
      </section>
    `;
  }

  // ================= VIEW: WEEK =================
  function renderWeekView() {
    const weekDays = [];
    for (let i = 0; i < 7; i++) weekDays.push(addDays(activeWeekStart, i));
    const sDt = parseDateKey(weekDays[0]);
    const eDt = parseDateKey(weekDays[6]);
    const rangeLabel = `${sDt.getDate()} ${MONTHS_SHORT_TR[sDt.getMonth()]} – ${eDt.getDate()} ${MONTHS_SHORT_TR[eDt.getMonth()]} ${eDt.getFullYear()}`;

    const rowsHtml = state.habits.length === 0
      ? `<tr><td colspan="9" style="padding:24px; color:var(--text-muted);">Henüz alışkanlık eklenmedi.</td></tr>`
      : state.habits.map((h) => {
          const doneInWeek = getWeekDoneCount(h, activeWeekStart);
          const targetInWeek = getWeeklyTargetCount(h);
          const goalMet = doneInWeek >= targetInWeek;
          return `
            <tr>
              <td>
                <div style="font-size:13px; font-weight:500;">${escapeHtml(h.name)}</div>
                <div style="font-size:12px; color:var(--text-muted);">${escapeHtml(FREQUENCY_LABELS[h.frequency] || "Her gün")}</div>
              </td>
              ${weekDays.map((dk) => {
                const in2027 = dk.startsWith("2027-");
                const done = isHabitDoneOnDate(h, dk);
                const sch = isHabitScheduledOnDate(h, dk);
                return `
                  <td class="${dk === activeDate ? "col-selected" : ""}">
                    <button type="button" data-week-toggle="${escapeHtml(h.id)}" data-date="${dk}" ${!in2027 ? "disabled" : ""}
                      class="glass-check ${done ? "checked" : ""}"
                      style="margin:0 auto; width:32px; height:32px; ${!sch && !done ? "border-style:dashed; opacity:0.6;" : ""}"
                      title="${escapeHtml(formatReadableDate(dk))}">
                      ${done ? CHECK_SVG : ""}
                    </button>
                  </td>
                `;
              }).join("")}
              <td style="text-align:right; padding-right:8px;">
                <span class="pill tabular-nums ${goalMet ? "pill-success" : ""}">${doneInWeek}/${targetInWeek}</span>
              </td>
            </tr>
          `;
        }).join("");

    // Weekly todos count
    const weekTodos = state.todos.filter((t) => weekDays.includes(t.date));
    const weekTodosDone = weekTodos.filter((t) => t.done).length;

    return `
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div style="display:flex; align-items:center; gap:8px;">
            <button id="btn-prev-week" type="button" class="glass-btn glass-btn-icon" ${activeWeekStart <= "2026-12-28" ? "disabled" : ""}>${PREV_SVG}</button>
            <div>
              <h2 class="sec-title">${escapeHtml(rangeLabel)}</h2>
              <p class="sec-sub">Haftalık alışkanlık matrisi • Bu hafta ${weekTodosDone}/${weekTodos.length} görev tamamlandı</p>
            </div>
            <button id="btn-next-week" type="button" class="glass-btn glass-btn-icon" ${addDays(activeWeekStart, 7) > "2027-12-31" ? "disabled" : ""}>${NEXT_SVG}</button>
          </div>
          <button id="btn-current-week" type="button" class="glass-btn glass-btn-sm">Seçili Güne Dön</button>
        </div>

        <div class="table-scroll">
          <table class="week-table">
            <thead>
              <tr>
                <th>Alışkanlık</th>
                ${weekDays.map((dk, idx) => {
                  const dt = parseDateKey(dk);
                  return `
                    <th style="${dk === activeDate ? "color:var(--accent);" : ""}">
                      <div>${DAYS_SHORT_MON_TR[idx]}</div>
                      <div class="tabular-nums">${dt.getDate()}</div>
                    </th>
                  `;
                }).join("")}
                <th style="text-align:right; padding-right:8px;">Hedef</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  // ================= VIEW: 2027 & GOALS =================
  function getHeatLevelForDate(dateKey) {
    if (yearFilterHabitId === "all") {
      const { pct, total } = getDaySummary(dateKey);
      if (total === 0 || pct === 0) return { level: 0, label: `${formatReadableDate(dateKey)}: %0` };
      const level = pct >= 100 ? 4 : pct >= 70 ? 3 : pct >= 40 ? 2 : 1;
      return { level, label: `${formatReadableDate(dateKey)}: %${pct}` };
    }
    const habit = state.habits.find((h) => h.id === yearFilterHabitId);
    if (!habit) return { level: 0, label: dateKey };
    const val = getLogValue(dateKey, habit.id);
    const target = habit.type === "counter" ? Math.max(1, Number(habit.target) || 1) : 1;
    if (val <= 0) return { level: 0, label: `${formatReadableDate(dateKey)}: Yapılmadı` };
    const ratio = val / target;
    const level = ratio >= 1 ? 4 : ratio >= 0.66 ? 3 : ratio >= 0.33 ? 2 : 1;
    return { level, label: `${formatReadableDate(dateKey)}: ${val}/${target}` };
  }

  function renderYearHeatmapSection() {
    const startOffset = 4; // 2027-01-01 is Friday
    const totalWeeks = Math.ceil((startOffset + 365) / 7);
    let columnsHtml = "";
    const monthHeaders = [];
    let lastMonth = -1;

    for (let w = 0; w < totalWeeks; w++) {
      let cells = "";
      for (let r = 0; r < 7; r++) {
        const idx = w * 7 + r - startOffset;
        if (idx < 0 || idx >= 365) {
          cells += `<div style="width:13px; height:13px;"></div>`;
        } else {
          const dk = ALL_2027_KEYS[idx];
          const dt = parseDateKey(dk);
          if (dt.getMonth() !== lastMonth && (dt.getDate() === 1 || w === 0)) {
            monthHeaders.push({ week: w, label: MONTHS_SHORT_TR[dt.getMonth()] });
            lastMonth = dt.getMonth();
          }
          const heat = getHeatLevelForDate(dk);
          cells += `<button type="button" data-heat-date="${dk}" title="${escapeHtml(heat.label)}" class="heat-cell heat-${heat.level} ${dk === selectedHeatmapDate ? "selected" : ""}" aria-label="${escapeHtml(heat.label)}"></button>`;
        }
      }
      columnsHtml += `<div class="heatmap-col">${cells}</div>`;
    }

    const monthlyStats = MONTHS_TR.map((name, mIdx) => {
      const daysInMonth = new Date(YEAR, mIdx + 1, 0).getDate();
      let sumPct = 0;
      let activeDays = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        const dk = formatDateKey(YEAR, mIdx, d);
        if (yearFilterHabitId === "all") {
          const s = getDaySummary(dk);
          sumPct += s.pct;
          if (s.done > 0) activeDays++;
        } else {
          const h = state.habits.find((x) => x.id === yearFilterHabitId);
          if (h && isHabitDoneOnDate(h, dk)) {
            sumPct += 100;
            activeDays++;
          }
        }
      }
      return { name, daysInMonth, activeDays, avg: Math.round(sumPct / daysInMonth) };
    });

    const selSummary = getDaySummary(selectedHeatmapDate);
    const selTodos = getTodosForDate(selectedHeatmapDate);
    const selJournal = getJournalEntry(selectedHeatmapDate);

    return `
      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div>
            <h2 class="sec-title">2027 Yılı Zincir Haritası (365 Gün)</h2>
            <p class="sec-sub">Karelere dokunarak o günün tüm kayıtlarını incele</p>
          </div>
          <select id="year-habit-filter" class="glass-select" style="width:auto; min-width:170px;">
            <option value="all" ${yearFilterHabitId === "all" ? "selected" : ""}>Tüm Alışkanlıklar</option>
            ${state.habits.map((h) => `<option value="${escapeHtml(h.id)}" ${yearFilterHabitId === h.id ? "selected" : ""}>${escapeHtml(h.name)}</option>`).join("")}
          </select>
        </div>

        <div class="heatmap-scroll">
          <div class="heatmap-wrap">
            <div class="heatmap-days">
              <span>Pzt</span>
              <span style="opacity:0;">Sal</span>
              <span>Çar</span>
              <span style="opacity:0;">Per</span>
              <span>Cum</span>
              <span style="opacity:0;">Cmt</span>
              <span>Paz</span>
            </div>
            <div>
              <div class="heatmap-months">
                ${monthHeaders.map((m) => `<span style="left:${m.week * 16}px;">${m.label}</span>`).join("")}
              </div>
              <div class="heatmap-cols">${columnsHtml}</div>
            </div>
          </div>
        </div>

        <div class="row-between" style="padding-top:8px; border-top:1px solid var(--glass-border); font-size:12px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <strong>${escapeHtml(formatReadableDate(selectedHeatmapDate))}</strong>
            <span class="pill tabular-nums">Alışkanlık: ${selSummary.done}/${selSummary.total} (%${selSummary.pct})</span>
            <span class="pill tabular-nums">Görev: ${selTodos.filter(t => t.done).length}/${selTodos.length}</span>
            ${hasJournalContent(selJournal) ? `<span class="pill pill-accent">Günlük var</span>` : ""}
            <button id="btn-open-selected-day" type="button" class="glass-btn glass-btn-sm glass-btn-primary">Güne Git →</button>
          </div>
          <div style="display:flex; align-items:center; gap:5px; color:var(--text-muted);">
            <span>Az</span>
            <span class="heat-cell heat-0" style="cursor:default;"></span>
            <span class="heat-cell heat-1" style="cursor:default;"></span>
            <span class="heat-cell heat-2" style="cursor:default;"></span>
            <span class="heat-cell heat-3" style="cursor:default;"></span>
            <span class="heat-cell heat-4" style="cursor:default;"></span>
            <span>Çok</span>
          </div>
        </div>
      </section>

      <section class="glass-card card-pad stack">
        <h3 class="sec-title">12 Aylık 2027 Görünümü</h3>
        <div class="grid-4">
          ${monthlyStats.map((m, idx) => `
            <button type="button" data-jump-month="${idx}" class="glass-subcard" style="padding:12px; text-align:left; cursor:pointer; color:var(--text);">
              <div class="row-between" style="font-size:13px; font-weight:600;">
                <span>${m.name}</span>
                <span class="tabular-nums" style="color:var(--accent);">%${m.avg}</span>
              </div>
              <div class="progress-track" style="height:6px; margin:8px 0 6px;">
                <div class="progress-fill" style="width:${m.avg}%;"></div>
              </div>
              <div class="tabular-nums" style="font-size:12px; color:var(--text-muted);">${m.activeDays}/${m.daysInMonth} aktif gün</div>
            </button>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderYearStatsSection() {
    let totalCheckins = 0;
    for (const dk of ALL_2027_KEYS) {
      if (state.logs[dk]) {
        for (const h of state.habits) {
          if (isHabitDoneOnDate(h, dk)) totalCheckins++;
        }
      }
    }

    const totalTodosDone = state.todos.filter((t) => t.done).length;
    const totalJournals = Object.keys(state.journal).filter((dk) => hasJournalContent(state.journal[dk])).length;

    const habitPerf = state.habits.map((h) => {
      let doneDays = 0;
      let bestStreak = 0;
      let run = 0;
      for (const dk of ALL_2027_KEYS) {
        if (isHabitDoneOnDate(h, dk)) {
          doneDays++;
          run++;
          if (run > bestStreak) bestStreak = run;
        } else if (isHabitScheduledOnDate(h, dk)) {
          run = 0;
        }
      }
      return { habit: h, doneDays, bestStreak, currentStreak: getHabitStreak(h, activeDate) };
    }).sort((a, b) => b.doneDays - a.doneDays);

    const maxBestStreak = habitPerf.reduce((m, p) => Math.max(m, p.bestStreak), 0);

    return `
      <section class="grid-4">
        <div class="glass-card" style="padding:14px;">
          <div style="font-size:12px; color:var(--text-muted);">Alışkanlık Tikleri</div>
          <div class="tabular-nums" style="font-size:20px; font-weight:700; margin-top:4px;">${totalCheckins}</div>
        </div>
        <div class="glass-card" style="padding:14px;">
          <div style="font-size:12px; color:var(--text-muted);">Tamamlanan Görev</div>
          <div class="tabular-nums" style="font-size:20px; font-weight:700; margin-top:4px;">${totalTodosDone}</div>
        </div>
        <div class="glass-card" style="padding:14px;">
          <div style="font-size:12px; color:var(--text-muted);">Günlük Sayısı</div>
          <div class="tabular-nums" style="font-size:20px; font-weight:700; margin-top:4px;">${totalJournals}</div>
        </div>
        <div class="glass-card" style="padding:14px;">
          <div style="font-size:12px; color:var(--text-muted);">En Uzun Seri</div>
          <div class="tabular-nums" style="font-size:20px; font-weight:700; margin-top:4px; color:var(--accent);">${maxBestStreak} gün</div>
        </div>
      </section>

      <section class="glass-card card-pad stack">
        <div class="row-between">
          <div>
            <h2 class="sec-title">2027 Ana Hedefleri</h2>
            <p class="sec-sub">Yıllık ve çeyreklik hedeflerini adım adım takip et</p>
          </div>
          <button id="btn-add-goal" type="button" class="glass-btn glass-btn-sm glass-btn-primary">+ Hedef Ekle</button>
        </div>

        ${state.goals.length === 0 ? `
          <div class="glass-subcard" style="padding:18px; text-align:center; font-size:12px; color:var(--text-muted);">Henüz 2027 hedefi eklemedin.</div>
        ` : `
          <div class="grid-2">
            ${state.goals.map((g) => {
              const pct = Math.min(100, Math.round(((Number(g.current) || 0) / Math.max(1, Number(g.target) || 1)) * 100));
              return `
                <div class="glass-subcard stack" style="padding:14px; gap:10px;">
                  <div class="row-between" style="align-items:flex-start;">
                    <div>
                      <div style="font-size:14px; font-weight:600;">${escapeHtml(g.title)}</div>
                      <div style="display:flex; gap:6px; margin-top:6px; flex-wrap:wrap;">
                        <span class="pill pill-accent">${escapeHtml(g.quarter)}</span>
                        <span class="pill">${escapeHtml(g.category)}</span>
                      </div>
                    </div>
                    <button type="button" data-edit-goal="${escapeHtml(g.id)}" class="glass-btn glass-btn-icon glass-btn-sm">${EDIT_SVG}</button>
                  </div>
                  <div>
                    <div class="row-between tabular-nums" style="font-size:12px; margin-bottom:5px;">
                      <span style="color:var(--text-muted);">${g.current} / ${g.target} ${escapeHtml(g.unit || "")}</span>
                      <span style="font-weight:600; color:${pct >= 100 ? "var(--success)" : "var(--text)"};">%${pct}</span>
                    </div>
                    <div class="progress-track" style="height:7px;">
                      <div class="progress-fill" style="width:${pct}%;"></div>
                    </div>
                  </div>
                  <div style="display:flex; justify-content:flex-end; gap:6px;">
                    <button type="button" data-goal-step="${escapeHtml(g.id)}" data-delta="-1" class="glass-btn glass-btn-sm">−1</button>
                    <button type="button" data-goal-step="${escapeHtml(g.id)}" data-delta="1" class="glass-btn glass-btn-sm glass-btn-primary">+1</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </section>

      <section class="glass-card card-pad stack">
        <h3 class="sec-title">Alışkanlık Performansı</h3>
        ${habitPerf.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">Alışkanlık ekledikçe burada görünür.</div>` : `
          <div class="stack" style="gap:8px;">
            ${habitPerf.map(({ habit, doneDays, bestStreak, currentStreak }) => {
              const pct = Math.min(100, Math.round((doneDays / 365) * 100));
              return `
                <div class="glass-subcard" style="padding:12px 14px;">
                  <div class="row-between" style="font-size:13px; margin-bottom:6px;">
                    <strong>${escapeHtml(habit.name)}</strong>
                    <div class="tabular-nums" style="display:flex; gap:12px; font-size:12px; color:var(--text-muted);">
                      <span>Aktif: <strong style="color:var(--text);">${currentStreak.count} ${currentStreak.unit}</strong></span>
                      <span>Rekor: <strong style="color:var(--text);">${bestStreak} gün</strong></span>
                      <span style="color:var(--accent); font-weight:600;">${doneDays} gün</span>
                    </div>
                  </div>
                  <div class="progress-track" style="height:6px;">
                    <div class="progress-fill" style="width:${Math.max(doneDays > 0 ? 2 : 0, pct)}%;"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </section>
    `;
  }

  function renderYearView() {
    return `
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" data-year-sub="heatmap" class="glass-btn ${yearSubTab === "heatmap" ? "glass-btn-primary" : ""}">365 Gün Isı Haritası</button>
        <button type="button" data-year-sub="stats" class="glass-btn ${yearSubTab === "stats" ? "glass-btn-primary" : ""}">Hedefler &amp; İstatistikler</button>
      </div>
      ${yearSubTab === "heatmap" ? renderYearHeatmapSection() : renderYearStatsSection()}
    `;
  }

  // ================= MAIN RENDER & BINDING =================
  function updateNav() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === currentTab);
    });
    document.querySelectorAll(".mobile-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === currentTab);
    });
    const badge = document.getElementById("year-badge");
    if (badge) badge.textContent = getDayOfYear2027(activeDate) + " / 365";
  }

  function render() {
    updateNav();
    const container = document.getElementById("main-content");
    if (currentTab === "today") container.innerHTML = renderTodayView();
    else if (currentTab === "todos") container.innerHTML = renderTodosView();
    else if (currentTab === "journal") container.innerHTML = renderJournalView();
    else if (currentTab === "week") container.innerHTML = renderWeekView();
    else if (currentTab === "year") container.innerHTML = renderYearView();

    bindDynamicEvents();
  }

  function bindDynamicEvents() {
    // Shared Date Nav
    const prevDay = document.getElementById("btn-prev-day");
    if (prevDay) prevDay.onclick = () => {
      const prev = addDays(activeDate, -1);
      if (prev >= "2027-01-01") {
        activeDate = prev;
        activeWeekStart = getMondayOfWeek(activeDate);
        render();
      }
    };

    const nextDay = document.getElementById("btn-next-day");
    if (nextDay) nextDay.onclick = () => {
      const next = addDays(activeDate, 1);
      if (next <= "2027-12-31") {
        activeDate = next;
        activeWeekStart = getMondayOfWeek(activeDate);
        render();
      }
    };

    const dateJump = document.getElementById("date-jump-input");
    if (dateJump) dateJump.onchange = (e) => {
      if (e.target.value && e.target.value.startsWith("2027-")) {
        activeDate = e.target.value;
        activeWeekStart = getMondayOfWeek(activeDate);
        render();
      }
    };

    const todayJump = document.getElementById("btn-today-jump");
    if (todayJump) todayJump.onclick = () => {
      activeDate = getInitialActiveDate();
      activeWeekStart = getMondayOfWeek(activeDate);
      render();
    };

    // Habits
    document.querySelectorAll("[data-toggle-habit]").forEach((btn) => {
      btn.onclick = () => {
        const h = state.habits.find((x) => x.id === btn.dataset.toggleHabit);
        if (h) toggleHabit(h, activeDate);
      };
    });

    document.querySelectorAll("[data-inc-habit]").forEach((btn) => {
      btn.onclick = () => {
        const h = state.habits.find((x) => x.id === btn.dataset.incHabit);
        if (h) incrementHabit(h, activeDate, Number(btn.dataset.delta));
      };
    });

    document.querySelectorAll("[data-edit-habit]").forEach((btn) => {
      btn.onclick = () => openHabitModal(btn.dataset.editHabit);
    });

    document.querySelectorAll("[data-preset-idx]").forEach((btn) => {
      btn.onclick = () => {
        const p = HABIT_PRESETS[Number(btn.dataset.presetIdx)];
        if (!p) return;
        state.habits.push({
          id: "h_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
          name: p.name,
          category: p.category,
          frequency: p.frequency,
          type: p.type,
          target: p.target || 1,
          unit: p.unit || "birim",
          cue: p.cue || ""
        });
        saveState();
        showToast("Alışkanlık eklendi");
        render();
      };
    });

    const todayAddHabit = document.getElementById("today-add-habit");
    if (todayAddHabit) todayAddHabit.onclick = () => openHabitModal(null);

    // Quick todos on Today view
    const todayTodoForm = document.getElementById("today-quick-todo-form");
    if (todayTodoForm) todayTodoForm.onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("today-quick-todo-input");
      const title = inp.value.trim();
      if (!title) return;
      state.todos.push({
        id: "t_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        title,
        priority: "medium",
        category: "Kişisel",
        date: activeDate,
        time: "",
        note: "",
        done: false
      });
      saveState();
      showToast("Görev eklendi");
      render();
    };

    const goTodos = document.getElementById("btn-go-todos");
    if (goTodos) goTodos.onclick = () => { currentTab = "todos"; render(); };

    const goJournal = document.getElementById("btn-go-journal");
    if (goJournal) goJournal.onclick = () => { currentTab = "journal"; render(); };

    document.querySelectorAll("[data-quick-mood]").forEach((btn) => {
      btn.onclick = () => {
        const cur = getJournalEntry(activeDate);
        saveJournalField(activeDate, { mood: cur.mood === btn.dataset.quickMood ? "" : btn.dataset.quickMood });
        render();
      };
    });

    // Todos shared actions
    document.querySelectorAll("[data-toggle-todo]").forEach((btn) => {
      btn.onclick = () => {
        const t = state.todos.find((x) => x.id === btn.dataset.toggleTodo);
        if (!t) return;
        t.done = !t.done;
        saveState();
        render();
      };
    });

    document.querySelectorAll("[data-edit-todo]").forEach((btn) => {
      btn.onclick = () => openTodoModal(btn.dataset.editTodo);
    });

    document.querySelectorAll("[data-quick-del-todo]").forEach((btn) => {
      btn.onclick = () => {
        state.todos = state.todos.filter((t) => t.id !== btn.dataset.quickDelTodo);
        saveState();
        showToast("Görev silindi");
        render();
      };
    });

    // Todos View
    const todosAddForm = document.getElementById("todos-add-form");
    if (todosAddForm) todosAddForm.onsubmit = (e) => {
      e.preventDefault();
      const title = document.getElementById("todos-add-title").value.trim();
      if (!title) return;
      const scope = document.getElementById("todos-add-scope").value;
      state.todos.push({
        id: "t_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        title,
        priority: document.getElementById("todos-add-priority").value,
        category: document.getElementById("todos-add-cat").value,
        date: scope === "date" ? activeDate : "",
        time: "",
        note: "",
        done: false
      });
      saveState();
      showToast("Yapılacak eklendi");
      render();
    };

    const openTodoDetailed = document.getElementById("btn-open-todo-detailed");
    if (openTodoDetailed) openTodoDetailed.onclick = () => openTodoModal(null);

    document.querySelectorAll("[data-todo-filter]").forEach((btn) => {
      btn.onclick = () => {
        todoFilter = btn.dataset.todoFilter;
        render();
      };
    });

    const carryBtn = document.getElementById("btn-carry-tomorrow");
    if (carryBtn) carryBtn.onclick = () => {
      const tomorrow = addDays(activeDate, 1);
      if (tomorrow > "2027-12-31") return;
      let moved = 0;
      state.todos.forEach((t) => {
        if (t.date === activeDate && !t.done) {
          t.date = tomorrow;
          moved++;
        }
      });
      if (moved > 0) {
        saveState();
        showToast(`${moved} görev yarına aktarıldı`);
        render();
      }
    };

    const todoSearchInp = document.getElementById("todos-search-input");
    if (todoSearchInp) todoSearchInp.oninput = (e) => {
      todoSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const ref = document.getElementById("todos-search-input");
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    };

    // Journal View
    document.querySelectorAll("[data-journal-mood]").forEach((btn) => {
      btn.onclick = () => {
        const cur = getJournalEntry(activeDate);
        saveJournalField(activeDate, { mood: cur.mood === btn.dataset.journalMood ? "" : btn.dataset.journalMood });
        render();
      };
    });

    document.querySelectorAll("[data-journal-energy]").forEach((btn) => {
      btn.onclick = () => {
        const val = Number(btn.dataset.journalEnergy);
        const cur = getJournalEntry(activeDate);
        saveJournalField(activeDate, { energy: cur.energy === val ? 0 : val });
        render();
      };
    });

    const jTitle = document.getElementById("journal-title-input");
    if (jTitle) jTitle.oninput = (e) => saveJournalField(activeDate, { title: e.target.value });

    document.querySelectorAll(".journal-gratitude-input").forEach((inp) => {
      inp.oninput = () => {
        const cur = getJournalEntry(activeDate);
        const arr = [...cur.gratitude];
        arr[Number(inp.dataset.gratitudeIdx)] = inp.value;
        saveJournalField(activeDate, { gratitude: arr });
      };
    });

    const jText = document.getElementById("journal-text-input");
    if (jText) jText.oninput = (e) => saveJournalField(activeDate, { text: e.target.value });

    const jSearch = document.getElementById("journal-search-input");
    if (jSearch) jSearch.oninput = (e) => {
      journalSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const ref = document.getElementById("journal-search-input");
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    };

    document.querySelectorAll("[data-open-journal-date]").forEach((btn) => {
      btn.onclick = () => {
        activeDate = btn.dataset.openJournalDate;
        activeWeekStart = getMondayOfWeek(activeDate);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });

    // Week View
    const prevWeek = document.getElementById("btn-prev-week");
    if (prevWeek) prevWeek.onclick = () => { activeWeekStart = addDays(activeWeekStart, -7); render(); };

    const nextWeek = document.getElementById("btn-next-week");
    if (nextWeek) nextWeek.onclick = () => { activeWeekStart = addDays(activeWeekStart, 7); render(); };

    const curWeek = document.getElementById("btn-current-week");
    if (curWeek) curWeek.onclick = () => { activeWeekStart = getMondayOfWeek(activeDate); render(); };

    document.querySelectorAll("[data-week-toggle]").forEach((btn) => {
      btn.onclick = () => {
        const h = state.habits.find((x) => x.id === btn.dataset.weekToggle);
        if (h && btn.dataset.date) toggleHabit(h, btn.dataset.date);
      };
    });

    // Year & Goals View
    document.querySelectorAll("[data-year-sub]").forEach((btn) => {
      btn.onclick = () => { yearSubTab = btn.dataset.yearSub; render(); };
    });

    const yearFilter = document.getElementById("year-habit-filter");
    if (yearFilter) yearFilter.onchange = (e) => { yearFilterHabitId = e.target.value; render(); };

    document.querySelectorAll("[data-heat-date]").forEach((btn) => {
      btn.onclick = () => { selectedHeatmapDate = btn.dataset.heatDate; render(); };
    });

    const openSelDay = document.getElementById("btn-open-selected-day");
    if (openSelDay) openSelDay.onclick = () => {
      activeDate = selectedHeatmapDate;
      activeWeekStart = getMondayOfWeek(activeDate);
      currentTab = "today";
      render();
    };

    document.querySelectorAll("[data-jump-month]").forEach((btn) => {
      btn.onclick = () => {
        activeDate = formatDateKey(YEAR, Number(btn.dataset.jumpMonth), 1);
        activeWeekStart = getMondayOfWeek(activeDate);
        selectedHeatmapDate = activeDate;
        currentTab = "today";
        render();
      };
    });

    const addGoalBtn = document.getElementById("btn-add-goal");
    if (addGoalBtn) addGoalBtn.onclick = () => openGoalModal(null);

    document.querySelectorAll("[data-edit-goal]").forEach((btn) => {
      btn.onclick = () => openGoalModal(btn.dataset.editGoal);
    });

    document.querySelectorAll("[data-goal-step]").forEach((btn) => {
      btn.onclick = () => {
        const g = state.goals.find((x) => x.id === btn.dataset.goalStep);
        if (!g) return;
        g.current = Math.max(0, (Number(g.current) || 0) + Number(btn.dataset.delta));
        saveState();
        render();
      };
    });
  }

  // ================= MODALS =================
  const habitModal = document.getElementById("habit-modal");
  const habitForm = document.getElementById("habit-form");
  const counterFields = document.getElementById("counter-fields");

  function syncCounterVisibility() {
    const type = habitForm.querySelector('input[name="habit-type"]:checked').value;
    counterFields.classList.toggle("hidden", type !== "counter");
  }

  habitForm.querySelectorAll('input[name="habit-type"]').forEach((r) => {
    r.addEventListener("change", syncCounterVisibility);
  });

  function openHabitModal(habitId) {
    const delBtn = document.getElementById("btn-delete-habit");
    if (habitId) {
      const h = state.habits.find((x) => x.id === habitId);
      if (!h) return;
      document.getElementById("habit-modal-title").textContent = "Alışkanlığı Düzenle";
      document.getElementById("habit-id").value = h.id;
      document.getElementById("habit-name").value = h.name;
      document.getElementById("habit-category").value = h.category;
      document.getElementById("habit-frequency").value = h.frequency;
      habitForm.querySelector(`input[name="habit-type"][value="${h.type === "counter" ? "counter" : "check"}"]`).checked = true;
      document.getElementById("habit-target").value = h.target || 8;
      document.getElementById("habit-unit").value = h.unit || "birim";
      document.getElementById("habit-cue").value = h.cue || "";
      delBtn.classList.remove("hidden");
    } else {
      document.getElementById("habit-modal-title").textContent = "Yeni Alışkanlık";
      habitForm.reset();
      document.getElementById("habit-id").value = "";
      habitForm.querySelector('input[name="habit-type"][value="check"]').checked = true;
      delBtn.classList.add("hidden");
    }
    syncCounterVisibility();
    habitModal.classList.remove("hidden");
    setTimeout(() => document.getElementById("habit-name").focus(), 40);
  }

  function closeHabitModal() { habitModal.classList.add("hidden"); }

  habitForm.onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById("habit-id").value;
    const name = document.getElementById("habit-name").value.trim();
    if (!name) return;
    const type = habitForm.querySelector('input[name="habit-type"]:checked').value;
    const payload = {
      id: id || ("h_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5)),
      name,
      category: document.getElementById("habit-category").value,
      frequency: document.getElementById("habit-frequency").value,
      type,
      target: type === "counter" ? Math.max(1, Number(document.getElementById("habit-target").value) || 1) : 1,
      unit: type === "counter" ? (document.getElementById("habit-unit").value.trim() || "birim") : "birim",
      cue: document.getElementById("habit-cue").value.trim()
    };
    if (id) {
      const idx = state.habits.findIndex((x) => x.id === id);
      if (idx >= 0) state.habits[idx] = payload;
      showToast("Alışkanlık güncellendi");
    } else {
      state.habits.push(payload);
      showToast("Alışkanlık eklendi");
    }
    saveState();
    closeHabitModal();
    render();
  };

  document.getElementById("btn-delete-habit").onclick = () => {
    const id = document.getElementById("habit-id").value;
    state.habits = state.habits.filter((h) => h.id !== id);
    if (yearFilterHabitId === id) yearFilterHabitId = "all";
    saveState();
    closeHabitModal();
    showToast("Alışkanlık silindi");
    render();
  };

  document.getElementById("btn-open-add-habit").onclick = () => openHabitModal(null);
  document.getElementById("close-habit-modal").onclick = closeHabitModal;
  document.getElementById("cancel-habit-modal").onclick = closeHabitModal;
  habitModal.onclick = (e) => { if (e.target === habitModal) closeHabitModal(); };

  // Todo Modal
  const todoModal = document.getElementById("todo-modal");
  const todoForm = document.getElementById("todo-form");

  function openTodoModal(todoId) {
    const delBtn = document.getElementById("btn-delete-todo");
    if (todoId) {
      const t = state.todos.find((x) => x.id === todoId);
      if (!t) return;
      document.getElementById("todo-modal-title").textContent = "Görevi Düzenle";
      document.getElementById("todo-id").value = t.id;
      document.getElementById("todo-title").value = t.title;
      document.getElementById("todo-priority").value = t.priority || "medium";
      document.getElementById("todo-category").value = t.category || "Kişisel";
      document.getElementById("todo-date").value = t.date || "";
      document.getElementById("todo-time").value = t.time || "";
      document.getElementById("todo-note").value = t.note || "";
      delBtn.classList.remove("hidden");
    } else {
      document.getElementById("todo-modal-title").textContent = "Yeni Yapılacak";
      todoForm.reset();
      document.getElementById("todo-id").value = "";
      document.getElementById("todo-date").value = activeDate;
      document.getElementById("todo-priority").value = "medium";
      delBtn.classList.add("hidden");
    }
    todoModal.classList.remove("hidden");
    setTimeout(() => document.getElementById("todo-title").focus(), 40);
  }

  function closeTodoModal() { todoModal.classList.add("hidden"); }

  todoForm.onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById("todo-id").value;
    const title = document.getElementById("todo-title").value.trim();
    if (!title) return;
    const existing = id ? state.todos.find((x) => x.id === id) : null;
    const payload = {
      id: id || ("t_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5)),
      title,
      priority: document.getElementById("todo-priority").value,
      category: document.getElementById("todo-category").value,
      date: document.getElementById("todo-date").value || "",
      time: document.getElementById("todo-time").value || "",
      note: document.getElementById("todo-note").value.trim(),
      done: existing ? existing.done : false
    };
    if (id) {
      const idx = state.todos.findIndex((x) => x.id === id);
      if (idx >= 0) state.todos[idx] = payload;
      showToast("Görev güncellendi");
    } else {
      state.todos.push(payload);
      showToast("Görev eklendi");
    }
    saveState();
    closeTodoModal();
    render();
  };

  document.getElementById("btn-delete-todo").onclick = () => {
    const id = document.getElementById("todo-id").value;
    state.todos = state.todos.filter((t) => t.id !== id);
    saveState();
    closeTodoModal();
    showToast("Görev silindi");
    render();
  };

  document.getElementById("btn-open-add-todo").onclick = () => openTodoModal(null);
  document.getElementById("close-todo-modal").onclick = closeTodoModal;
  document.getElementById("cancel-todo-modal").onclick = closeTodoModal;
  todoModal.onclick = (e) => { if (e.target === todoModal) closeTodoModal(); };

  // Goal Modal
  const goalModal = document.getElementById("goal-modal");
  const goalForm = document.getElementById("goal-form");

  function openGoalModal(goalId) {
    const delBtn = document.getElementById("btn-delete-goal");
    if (goalId) {
      const g = state.goals.find((x) => x.id === goalId);
      if (!g) return;
      document.getElementById("goal-modal-title").textContent = "Hedefi Düzenle";
      document.getElementById("goal-id").value = g.id;
      document.getElementById("goal-title").value = g.title;
      document.getElementById("goal-quarter").value = g.quarter;
      document.getElementById("goal-category").value = g.category;
      document.getElementById("goal-current").value = g.current;
      document.getElementById("goal-target").value = g.target;
      document.getElementById("goal-unit").value = g.unit || "%";
      delBtn.classList.remove("hidden");
    } else {
      document.getElementById("goal-modal-title").textContent = "Yeni 2027 Hedefi";
      goalForm.reset();
      document.getElementById("goal-id").value = "";
      document.getElementById("goal-current").value = "0";
      document.getElementById("goal-target").value = "100";
      document.getElementById("goal-unit").value = "%";
      delBtn.classList.add("hidden");
    }
    goalModal.classList.remove("hidden");
  }

  function closeGoalModal() { goalModal.classList.add("hidden"); }

  goalForm.onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById("goal-id").value;
    const title = document.getElementById("goal-title").value.trim();
    if (!title) return;
    const payload = {
      id: id || ("g_" + Date.now()),
      title,
      quarter: document.getElementById("goal-quarter").value,
      category: document.getElementById("goal-category").value,
      current: Math.max(0, Number(document.getElementById("goal-current").value) || 0),
      target: Math.max(1, Number(document.getElementById("goal-target").value) || 1),
      unit: document.getElementById("goal-unit").value.trim() || "%"
    };
    if (id) {
      const idx = state.goals.findIndex((x) => x.id === id);
      if (idx >= 0) state.goals[idx] = payload;
      showToast("Hedef güncellendi");
    } else {
      state.goals.push(payload);
      showToast("Hedef eklendi");
    }
    saveState();
    closeGoalModal();
    render();
  };

  document.getElementById("btn-delete-goal").onclick = () => {
    const id = document.getElementById("goal-id").value;
    state.goals = state.goals.filter((g) => g.id !== id);
    saveState();
    closeGoalModal();
    showToast("Hedef silindi");
    render();
  };

  document.getElementById("close-goal-modal").onclick = closeGoalModal;
  document.getElementById("cancel-goal-modal").onclick = closeGoalModal;
  goalModal.onclick = (e) => { if (e.target === goalModal) closeGoalModal(); };

  // Sync Modal
  const syncModal = document.getElementById("sync-modal");
  const syncBox = document.getElementById("sync-code-box");

  function encodeSyncCode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeSyncCode(code) {
    const bin = atob(code.trim());
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function openSyncModal() {
    syncBox.value = encodeSyncCode(state);
    const tInp = document.getElementById("gist-token-input");
    const gInp = document.getElementById("gist-id-input");
    if (tInp) tInp.value = gistCfg.token || "";
    if (gInp) gInp.value = gistCfg.gistId || "";
    updateSyncPillUi();
    syncModal.classList.remove("hidden");
  }

  function closeSyncModal() { syncModal.classList.add("hidden"); }

  document.getElementById("btn-sync-pill").onclick = openSyncModal;
  document.getElementById("close-sync-modal").onclick = closeSyncModal;
  syncModal.onclick = (e) => { if (e.target === syncModal) closeSyncModal(); };

  document.getElementById("btn-create-gist").onclick = async () => {
    const token = document.getElementById("gist-token-input").value.trim();
    if (!token) {
      showToast("Önce GitHub token yapıştır");
      return;
    }
    const btn = document.getElementById("btn-create-gist");
    btn.disabled = true;
    btn.textContent = "Oluşturuluyor...";
    try {
      state.updatedAt = state.updatedAt || Date.now();
      const res = await fetch("https://api.github.com/gists", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          description: "2027 Planlayıcı Senkronizasyon Verisi (Özel)",
          public: false,
          files: {
            [GIST_FILENAME]: { content: JSON.stringify(state, null, 2) }
          }
        })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      document.getElementById("gist-id-input").value = data.id;
      gistCfg = { token, gistId: data.id };
      saveGistCfg(gistCfg);
      syncStatus = "ready";
      updateSyncPillUi();
      showToast("Özel Gist oluşturuldu ve bağlandı!");
    } catch (e) {
      showToast("Gist oluşturulamadı (token iznini kontrol et)");
    } finally {
      btn.disabled = false;
      btn.textContent = "Yeni Özel Gist Oluştur";
    }
  };

  document.getElementById("btn-save-gist-sync").onclick = async () => {
    const token = document.getElementById("gist-token-input").value.trim();
    const gistId = document.getElementById("gist-id-input").value.trim();
    if (!token || !gistId) {
      showToast("Token ve Gist ID gerekli (veya Yeni Özel Gist Oluştur'a bas)");
      return;
    }
    gistCfg = { token, gistId };
    saveGistCfg(gistCfg);
    const ok = await pullAndMergeGist(false);
    if (ok) showToast("Bulut eşitleme tamamlandı ✓");
  };

  document.getElementById("btn-copy-widget-setup").onclick = async () => {
    if (!gistCfg.token || !gistCfg.gistId) return;
    const payload = "PLAN2027:" + encodeSyncCode({ token: gistCfg.token, gistId: gistCfg.gistId });
    try {
      await navigator.clipboard.writeText(payload);
      showToast("Widget kurulum kodu kopyalandı!");
    } catch (e) {
      showToast("Kopyalanamadı");
    }
  };

  document.getElementById("btn-disconnect-gist").onclick = () => {
    gistCfg = { token: "", gistId: "" };
    saveGistCfg(gistCfg);
    document.getElementById("gist-token-input").value = "";
    document.getElementById("gist-id-input").value = "";
    syncStatus = "off";
    updateSyncPillUi();
    showToast("Bulut bağlantısı kesildi");
  };

  document.getElementById("btn-copy-sync-code").onclick = async () => {
    try {
      await navigator.clipboard.writeText(syncBox.value);
      showToast("Aktarım kodu kopyalandı");
    } catch (e) {
      syncBox.select();
      document.execCommand("copy");
      showToast("Kod seçildi ve kopyalandı");
    }
  };

  document.getElementById("btn-apply-sync-code").onclick = () => {
    try {
      state = normalizeState(decodeSyncCode(syncBox.value));
      saveState();
      closeSyncModal();
      showToast("Veriler başarıyla aktarıldı");
      render();
    } catch (e) {
      showToast("Geçersiz aktarım kodu");
    }
  };

  document.getElementById("btn-export-json").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "2027-planlayici-yedek.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Yedek indirildi");
  };

  document.getElementById("input-import-json").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = normalizeState(JSON.parse(reader.result));
        saveState();
        closeSyncModal();
        showToast("JSON yedeği yüklendi");
        render();
      } catch (err) {
        showToast("Dosya okunamadı");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  document.getElementById("btn-reset-demo").onclick = () => {
    const btn = document.getElementById("btn-reset-demo");
    if (!btn.dataset.confirm) {
      btn.dataset.confirm = "1";
      btn.textContent = "Emin misin? Tekrar tıkla";
      setTimeout(() => {
        delete btn.dataset.confirm;
        btn.textContent = "Verileri Sıfırla";
      }, 3500);
      return;
    }
    state = createDefaultState();
    saveState();
    closeSyncModal();
    showToast("Varsayılan verilere sıfırlandı");
    render();
  };

  // Global navigation & theme
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.onclick = () => {
      currentTab = btn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });

  document.getElementById("btn-theme-toggle").onclick = () => {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    applyTheme(cur === "light" ? "dark" : "light");
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeHabitModal();
      closeTodoModal();
      closeGoalModal();
      closeSyncModal();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && gistCfg.token && gistCfg.gistId) {
      pullAndMergeGist(true);
    }
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  initTheme();
  updateSyncPillUi();
  render();
  if (gistCfg.token && gistCfg.gistId) {
    pullAndMergeGist(true);
  }
})();
