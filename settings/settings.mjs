import { connectSettings } from "./sdk.mjs";

const DEFAULTS = {
  hidePaidContent: false,
  hideVideoItems: false,
  showCommentPreviews: true,
  defaultAnswerSort: "default",
  defaultCommentSort: "score",
  blockedKeywords: "",
  settingsTheme: "light",
};

const COPY = {
  zh: {
    title: "知乎",
    readonlyBadge: "只读模式",
    subtitle: "不含赞同、关注、评论与发想法，降低账号风控风险",
    sectionFeed: "信息流过滤",
    hidePaidLabel: "隐藏盐选 / 付费内容",
    hidePaidHint: "过滤推荐和关注流中的盐选专栏与付费推广条目",
    hideVideoLabel: "隐藏视频卡片",
    hideVideoHint: "在信息流中跳过知乎视频（zvideo）条目",
    keywordsLabel: "关键词屏蔽",
    keywordsPlaceholder: "例如：广告, 推广",
    keywordsHint: "标题或摘要包含任意关键词时自动隐藏，支持换行或逗号分隔",
    applyKeywords: "应用屏蔽词",
    sectionDetail: "详情与评论",
    answerSortLabel: "问题页回答默认排序",
    answerSortHint: "打开问题详情时优先使用的回答排序方式",
    commentSortLabel: "评论区默认排序",
    commentSortHint: "打开回答、文章或想法评论时的默认顺序",
    sortDefault: "默认排序",
    sortNewest: "最新排序",
    previewsLabel: "显示楼中楼预览",
    previewsHint: "关闭可减少额外子评论请求，加快加载并降低触发风控概率",
    reset: "恢复默认设置",
    saved: "设置已保存",
    resetDone: "已恢复默认设置",
    conflict: "设置已在别处更改，已同步最新值",
    themeToDark: "深色",
    themeToLight: "浅色",
    unavailable: "无法连接 Flare 设置桥接：",
  },
  en: {
    title: "Zhihu",
    readonlyBadge: "Read-only",
    subtitle: "No votes, follows, comments, or posting to keep accounts safe",
    sectionFeed: "Feed Filtering",
    hidePaidLabel: "Hide paid / Yanxuan content",
    hidePaidHint: "Filter paid columns and Yanxuan entries in feeds",
    hideVideoLabel: "Hide video cards",
    hideVideoHint: "Skip Zhihu video (zvideo) entries in timelines",
    keywordsLabel: "Blocked keywords",
    keywordsPlaceholder: "e.g. promo, spam",
    keywordsHint: "Hide items matching any keyword (comma or newline separated)",
    applyKeywords: "Apply",
    sectionDetail: "Details & Comments",
    answerSortLabel: "Default answer sort",
    answerSortHint: "Initial sort when opening question answers",
    commentSortLabel: "Default comment sort",
    commentSortHint: "Initial sort when opening comments",
    sortDefault: "Default",
    sortNewest: "Newest",
    previewsLabel: "Show nested reply previews",
    previewsHint: "Disable to avoid extra sub-comment requests and lower rate-limit risk",
    reset: "Reset defaults",
    saved: "Settings saved",
    resetDone: "Defaults restored",
    conflict: "Settings changed elsewhere; reloaded latest values",
    themeToDark: "Dark",
    themeToLight: "Light",
    unavailable: "Unable to connect to Flare settings bridge: ",
  },
};

const isZh = (navigator.language || "").toLowerCase().startsWith("zh");
const copy = isZh ? COPY.zh : COPY.en;
document.documentElement.lang = isZh ? "zh-Hans" : "en";
document.title = copy.title;

for (const node of document.querySelectorAll("[data-i18n]")) {
  const key = node.getAttribute("data-i18n");
  if (key && key in copy) node.textContent = copy[key];
}

const snackbar = document.querySelector("#snackbar");
const themeToggle = document.querySelector("#themeToggle");
const saveKeywordsBtn = document.querySelector("#saveKeywords");
const resetBtn = document.querySelector("#reset");
const keywordChips = document.querySelector("#keywordChips");
const inputs = {
  hidePaidContent: document.querySelector("#hidePaidContent"),
  hideVideoItems: document.querySelector("#hideVideoItems"),
  showCommentPreviews: document.querySelector("#showCommentPreviews"),
  blockedKeywords: document.querySelector("#blockedKeywords"),
};
inputs.blockedKeywords.placeholder = copy.keywordsPlaceholder;

let current = { ...DEFAULTS };
let store;
let revision;
let snackTimer;

function showSnack(message) {
  snackbar.textContent = message;
  snackbar.classList.add("visible");
  clearTimeout(snackTimer);
  snackTimer = setTimeout(() => snackbar.classList.remove("visible"), 2200);
}

