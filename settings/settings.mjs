import { connectSettings } from "./sdk.mjs";

const english = {
  "title": "Zhihu",
  "group0": "Reading",
  "defaultAnswerSort": "Answer order",
  "defaultAnswerSortdefault": "Default",
  "defaultAnswerSortupdated": "Recently updated",
  "defaultCommentSort": "Comment order",
  "defaultCommentSortscore": "Default",
  "defaultCommentSortts": "Newest",
  "previewMode": "Reply previews",
  "previewModeHint": "Auto fetches up to four threads per page, single replies first. Light uses included replies only.",
  "previewModelight": "Light",
  "previewModefull": "Auto",
  "previewModeoff": "Replies link only",
  "group1": "Content filters",
  "hidePaidContent": "Hide paid content",
  "hideVideoItems": "Hide video posts",
  "filterSearch": "Apply filters to search results",
  "blockedKeywords": "Blocked keywords",
  "blockedKeywordsHint": "Match titles or previews. Separate entries with commas or new lines.",
  "collectionQuery": "Find in collections",
  "collectionQueryHint": "Filter saved titles and previews. Clear to show all.",
  "reset": "Reset defaults"
};
const zh = navigator.language.toLowerCase().startsWith("zh");
if (!zh) {
  document.documentElement.lang = "en";
  document.title = english.title;
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = english[el.dataset.i18n];
}

const controls = [...document.querySelectorAll("input,textarea,select")];
const theme = document.querySelector("#themeToggle");
const reset = document.querySelector("#reset");
const snack = document.querySelector("#snackbar");
const valueOf = el => el.type === "checkbox" ? el.checked : el.value;
const defaults = Object.fromEntries(controls.map(el => [el.id, valueOf(el)]));
let store;
let revision;
let timer;
let queue = Promise.resolve();

function notify(text) {
  snack.textContent = text;
  snack.classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => snack.classList.remove("visible"), 2200);
}

function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  theme.textContent = mode === "dark" ? (zh ? "☀ 浅色" : "☀ Light") : (zh ? "☾ 深色" : "☾ Dark");
}

function syncControls() {
  for (const el of controls) {
    if (el.tagName === "SELECT") el.title = el.selectedOptions[0]?.textContent || "";
  }
}

function apply(values) {
  if (!values.previewMode && typeof values.showCommentPreviews === "boolean") {
    values = { ...values, previewMode: values.showCommentPreviews ? "full" : "off" };
  }
  for (const el of controls) {
    const value = values[el.id] ?? defaults[el.id];
    if (el.type === "checkbox") el.checked = value === true;
    else if (el.tagName === "SELECT") el.value = [...el.options].some(o => o.value === value) ? value : defaults[el.id];
    else el.value = typeof value === "string" ? value : "";
  }
  setTheme(values.settingsTheme === "dark" ? "dark" : "light");
  syncControls();
}

async function reload() {
  const snapshot = await store.read();
  revision = snapshot.revision;
  apply(snapshot.values || {});
}

function save(patch) {
  if (patch.previewMode) patch.showCommentPreviews = patch.previewMode !== "off";
  queue = queue.then(async () => {
    const result = await store.write({ set: patch }, { expectedRevision: revision });
    revision = result.revision;
    notify(zh ? "设置已保存" : "Saved");
  }).catch(async error => {
    try { await reload(); } catch { disable(true); }
    notify(error?.code === "storage.conflict"
      ? (zh ? "设置已更改，请重试" : "Settings changed. Try again.")
      : (zh ? "保存失败" : "Unable to save"));
  });
}

function disable(value) {
  for (const el of [...controls, reset, theme]) el.disabled = value;
}

disable(true);
try {
  const sdk = await connectSettings();
  store = sdk.storage.open("options");
  await reload();
  disable(false);
  for (const el of controls) {
    if (el.tagName === "TEXTAREA") {
      let timer;
      const flush = () => {
        if (!timer) return;
        clearTimeout(timer);
        timer = undefined;
        save({ [el.id]: el.value });
      };
      el.addEventListener("input", event => {
        clearTimeout(timer);
        timer = event.isComposing ? undefined : setTimeout(flush, 350);
      });
      el.addEventListener("blur", flush);
      document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
      continue;
    }
    el.addEventListener("change", () => {
      syncControls();
      save({ [el.id]: valueOf(el) });
    });
  }
  theme.addEventListener("click", () => {
    const settingsTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(settingsTheme);
    save({ settingsTheme });
  });
  reset.addEventListener("click", () => {
    const values = { ...defaults, settingsTheme: document.documentElement.dataset.theme };
    apply(values);
    save(values);
  });
} catch {
  notify(zh ? "请在 Flare 插件设置中打开" : "Open in Flare plugin settings");
}