function renderChips(raw) {
  keywordChips.textContent = "";
  const list = raw.split(/[\r\n,，]+/).map((s) => s.trim()).filter(Boolean).slice(0, 8);
  for (const kw of list) {
    const chip = document.createElement("span");
    chip.className = "kw-chip";
    chip.textContent = kw;
    keywordChips.appendChild(chip);
  }
}

function applyTheme(theme) {
  const resolved = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = resolved;
  themeToggle.textContent = resolved === "dark" ? "☀ " + copy.themeToLight : "☾ " + copy.themeToDark;
}

function applySegmented(groupName, value) {
  const container = document.querySelector(`[data-group="${groupName}"]`);
  if (!container) return;
  for (const btn of container.querySelectorAll(".m3-seg-btn")) {
    btn.setAttribute("aria-checked", String(btn.dataset.value === value));
  }
}

function applyValues(values) {
  current = {
    hidePaidContent: typeof values.hidePaidContent === "boolean" ? values.hidePaidContent : DEFAULTS.hidePaidContent,
    hideVideoItems: typeof values.hideVideoItems === "boolean" ? values.hideVideoItems : DEFAULTS.hideVideoItems,
    showCommentPreviews: typeof values.showCommentPreviews === "boolean"
      ? values.showCommentPreviews
      : DEFAULTS.showCommentPreviews,
    defaultAnswerSort: values.defaultAnswerSort === "updated" ? "updated" : "default",
    defaultCommentSort: values.defaultCommentSort === "ts" ? "ts" : "score",
    blockedKeywords: typeof values.blockedKeywords === "string"
      ? values.blockedKeywords
      : DEFAULTS.blockedKeywords,
    settingsTheme: values.settingsTheme === "dark" ? "dark" : "light",
  };
  inputs.hidePaidContent.checked = current.hidePaidContent;
  inputs.hideVideoItems.checked = current.hideVideoItems;
  inputs.showCommentPreviews.checked = current.showCommentPreviews;
  inputs.blockedKeywords.value = current.blockedKeywords;
  renderChips(current.blockedKeywords);
  applySegmented("defaultAnswerSort", current.defaultAnswerSort);
  applySegmented("defaultCommentSort", current.defaultCommentSort);
  applyTheme(current.settingsTheme);
}

async function reload() {
  const snapshot = await store.read();
  revision = snapshot.revision;
  applyValues(snapshot.values || {});
}

async function savePatch(patch, toast = copy.saved) {
  const next = { ...current, ...patch };
  try {
    const result = await store.write({ set: next }, { expectedRevision: revision });
    revision = result.revision;
    current = next;
    showSnack(toast);
  } catch (error) {
    if (error && error.code === "storage.conflict") {
      await reload();
      showSnack(copy.conflict);
    } else {
      showSnack(error && error.message ? error.message : String(error));
    }
  }
}

try {
  const sdk = await connectSettings();
  store = sdk.storage.open("options");
  await reload();

  inputs.hidePaidContent.addEventListener("change", () => savePatch({ hidePaidContent: inputs.hidePaidContent.checked }));
  inputs.hideVideoItems.addEventListener("change", () => savePatch({ hideVideoItems: inputs.hideVideoItems.checked }));
  inputs.showCommentPreviews.addEventListener("change", () => savePatch({ showCommentPreviews: inputs.showCommentPreviews.checked }));

  for (const btn of document.querySelectorAll('[data-group="defaultAnswerSort"] .m3-seg-btn')) {
    btn.addEventListener("click", () => {
      const value = btn.dataset.value === "updated" ? "updated" : "default";
      applySegmented("defaultAnswerSort", value);
      savePatch({ defaultAnswerSort: value });
    });
  }

  for (const btn of document.querySelectorAll('[data-group="defaultCommentSort"] .m3-seg-btn')) {
    btn.addEventListener("click", () => {
      const value = btn.dataset.value === "ts" ? "ts" : "score";
      applySegmented("defaultCommentSort", value);
      savePatch({ defaultCommentSort: value });
    });
  }

  inputs.blockedKeywords.addEventListener("input", () => renderChips(inputs.blockedKeywords.value));
  saveKeywordsBtn.addEventListener("click", () => {
    const trimmed = inputs.blockedKeywords.value.trim();
    inputs.blockedKeywords.value = trimmed;
    renderChips(trimmed);
    savePatch({ blockedKeywords: trimmed });
  });

  themeToggle.addEventListener("click", () => {
    const nextTheme = current.settingsTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    savePatch({ settingsTheme: nextTheme });
  });

  resetBtn.addEventListener("click", async () => {
    const preservedTheme = current.settingsTheme;
    const defaults = { ...DEFAULTS, settingsTheme: preservedTheme };
    applyValues(defaults);
    await savePatch(defaults, copy.resetDone);
  });
} catch (error) {
  saveKeywordsBtn.disabled = true;
  resetBtn.disabled = true;
  showSnack(copy.unavailable + (error && error.message ? error.message : String(error)));
}
