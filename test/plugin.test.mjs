import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const pluginPath = fileURLToPath(new URL("../plugin.js", import.meta.url));
const source = await readFile(pluginPath, "utf8");
const requests = [];
let answerCommentsUnavailable = false;
const pinId = "2050290260991534603";
const longQuestionId = "2089437755591713926";
const pinUrl = "https://www.zhihu.com/pin/" + pinId;
const pinBody = {
  id: pinId,
  type: "pin",
  url: pinUrl + "?native=0",
  author: { id: "u1", url_token: "alice", name: "Alice" },
  content_html:
    '<p>想法全文第一段 <img class="emoji" src="//pic1.zhimg.com/emoji.png"></p>' +
    '<p>想法全文最后一段</p><img src="//pic1.zhimg.com/existing.jpg">' +
    '<figure><img src="//pic1.zhimg.com/captioned.jpg"><figcaption>图片说明</figcaption></figure>',
  content: [
    { type: "text", title: "想法标题", content: "<p>想法全文第一段</p>" },
    { type: "image", url: "//pic1.zhimg.com/existing.jpg" },
    { type: "image", url: "//pic1.zhimg.com/image.jpg", thumbnail: "//pic1.zhimg.com/small.jpg" },
    { type: "link_card", url: "https://www.zhihu.com/question/999" },
  ],
  created: 1700000150,
  comment_count: 2,
};

const zhihuUserId = "0123456789abcdef0123456789abcdef";
const cookies = [
  { name: "z_c0", value: "z-c0-value" },
  { name: "d_c0", value: "dummy" },
  { name: "_xsrf", value: "xsrf-value" },
];
let storedCredential = {
  cookies: [...cookies],
  dc0: "dummy",
  xsrf: "xsrf-value",
  userId: zhihuUserId,
  urlToken: "alice",
};
let credentialRevision = "rev-1";
const storageState = new Map();
let storageRevision = 1;

const context = {
  origin: "https://www.zhihu.com",
  pluginId: "dev.maxlec.zhihu",
  platformId: "zhihu",
  packageHash: "test",
  scope: "account",
  accountId: zhihuUserId,
  locale: "zh-Hans",
  approvedOrigins: ["https://www.zhihu.com"],
  credentialAvailable: true,
  assetHandles: [],
};

function json(value) {
  return {
    status: 200,
    headers: { "content-type": ["application/json"] },
    body: JSON.stringify(value),
  };
}

let overrideRoute = null;

function route(request) {
  requests.push(request);
  if (overrideRoute) {
    const custom = overrideRoute(request);
    if (custom) return custom;
  }
  const url = new URL(request.url);
  const path = url.pathname;
  const search = url.search;
  if (path === "/api/v4/me") {
    assert.equal(request.headers["x-zse-93"], "101_3_3.0");
    assert.match(request.headers["x-zse-96"], /^2\.0_.+/);
    assert.equal(request.headers["x-xsrftoken"], "xsrf-value");
    return json({
      id: zhihuUserId,
      name: "Alice",
      url_token: "alice",
      user_type: "people",
      avatar_url: "https://pic1.zhimg.com/avatar.jpg",
    });
  }
  if (path === "/api/v4/members/abc/pins") {
    return json({
      data: [{ ...pinBody, id: Number(pinId), like_count: 3, virtuals: { is_liked: false } }],
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/pins/" + pinId) {
    assert.equal(search, "?include=topics");
    return json({ ...pinBody, like_count: 3, virtuals: { is_liked: false } });
  }
  if (path === "/api/v4/comment_v5/pins/" + pinId + "/root_comment") {
    const second = search.includes("offset=");
    if (second) assert.equal(url.searchParams.get("offset"), "a+b/c=");
    return json({
      data: [{
        id: second ? "pc2" : "pc1",
        author: { id: "u2", url_token: "bob", name: "Bob" },
        reply_to_author: second ? { name: "Alice" } : undefined,
        content: "<p>想法评论</p>",
        created_time: 1700000200,
        like_count: 3,
      }],
      paging: second ? { is_end: true } : {
        is_end: false,
        next: "https://www.zhihu.com" + path + "?order_by=score&limit=20&offset=a%2Bb%2Fc%3D",
      },
    });
  }
  if (path === "/api/v4/questions/999" || path === "/api/v4/questions/456" || path === "/api/v4/questions/" + longQuestionId) {
    return json({
      id: path.split("/").at(-1), title: "今天的热门问题", answer_count: 2, follower_count: 962,
      author: { id: "u99", url_token: "asker", name: "提问者小王" },
      topics: [{ name: "LLM" }, { name: "AI" }],
      detail: "<p>问题完整描述</p>", created: 1700000300,
    });
  }
  if (path === "/api/v4/questions/999/feeds" || path === "/api/v4/questions/456/feeds") {
    const second = search.includes("offset=");
    const expectedLimit = url.searchParams.get("limit");
    const order = url.searchParams.get("order") || "default";
    if (second) assert.equal(url.searchParams.get("offset"), "next+offset");
    else assert.ok(expectedLimit === "19" || expectedLimit === "20");
    return json({
      data: [{
        type: "feed",
        target: { type: "answer", id: order === "updated" ? "125" : (second ? "124" : "123"), excerpt: order === "updated" ? "最新回答摘要" : "回答列表摘要" },
      }],
      paging: second ? { is_end: true } : {
        is_end: false,
        next: "https://www.zhihu.com" + path + "?limit=" + expectedLimit + "&order=" + order + "&offset=next%2Boffset",
      },
    });
  }
  if (path === "/api/v4/people/alice/collections") {
    return json({ data: [{ id: "456", title: "我的收藏" }], paging: { is_end: true } });
  }
  if (path === "/api/v4/collections/456/items") {
    return json({
      data: [{ content: pinBody }, { content: { id: "789", type: "article", title: "一篇文章" } }],
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/notifications/v2/recent") {
    assert.equal(url.searchParams.get("entry_name"), "all");
    return json({
      data: [1, 2].map((id) => ({
        id: "note" + id,
        create_time: 1700000210 + id,
        content: {
          verb: "回复了你的想法",
          actors: [{ id: "u2", url_token: "bob", name: "Bob" }],
          target: { text: "想法标题", link: pinUrl },
        },
        target: { type: "comment", content: "<p>通知里的评论</p>" },
      })),
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/search/hot_search") {
    return json({ top_search: { words: [{ query: "测试热搜" }, { query: "测试热搜" }] } });
  }
  if (path === "/api/v4/search_v3") {
    assert.equal(url.searchParams.get("q"), "Flare & 知乎");
    if (url.searchParams.get("t") === "people") {
      return json({
        data: [{ type: "search_result", object: { type: "people", id: "abc", url_token: "alice", name: "Alice" } }],
        paging: { is_end: true },
      });
    }
    assert.equal(url.searchParams.get("t"), "general");
    const second = url.searchParams.get("offset") === "20";
    return json({
      data: [{ type: "search_result", object: second ? pinBody : {
        type: "answer", id: "123", excerpt: "搜索回答摘要",
      } }],
      paging: second ? { is_end: true } : {
        is_end: false,
        next: "https://www.zhihu.com/api/v4/search_v3?t=general&q=Flare%20%26%20%E7%9F%A5%E4%B9%8E&offset=20",
      },
    });
  }
  if (path === "/api/v3/feed/topstory/hot-lists/total") {
    const response = json({
      data: [
        {
          detail_text: "1234 万热度",
          target: {
            id: "999",
            title: "今天的热门问题",
            excerpt: "问题描述",
            answer_count: 88,
            created: 1700000300,
          },
          children: [{ thumbnail: "https://pic1.zhimg.com/hot.jpg" }],
        },
        { target: { id: 1000, title: "另一条旧问题" } },
        ...Array.from({ length: 48 }, (_, index) => ({
          target: {
            id: String(BigInt(longQuestionId) + BigInt(index)),
            name: index === 0 ? "热榜问题 3" : undefined,
            title: index === 0 ? undefined : "热榜问题 " + String(index + 3),
            excerpt: index === 0 ? '"id":' + longQuestionId : undefined,
          },
        })),
      ],
    });
    // Keep the exact unquoted integer literals returned by Zhihu instead of rounding them in JS.
    return { ...response, body: response.body.replace(/"id":"(\d{19})"/g, '"id":$1') };
  }
  if (path === "/api/v3/moments") {
    return json({
      data: [
        {
          type: "feed_group",
          list: [
            {
              type: "feed",
              verb: "VOTEUP_ANSWER",
              created_time: 1700000400,
              actors: [
                {
                  id: "u9",
                  url_token: "dave",
                  name: "Dave",
                  avatar_url: "https://pic1.zhimg.com/d.jpg",
                },
              ],
              target: {
                type: "answer",
                id: "321",
                question: { id: "654", title: "关注页问题" },
                author: {
                  id: "u10",
                  url_token: "erin",
                  name: "Erin",
                },
                excerpt: "关注页摘要",
                content: '<p>第一段<img class="emoji" src="//pic1.zhimg.com/emoji.png"></p>' +
                  '<p>第二段' + '长'.repeat(150) + '</p>' +
                  '<img src="//pic1.zhimg.com/preview.jpg" data-original="//pic1.zhimg.com/original.jpg">',
                voteup_count: 5,
                comment_count: 1,
                created_time: 1700000350,
              },
            },
            {
              type: "feed",
              verb: "CREATE_PIN",
              created_time: 1700000401,
              actors: [pinBody.author],
              target: pinBody,
            },
          ],
        },
      ],
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/articles/789") {
    return json({
      id: "789",
      title: "一篇文章",
      author: { id: "u1", url_token: "alice", name: "Alice" },
      content: '<p>文章正文</p><img data-original="https://pic1.zhimg.com/article.jpg">',
      image_url: "https://pic1.zhimg.com/article-cover.jpg",
      created: 1700000500,
      voteup_count: 9,
      comment_count: 2,
    });
  }
  if (path === "/api/v3/feed/topstory/recommend") {
    if (search !== "?limit=20") {
      assert.equal(search, "?limit=20&cursor=next%2B%2F%3D&session_token=feed");
      return json({
        data: [
          {
            type: "feed",
            target: {
              type: "article",
              id: "789",
              title: "一篇文章",
              content: "<p>" + "文".repeat(300) + "</p>",
              image_url: "https://pic1.zhimg.com/article-cover.jpg",
            },
          },
          ...[
            ["这套方案适合初学者吗？", "This approach works well for long lists."],
            ["日本語の質問", "この方法を使っています。"],
            ["這個方法值得推薦嗎？", "簡單而且實用，適合剛開始學習的人。"],
          ].map(([title, excerpt], index) => ({
            type: "feed",
            target: { type: "answer", id: String(800 + index), question: { title }, excerpt },
          })),
        ],
        paging: { is_end: true },
      });
    }
    return json({
      data: [
        {
          type: "feed",
          target: {
            type: "answer",
            id: "123",
            question: { id: "456", title: "如何评价 Flutter？" },
            author: {
              id: "u1",
              url_token: "alice",
              name: "Alice",
              avatar_url: "https://pic1.zhimg.com/a.jpg",
              headline: "开发者",
            },
            excerpt: "Flutter 是一个跨平台框架。",
            voteup_count: 42,
            comment_count: 7,
            created_time: 1700000000,
          },
          children: [{ thumbnail: "//pic1.zhimg.com/cover.jpg" }],
        },
      ],
      paging: {
        next: "https://www.zhihu.com/api/v3/feed/topstory/recommend?limit=20&cursor=next%2B%2F%3D&session_token=feed",
      },
    });
  }
  if (path === "/api/v4/answers/123" && search.includes("include=")) {
    return json({
      id: "123",
      type: "answer",
      question: { id: "456", title: "如何评价 Flutter？", answer_count: 2 },
      author: {
        id: "u1",
        url_token: "alice",
        name: "Alice",
        avatar_url: "https://pic1.zhimg.com/a.jpg",
        headline: "开发者",
      },
      content:
        '<p>正文</p><img src="data:image/gif;base64,AAAA" data-original="//pic1.zhimg.com/real.jpg"><script>alert(1)</script>',
      created_time: 1700000000,
      voteup_count: 42,
      comment_count: 7,
    });
  }
  if (path === "/api/v4/comment_v5/answers/123/root_comment" || path === "/api/v4/comment_v5/articles/789/root_comment") {
    if (answerCommentsUnavailable) return { ...json({ error: {} }), status: 403 };
    const orderBy = url.searchParams.get("order_by") || "score";
    return json({
      data: [
        {
          id: orderBy === "ts" ? "c_new" : "c1",
          content: orderBy === "ts"
            ? '<p>最新评论 <a class="comment_img" href="https://pic1.zhimg.com/comment-pic.jpg">查看图片</a></p>'
            : "<p>同意</p>",
          created_time: orderBy === "ts" ? 1700000900 : 1700000100,
          like_count: orderBy === "ts" ? 1 : 3,
          child_comment_count: orderBy === "ts" ? 2 : 0,
          child_comments: orderBy === "ts" && path.includes("/answers/") ? [
            {
              id: "c_sub1",
              author: { id: "u3", url_token: "carol", name: "Carol" },
              content: "<p>赞同最新评论</p>",
              created_time: 1700000910,
            },
          ] : [],
          author: {
            member: {
              id: "u2",
              url_token: "bob",
              name: "Bob",
              avatar_url: "https://pic1.zhimg.com/b.jpg",
            },
          },
          reply_to_author: { member: { name: "Alice" } },
        },
      ],
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/comment_v5/comment/c_new/child_comment") {
    const orderBy = url.searchParams.get("order_by") || "ts";
    return json({
      root: {
        id: "c_new",
        resource_type: "answer",
        reply_comment_id: "0",
        child_comment_count: 2,
        content: "<p>最新评论</p>",
        created_time: 1700000900,
        like_count: 1,
        author: { id: "u2", url_token: "bob", name: "Bob" },
      },
      data: [
        {
          id: orderBy === "score" ? "c_sub_top" : "c_sub1",
          reply_comment_id: "c_new",
          author: { id: "u3", url_token: "carol", name: "Carol" },
          reply_to_author: orderBy === "score" ? { name: "Bob" } : undefined,
          content: orderBy === "score" ? "<p>高赞子评论</p>" : "<p>按时间子评论</p>",
          created_time: 1700000910,
          like_count: orderBy === "score" ? 99 : 2,
        },
      ],
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/members/abc" && search.includes("include=")) {
    return json({
      id: "abc",
      name: "Alice",
      url_token: "alice",
      avatar_url: "https://pic1.zhimg.com/a.jpg",
      headline: "开发者",
      follower_count: 10,
      following_count: 5,
      answer_count: 3,
      is_following: false,
      is_followed: false,
    });
  }
  if (path === "/api/v4/members/abc/answers") {
    return json({
      data: [
        {
          id: "124",
          question: { id: "457", title: "另一个问题" },
          author: { id: "abc", url_token: "alice", name: "Alice" },
          excerpt: "回答摘要",
          voteup_count: 1,
          comment_count: 2,
          created_time: 1700000200,
        },
      ],
      paging: { is_end: true },
    });
  }
  if (path === "/api/v4/members/abc/followees") {
    return json({
      data: [
        {
          id: "u3",
          name: "Carol",
          url_token: "carol",
          headline: "设计师",
          follower_count: 2,
        },
      ],
      paging: { is_end: true },
    });
  }
  return {
    status: 404,
    headers: {},
    body: JSON.stringify({ error: { code: 404, message: "not found" } }),
  };
}

const definitions = [];
const sandbox = {
  defineFlareSocialPlugin(definition) {
    definitions.push(definition);
  },
  flare: {
    storage: {
      open(namespace) {
        return {
          async read() {
            const values = Object.fromEntries(storageState.get(namespace) ?? new Map());
            return { values, revision: "srev-" + storageRevision };
          },
          async write({ set, remove }) {
            const bucket = storageState.get(namespace) ?? new Map();
            if (set) {
              for (const [k, v] of Object.entries(set)) bucket.set(k, v);
            }
            if (remove) {
              for (const k of remove) bucket.delete(k);
            }
            storageState.set(namespace, bucket);
            storageRevision += 1;
            return { revision: "srev-" + storageRevision };
          },
        };
      },
    },
    http: { request: async (request) => route(request) },
    credential: {
      read: async (options) =>
        options?.withRevision
          ? { value: structuredClone(storedCredential), revision: credentialRevision }
          : structuredClone(storedCredential),
      replace: async (value, options) => {
        if (options?.expectedRevision && options.expectedRevision !== credentialRevision) return false;
        storedCredential = structuredClone(value);
        credentialRevision = "rev-" + (Number(credentialRevision.split("-")[1]) + 1);
        return true;
      },
    },
    crypto: {
      randomHex: async (size) => "ab".repeat(size),
      uuid: async () => "00000000-0000-4000-8000-000000000000",
      sha256: async (v) => createHash("sha256").update(v).digest("hex"),
      md5: async (v) => createHash("md5").update(v).digest("hex"),
    },
    locale: { current: async () => "zh-Hans" },
    error(value) {
      const error = new Error(value.message?.value || value.message?.fallback || "error");
      error.code = value.code;
      if (value.retryAfterSeconds !== undefined) error.retryAfterSeconds = value.retryAfterSeconds;
      if (value.remoteCode !== undefined) error.remoteCode = value.remoteCode;
      if (value.challenge !== undefined) error.challenge = value.challenge;
      error.wireMessage = value.message;
      return error;
    },
  },
};

vm.runInNewContext(source, sandbox, { filename: "plugin.js" });
assert.equal(definitions.length, 1, "plugin must register once");
const plugin = definitions[0];

const manifest = JSON.parse(
  await readFile(new URL("../manifest.json", import.meta.url), "utf8"),
);
// C1: Strictly read-only plugin (compose/v2 publish stub rejects all writes, used only for disabled Reply counters)
assert.equal(manifest.platform.capabilities["flare.datasource.compose/v1"], undefined);
assert.deepEqual(manifest.platform.composeDefaults, { supportedTypes: ["reply"] });
assert.equal(manifest.platform.capabilities["flare.datasource.relation/v1"], undefined);
assert.equal(manifest.platform.capabilities["flare.datasource.post/v1"].operations.mutate, undefined);
assert.equal(typeof plugin.capabilities.compose?.publish, "function");
assert.equal(plugin.capabilities.relation, undefined);
assert.equal(plugin.capabilities.post.mutate, undefined);
assert.equal(manifest.platform.allowCustomOrigin, false);
assert.equal(manifest.platform.recommendedOrigins[0].origin, "https://www.zhihu.com");
assert.equal(manifest.settings.entry, "settings/index.html");

const services = {
  "flare.datasource.account-capabilities/v1": plugin.capabilities.accountCapabilities,
  "flare.datasource.session-challenge/v1": plugin.capabilities.sessionChallenge,
  "flare.datasource.timeline/v1": plugin.capabilities.timeline,
  "flare.datasource.article/v1": plugin.capabilities.article,
  "flare.datasource.post/v1": plugin.capabilities.post,
  "flare.datasource.compose/v2": plugin.capabilities.compose,
  "flare.datasource.tab-catalog/v1": plugin.capabilities.tabCatalog,
  "flare.datasource.notification/v1": plugin.capabilities.notification,
  "flare.datasource.search/v1": plugin.capabilities.search,
  "flare.datasource.profile/v1": plugin.capabilities.profile,
};
assert.equal(manifest.platform.loginMethods[0].id, "browser");
assert.equal(typeof plugin.login.browser.check, "function");
for (const [capabilityId, declaration] of Object.entries(
  manifest.platform.capabilities,
)) {
  const service = services[capabilityId];
  assert.ok(service, "missing service for " + capabilityId);
  for (const operation of Object.keys(declaration.operations || {})) {
    assert.equal(
      typeof service[operation],
      "function",
      capabilityId + " is missing " + operation,
    );
  }
}
const locale = JSON.parse(
  await readFile(new URL("../locales/zh-Hans.json", import.meta.url), "utf8"),
);
const enLocale = JSON.parse(
  await readFile(new URL("../locales/en.json", import.meta.url), "utf8"),
);
const textKeys = [];
const collectKeys = (value) => {
  if (Array.isArray(value)) {
    value.forEach(collectKeys);
    return;
  }
  if (!value || typeof value !== "object") return;
  if (typeof value.key === "string") textKeys.push(value.key);
  Object.values(value).forEach(collectKeys);
};
collectKeys(manifest);
for (const [, key] of source.matchAll(/key:\s*"((?:error|contextTab|contextFilter)\.[A-Za-z0-9_.-]+)"/g)) {
  textKeys.push(key);
}
for (const key of textKeys) {
  assert.equal(typeof locale[key], "string", "missing zh-Hans locale key " + key);
  assert.equal(typeof enLocale[key], "string", "missing en locale key " + key);
}

const loginContext = { ...context, scope: "login" };
const loginRequest = { methodId: "browser", origin: context.origin, flowId: "flow" };
const loginStart = await plugin.login.browser.begin(loginRequest, loginContext);
const cookieLogin = manifest.platform.loginMethods[0].cookie;
const manifestStartUrl = cookieLogin.startUrl.replace(
  "$accountOrigin",
  loginContext.origin,
);
assert.equal(loginStart.type, "webCookie");
assert.equal(loginStart.startUrl, "https://www.zhihu.com/signin?next=%2F");
assert.equal(loginStart.startUrl, manifestStartUrl);

const login = await plugin.login.browser.check(
  {
    ...loginRequest,
    userAgent: "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/135.0.0.0 Mobile Safari/537.36",
    cookies: {
      cookies: cookieLogin.probes.flatMap((probe) => {
        const sourceUrl = probe.url.replace("$accountOrigin", loginContext.origin);
        return cookies
          .filter((cookie) => probe.cookies.some(({ name }) => name === cookie.name))
          .map((cookie) => ({ ...cookie, sourceUrl }));
      }),
    },
  },
  loginContext,
);
assert.equal(login.type, "success");
assert.equal(login.value.credential.userAgent, "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/135.0.0.0 Mobile Safari/537.36");
assert.equal(login.value.accountId, zhihuUserId);
assert.equal(login.value.profile.key.id, zhihuUserId);
assert.equal(login.value.profile.handle, "alice");
assert.equal(login.value.capabilities["flare.datasource.timeline/v1"][0], "page");
for (const [capability, declaration] of Object.entries(manifest.platform.capabilities)) {
  assert.deepEqual(
    Array.from(login.value.capabilities[capability]).sort(),
    Object.keys(declaration.operations).sort(),
  );
}

const recommend = await plugin.capabilities.timeline.page(
  {
    timelineId: "recommend",
    page: { direction: "refresh", limit: 20, parameters: {} },
    parameters: {},
  },
  context,
);
assert.equal(recommend.items.length, 1);
assert.equal(recommend.items[0].type, "post");
assert.equal(recommend.items[0].post.key.id, "answer:123");
assert.equal(recommend.items[0].post.detailType, "post");
assert.equal(recommend.items[0].post.target.type, "post");
assert.equal(recommend.items[0].post.target.key.id, "answer-detail:123");
assert.deepEqual(Array.from(recommend.items[0].post.sourceLanguages ?? []), ["zh-Hans"]);
assert.equal(recommend.items[0].post.author.key.id, "u1");
assert.equal(recommend.items[0].post.authorSubtitle, "开发者");
assert.deepEqual(JSON.parse(JSON.stringify(recommend.items[0].post.actions)), [
  { action: "Reply", enabled: false, count: 7 },
  { action: "Favourite", enabled: false, count: 42 },
]);
assert.equal(recommend.items[0].post.media[0].url, "https://pic1.zhimg.com/cover.jpg");
assert.equal(recommend.endReached, false);
const recommendOlder = await plugin.capabilities.timeline.page(
  {
    timelineId: "recommend",
    page: { direction: "older", cursor: recommend.olderCursor, limit: 20, parameters: {} },
    parameters: {},
  },
  context,
);
assert.equal(recommendOlder.endReached, true);
assert.equal(recommendOlder.items[0].post.key.id, "article-preview:789");
assert.equal(recommendOlder.items[0].post.media[0].url, "https://pic1.zhimg.com/article-cover.jpg");
assert.ok(recommendOlder.items[0].post.content.value.endsWith("…"));
assert.deepEqual(Array.from(recommendOlder.items[0].post.sourceLanguages ?? []), ["zh-Hans"]);
assert.equal(recommendOlder.items[1].post.sourceLanguages, undefined);
assert.equal(recommendOlder.items[2].post.sourceLanguages, undefined);
assert.deepEqual(Array.from(recommendOlder.items[3].post.sourceLanguages ?? []), ["zh-Hant"]);
await assert.rejects(plugin.capabilities.timeline.page(
  {
    timelineId: "recommend",
    page: {
      direction: "older",
      cursor: "https://www.zhihu.com.example.com/api/v3/feed/topstory/recommend?cursor=next",
      limit: 20,
      parameters: {},
    },
    parameters: {},
  },
  context,
), { code: "Validation" });

const hot = await plugin.capabilities.timeline.page(
  {
    timelineId: "hot",
    page: { direction: "refresh", limit: 20, parameters: {} },
    parameters: {},
  },
  context,
);
assert.equal(hot.items.length, 20);
assert.equal(hot.items[0].post.key.id, "question:999");
assert.equal(hot.items[0].post.detailType, "article");
assert.ok(hot.items[0].post.content.value.startsWith("<b>#1 今天的热门问题</b>"));
assert.ok(hot.items[0].post.content.value.includes("1234 万热度 · 88 个回答"));
assert.equal(hot.items[0].post.media[0].url, "https://pic1.zhimg.com/hot.jpg");
assert.equal(hot.items[2].post.key.id, "question:" + longQuestionId);
assert.ok(hot.items[2].post.content.value.startsWith("<b>#3 热榜问题 3</b>"));
assert.equal(hot.items[3].post.key.id, "question:" + String(BigInt(longQuestionId) + 1n));
assert.ok(hot.items[2].post.content.value.includes("&quot;id&quot;:" + longQuestionId));
const hotOlder = (cursor) => plugin.capabilities.timeline.page(
  {
    timelineId: "hot",
    page: { direction: "older", cursor, limit: 20, parameters: {} },
    parameters: {},
  },
  context,
);
const hotSecond = await hotOlder(hot.olderCursor);
const hotThird = await hotOlder(hotSecond.olderCursor);
assert.equal(hotSecond.items.length, 20);
assert.ok(hotSecond.items[0].post.content.value.startsWith("<b>#21 "));
assert.equal(hotThird.items.length, 10);
assert.ok(hotThird.items.at(-1).post.content.value.startsWith("<b>#50 "));
assert.equal(hotThird.endReached, true);

const followingTimeline = await plugin.capabilities.timeline.page(
  {
    timelineId: "following",
    page: { direction: "refresh", limit: 20, parameters: {} },
    parameters: {},
  },
  context,
);
assert.equal(followingTimeline.items.length, 2);
assert.equal(followingTimeline.items[0].post.key.id, "answer:321");
assert.equal(followingTimeline.items[0].post.authorSubtitle, "");
assert.equal(
  followingTimeline.items[0].presentation.message.text,
  "赞同了",
);
assert.equal(
  followingTimeline.items[0].presentation.message.target.type,
  "post",
);
assert.equal(followingTimeline.items[0].presentation.message.target.key.id, "answer-detail:321");

assert.equal(followingTimeline.items[0].presentation.message.actor.displayName, "Dave");
assert.equal(followingTimeline.items[0].presentation.message.icon, "Like");
assert.match(followingTimeline.items[0].post.content.value, /第一段<br\/>第二段/);
assert.ok(followingTimeline.items[0].post.content.value.endsWith("…"));
assert.equal(followingTimeline.items[0].post.media[0].url, "https://pic1.zhimg.com/original.jpg");
assert.equal(followingTimeline.items[1].presentation, undefined);

// Compact timelines were removed; unknown timeline IDs fail with Unsupported.
await assert.rejects(
  () => plugin.capabilities.timeline.page({
    timelineId: "recommend-compact", page: { direction: "refresh", limit: 20, parameters: {} }, parameters: {},
  }, context),
  (err) => err.code === "Unsupported",
);

const signedRequest = requests.find((request) =>
  request.url.includes("/api/v3/feed/topstory/recommend"),
);
assert.equal(
  signedRequest.headers["x-zse-96"],
  "2.0_dgGnx1w3jf3iqpSWeQvqbtS7l+Jq/RZz8JnJ=QppJkjXCYRWQ7J8faceQX2cyFTp",
);
assert.equal(signedRequest.headers["x-zse-93"], "101_3_3.0");
assert.equal(JSON.stringify(signedRequest.cookies), JSON.stringify(cookies));
assert.equal("Cookie" in signedRequest.headers, false);

const detail = await plugin.capabilities.article.detail(
  { key: { id: "answer:123", host: "www.zhihu.com" } },
  context,
);
assert.equal(detail.title, "如何评价 Flutter？");
assert.ok(detail.content.value.startsWith('<p><small><a href="https://www.zhihu.com/question/456">查看问题</a> · 2 个回答</small></p><p>正文</p>'));
assert.equal(detail.blocks, undefined);
assert.equal(detail.content.value.includes(detail.title), false);
assert.ok(detail.content.value.includes('<img src="https://pic1.zhimg.com/real.jpg"'));
assert.ok(!detail.content.value.includes("<script"));
assert.equal(detail.coverUrl, undefined);
assert.equal(detail.url, "https://www.zhihu.com/question/456/answer/123");

const articleDetail = await plugin.capabilities.article.detail(
  { key: { id: "article:789", host: "www.zhihu.com" } },
  context,
);
assert.equal(articleDetail.title, "一篇文章");
assert.equal(articleDetail.url, "https://zhuanlan.zhihu.com/p/789");
assert.equal(articleDetail.coverUrl, "https://pic1.zhimg.com/article-cover.jpg");
assert.ok(articleDetail.content.value.includes("https://pic1.zhimg.com/article.jpg"));

const comments = await plugin.capabilities.article.comments(
  {
    key: { id: "answer:123", host: "www.zhihu.com" },
    page: { direction: "refresh", limit: 20, parameters: {} },
  },
  context,
);
assert.equal(comments.items.length, 2);
assert.equal(comments.items[0].type, "message");
assert.equal(comments.items[0].message.target.type, "post");
assert.equal(comments.items[0].message.target.key.id, "comments:answer:123");
const [, answerComment] = comments.items;
assert.equal(answerComment.type, "post");
assert.equal(answerComment.post.detailType, "post");
assert.equal(answerComment.post.author.displayName, "Bob");
assert.equal(answerComment.post.authorSubtitle, "");
assert.deepEqual(Array.from(answerComment.post.sourceLanguages ?? []), ["zh-Hans"]);
assert.ok(answerComment.post.content.value.includes("回复 @Alice"));
assert.equal(comments.endReached, true);

const profile = await plugin.capabilities.profile.byId(
  { key: { id: "abc", host: "www.zhihu.com" } },
  context,
);
assert.equal(profile.displayName, "Alice");
assert.equal(profile.handle, "alice");
assert.equal(profile.followersCount, 10);
assert.equal(profile.key.id, "abc");

const answers = await plugin.capabilities.profile.timeline(
  {
    profile: { id: "abc", host: "www.zhihu.com" },
    tabId: "answers",
    page: { direction: "refresh", limit: 20, parameters: {} },
    parameters: {},
  },
  context,
);
assert.equal(answers.items.length, 1);
assert.equal(answers.items[0].post.key.id, "answer:124");

const followingPage = await plugin.capabilities.profile.following(
  {
    key: { id: "abc", host: "www.zhihu.com" },
    page: { direction: "refresh", limit: 20, parameters: {} },
  },
  context,
);
assert.equal(followingPage.items.length, 1);
assert.equal(followingPage.items[0].handle, "carol");

const refresh = { direction: "refresh", limit: 20, parameters: {} };
const older = (cursor) => ({ ...refresh, direction: "older", cursor });

const answerQuestionKey = { id: "question:456", host: "www.zhihu.com" };
const linkedQuestion = await plugin.capabilities.post.context({ key: answerQuestionKey, page: refresh }, context);
assert.equal(linkedQuestion.items[0].post.key.id, "question:456");
assert.equal(linkedQuestion.items[0].post.author, undefined);
assert.equal(linkedQuestion.items[0].post.sourceChannel, undefined);
assert.ok(linkedQuestion.items[0].post.content.value.includes("<h2><b>今天的热门问题</b></h2>"));
assert.equal(linkedQuestion.items[1].post.detailType, "post");
const otherAnswers = await plugin.capabilities.post.context({
  key: answerQuestionKey, page: older(linkedQuestion.olderCursor),
}, context);
assert.equal(otherAnswers.items[0].post.key.id, "question-answer:124");
const deepLinkQuestion = await plugin.capabilities.post.detail({ key: { ...answerQuestionKey, id: "456" } }, context);
assert.equal(deepLinkQuestion.post.key.id, "456");
assert.equal(deepLinkQuestion.post.author, undefined);
assert.equal(deepLinkQuestion.post.url, "https://www.zhihu.com/question/456");

const answerKey = { id: "answer:123", host: "www.zhihu.com" };
const singleSlot = await plugin.capabilities.article.comments({ key: answerKey, page: { ...refresh, limit: 1 } }, context);
assert.equal(singleSlot.items.length, 1);
assert.equal(singleSlot.items[0].type, "post");
assert.equal(singleSlot.items[0].post.author.displayName, "Bob");
assert.equal(singleSlot.endReached, true);

const pinTimeline = await plugin.capabilities.profile.timeline({
  profile: { id: "abc", host: "www.zhihu.com" }, tabId: "pins", page: refresh, parameters: {},
}, context);
const pinPreview = pinTimeline.items[0].post;
assert.equal(pinPreview.key.id, "pin-preview:" + pinId);
assert.equal(pinPreview.detailType, "post");
assert.equal(pinPreview.media[1].previewUrl, "https://pic1.zhimg.com/small.jpg");
assert.equal(pinPreview.url, pinUrl);
const pinDetail = await plugin.capabilities.article.detail({ key: pinPreview.key }, context);
assert.equal(pinDetail.title, "想法标题");
assert.ok(pinDetail.content.value.includes("想法全文最后一段"));
assert.equal(pinDetail.content.value.split("existing.jpg").length, 2);
assert.ok(pinDetail.content.value.includes('<figure><img src="https://pic1.zhimg.com/existing.jpg" /></figure>'));
assert.ok(pinDetail.content.value.includes('<figure><img src="https://pic1.zhimg.com/image.jpg" /></figure>'));
assert.ok(pinDetail.content.value.includes('<figure><img src="https://pic1.zhimg.com/captioned.jpg" /><figcaption>图片说明</figcaption></figure>'));
assert.ok(pinDetail.content.value.includes('<p>想法全文第一段 <img src="https://pic1.zhimg.com/emoji.png" /></p>'));
assert.ok(pinDetail.content.value.includes('href="https://www.zhihu.com/question/999"'));
const pinComments = await plugin.capabilities.article.comments({ key: pinPreview.key, page: refresh }, context);
assert.equal(pinComments.items[0].type, "message");
assert.equal(pinComments.items[0].message.target.key.id, "comments:pin:" + pinId);
assert.equal(pinComments.items[1].post.author.displayName, "Bob");
assert.equal(pinComments.items[1].post.url, pinUrl);
assert.equal(pinComments.items[1].post.favouritesCount, 3);
const morePinComments = await plugin.capabilities.article.comments({
  key: pinPreview.key, page: older(pinComments.olderCursor),
}, context);
assert.equal(morePinComments.endReached, true);
assert.ok(morePinComments.items[0].post.content.value.includes("回复 @Alice"));

const questionKey = hot.items[0].post.key;
const questionArticle = await plugin.capabilities.article.detail({ key: questionKey }, context);
assert.equal(questionArticle.title, "今天的热门问题");
assert.equal(questionArticle.author, undefined);
assert.equal(questionArticle.attribution.siteName, "知乎问题 · 2 个回答 · 962 人关注");
assert.equal(questionArticle.attribution.byline, "提问者小王 提问");
assert.ok(questionArticle.content.value.includes("话题：LLM · AI"));
assert.ok(questionArticle.content.value.includes("问题完整描述"));
const questionAnswersPage = await plugin.capabilities.article.comments({ key: questionKey, page: refresh }, context);
assert.equal(questionAnswersPage.items.length, 2);
assert.equal(questionAnswersPage.items[0].type, "message");
assert.equal(questionAnswersPage.items[0].message.target.key.id, "question:999");
// C2: The preview inside a question cannot replace the same answer's feed card.
const questionAnswer = questionAnswersPage.items[1].post;
assert.notEqual(questionAnswer.key.id, recommend.items[0].post.key.id);
assert.equal(questionAnswer.detailType, "post");
assert.equal(questionAnswer.target.type, "post");
assert.equal(questionAnswer.target.key.id, recommend.items[0].post.target.key.id);
assert.equal(questionAnswer.content.value, "回答列表摘要");
assert.match(recommend.items[0].post.content.value, /^<b>如何评价 Flutter？<\/b>/);
const moreQuestionAnswers = await plugin.capabilities.article.comments({
  key: questionKey, page: older(questionAnswersPage.olderCursor),
}, context);
assert.equal(moreQuestionAnswers.items.length, 1);
assert.equal(moreQuestionAnswers.items[0].post.key.id, "question-answer:124");

// v2: accountCapabilities.negotiate + Question sorting + Comment sorting + 楼中楼
const negotiated = await plugin.capabilities.accountCapabilities.negotiate({ currentCapabilities: {} }, context);
assert.ok(negotiated.capabilities["flare.datasource.post/v1"].includes("contextTabs"));
assert.ok(negotiated.capabilities["flare.datasource.post/v1"].includes("contextPage"));
assert.deepEqual(Array.from(negotiated.composeConfig?.supportedTypes ?? []), ["reply"]);
await assert.rejects(
  plugin.capabilities.compose.publish({ text: "test", visibility: "public" }, context),
  (err) => err.code === "Unsupported",
);

const qTabs = await plugin.capabilities.post.contextTabs({ key: questionKey }, context);
assert.deepEqual(Array.from(qTabs.tabs, (t) => t.id), ["answers"]);
assert.equal(qTabs.tabs[0].filter.defaultOptionId, "default");
assert.deepEqual(Array.from(qTabs.tabs[0].filter.options, (o) => o.id), ["default", "updated"]);
const qUpdated = await plugin.capabilities.post.contextPage(
  { key: questionKey, tabId: "answers", filterId: "updated", page: refresh },
  context,
);
assert.equal(qUpdated.items.length, 1);
assert.equal(qUpdated.items[0].post.target.key.id, "answer-detail:125");

const commentsKey = { id: "comments:answer:123", host: "www.zhihu.com" };
const commentsDetail = await plugin.capabilities.post.detail({ key: commentsKey }, context);
assert.equal(commentsDetail.post.key.id, "comments:answer:123");
// C2: An older cached card can still open post.detail. The result must remain a preview.
const feedAnswer = recommend.items[0].post;
const nativeAnswerKey = feedAnswer.target.key;
const cachedAnswer = await plugin.capabilities.post.detail({ key: feedAnswer.key }, context);
assert.equal(cachedAnswer.post.key.id, feedAnswer.key.id);
assert.match(cachedAnswer.post.content.value, /^<b>如何评价 Flutter？<\/b>/);
assert.doesNotMatch(cachedAnswer.post.content.value, /<(?:h2|p|img|figure)\b|查看问题/);
assert.equal(cachedAnswer.presentation.message.text, "阅读全文 ›");
assert.equal(cachedAnswer.presentation.message.target.type, "post");
assert.equal(cachedAnswer.presentation.message.target.key.id, nativeAnswerKey.id);
const cachedQuestionAnswer = await plugin.capabilities.post.detail({ key: questionAnswer.key }, context);
assert.equal(cachedQuestionAnswer.post.key.id, questionAnswer.key.id);
assert.doesNotMatch(cachedQuestionAnswer.post.content.value, /Flutter|查看问题/);
assert.equal(cachedQuestionAnswer.presentation.message.target.key.id, nativeAnswerKey.id);
const nativeAnswer = await plugin.capabilities.post.detail({ key: nativeAnswerKey }, context);
assert.equal(nativeAnswer.post.key.id, nativeAnswerKey.id);
assert.notEqual(nativeAnswer.post.key.id, feedAnswer.key.id);
assert.notEqual(nativeAnswer.post.key.id, questionAnswer.key.id);
assert.match(nativeAnswer.post.content.value, /^<h2><b>如何评价 Flutter？<\/b><\/h2><p>正文<\/p>/);
assert.doesNotMatch(nativeAnswer.post.content.value, /查看问题/);
assert.match(nativeAnswer.post.content.value, /<figure><img src="https:\/\/pic1\.zhimg\.com\/real\.jpg"/);
// C2: Use Flare's native top message and the same question route as a direct question link.
const questionJump = nativeAnswer.presentation.message;
assert.equal(questionJump.text, "查看问题 · 2 个回答 ›");
assert.equal(questionJump.icon, "List");
assert.equal(questionJump.target.type, "post");
assert.equal(questionJump.target.key.id, deepLinkQuestion.post.key.id);
const jumpTabs = await plugin.capabilities.post.contextTabs({ key: questionJump.target.key }, context);
assert.deepEqual(Array.from(jumpTabs.tabs, (t) => t.id), ["answers"]);
const cTabs = await plugin.capabilities.post.contextTabs({ key: nativeAnswerKey }, context);
for (const key of [articleDetail.key, pinPreview.key, commentsKey]) {
  const tabs = await plugin.capabilities.post.contextTabs({ key }, context);
  assert.deepEqual(Array.from(tabs.tabs, (t) => t.id), ["comments"]);
  assert.equal(tabs.tabs[0].filter.defaultOptionId, "score");
}
assert.equal(pinPreview.target.key.id, "pin:" + pinId);
const nativePin = await plugin.capabilities.post.detail({ key: pinPreview.target.key }, context);
assert.notEqual(nativePin.post.key.id, pinPreview.key.id);
assert.equal(nativePin.post.target, undefined);
const articleCard = recommendOlder.items[0].post;
assert.equal(articleCard.target.key.id, "article:789");
const fullArticle = await plugin.capabilities.post.detail({ key: articleCard.target.key }, context);
assert.notEqual(fullArticle.post.key.id, articleCard.key.id);
assert.match(fullArticle.post.content.value, /文章正文/);
assert.match(nativePin.post.content.value, /想法全文最后一段/);
const defaultComments = await plugin.capabilities.post.contextPage(
  { key: nativeAnswerKey, tabId: "comments", page: refresh },
  context,
);
assert.equal(defaultComments.items[0].post.key.id, "comment:c1");
assert.deepEqual(Array.from(cTabs.tabs, (t) => t.id), ["comments"]);
assert.equal(cTabs.tabs[0].filter.defaultOptionId, "score");
assert.deepEqual(Array.from(cTabs.tabs[0].filter.options, (o) => o.id), ["score", "ts"]);
const newestComments = await plugin.capabilities.post.contextPage(
  { key: nativeAnswerKey, tabId: "comments", filterId: "ts", page: refresh },
  context,
);
assert.equal(newestComments.items.length, 1);
const newestComment = newestComments.items[0].post;
assert.equal(newestComment.key.id, "comment:c_new");
assert.equal(newestComment.detailType, "post");
assert.equal(newestComment.repliesCount, 2);
assert.equal(newestComment.media[0].url, "https://pic1.zhimg.com/comment-pic.jpg");
assert.doesNotMatch(newestComment.content.value, /<blockquote>/);
assert.equal(newestComments.items[0].presentation.message, undefined);
assert.equal(newestComments.items[0].presentation.quotes, undefined);
const replyPreview = newestComments.items[0].presentation.replyPreview;
assert.equal(replyPreview.totalCount, 2);
assert.equal(replyPreview.items.length, 1);
assert.equal(replyPreview.items[0].author.displayName, "Carol");
assert.match(replyPreview.items[0].content.value, /赞同最新评论/);
// C3: Missing nested previews should not prevent reading an authenticated comment page.
const autoIds = [];
let limited = false;
overrideRoute = request => {
  const path = new URL(request.url).pathname;
  if (path === "/api/v4/comment_v5/articles/789/root_comment") {
    return json({ data: [3, 5, 4, 2, 1, 1, 1].map((count, i) => ({
      id: "auto" + i, content: "主评论[大哭]", child_comment_count: count,
      child_comments: i === 5 ? [{}] : i === 6 ? [{ id: "inline", content: "已有回复[大哭]" }] : [],
    })), paging: { is_end: true } });
  }
  const match = /comment_v5\/comment\/(auto\d+)\/child_comment/.exec(path);
  if (match) {
    autoIds.push(match[1]);
    if (limited) return { ...json({}), status: 429 };
    return json({ data: [{ id: "child" + match[1], content: "已补全[捂脸]" }] });
  }
};
const autoComments = () => plugin.capabilities.post.contextPage(
  { key: articleDetail.key, tabId: "comments", filterId: "ts", page: refresh }, context,
);
const autoPage = await autoComments();
const crying = '<emoji target="https://pic1.zhimg.com/v2-41f74f3795489083630fa29fde6c1c4d.png" alt="[大哭]" />';
assert.ok(autoPage.items[0].post.content.value.includes(crying));
assert.ok(autoPage.items[6].presentation.replyPreview.items[0].content.value.includes(crying));
assert.deepEqual(autoIds.slice().sort(), ["auto0", "auto1", "auto4", "auto5"]);
assert.match(autoPage.items[4].presentation.replyPreview.items[0].content.value, /已补全<emoji/);
assert.equal(autoPage.items[5].presentation.replyPreview.items.length, 1);
assert.equal(autoPage.items[6].presentation.replyPreview.items[0].key.id, "comment:inline");
assert.equal(autoPage.items[3].presentation.replyPreview.target.key.id, "comment-replies:auto3");
autoIds.length = 0;
limited = true;
const partialPage = await autoComments();
assert.equal(autoIds.length, 2);
assert.equal(partialPage.items[4].presentation.replyPreview.target.key.id, "comment-replies:auto4");
assert.equal(partialPage.items[6].presentation.replyPreview.items.length, 1);
overrideRoute = null;

await sandbox.flare.storage.open("options").write({ set: { previewMode: "off" } });
const linksOnly = await plugin.capabilities.post.contextPage({ key: articleDetail.key, tabId: "comments", filterId: "ts", page: refresh }, context);
assert.equal(linksOnly.items[0].presentation, undefined);
assert.equal(linksOnly.items[0].post.target.type, "post");
await sandbox.flare.storage.open("options").write({ set: { previewMode: "light" } });
const previewMark = requests.length;
const light = await plugin.capabilities.post.contextPage({ key: articleDetail.key, tabId: "comments", filterId: "ts", page: refresh }, context);
assert.equal(requests.length - previewMark, 1);
assert.equal(light.items[0].presentation.replyPreview.totalCount, 2);
assert.equal(light.items[0].presentation.replyPreview.items.length, 0);
await sandbox.flare.storage.open("options").write({ set: { previewMode: "full" } });
const articleComments = await plugin.capabilities.post.contextPage(
  { key: articleDetail.key, tabId: "comments", filterId: "ts", page: refresh },
  context,
);
const articleReplyPreview = articleComments.items[0].presentation.replyPreview;
assert.equal(articleReplyPreview.totalCount, 2);
assert.equal(articleReplyPreview.items[0].author.displayName, "Carol");
assert.match(articleReplyPreview.items[0].content.value, /按时间子评论/);

// Opening nested replies does not replace the original comment row in the Host cache.
const subTarget = replyPreview.target;
assert.equal(subTarget.type, "post");
assert.equal(subTarget.key.id, "comment-replies:c_new");
assert.equal(newestComment.target.key.id, subTarget.key.id);
const subDetail = await plugin.capabilities.post.detail({ key: subTarget.key }, context);
assert.equal(subDetail.post.key.id, subTarget.key.id);
assert.ok(!subDetail.post.content.value.includes("<blockquote>"));
const subTabs = await plugin.capabilities.post.contextTabs({ key: subTarget.key }, context);
assert.deepEqual(Array.from(subTabs.tabs, (t) => t.id), ["replies"]);
assert.equal(subTabs.tabs[0].filter.defaultOptionId, "ts");
assert.deepEqual(Array.from(subTabs.tabs[0].filter.options, (o) => o.id), ["ts", "score"]);
const subByTs = await plugin.capabilities.post.contextPage(
  { key: subTarget.key, tabId: "replies", filterId: "ts", page: refresh },
  context,
);
assert.equal(subByTs.items[0].post.key.id, "comment:c_sub1");
const subByScore = await plugin.capabilities.post.contextPage(
  { key: subTarget.key, tabId: "replies", filterId: "score", page: refresh },
  context,
);
assert.equal(subByScore.items[0].post.key.id, "comment:c_sub_top");
assert.ok(subByScore.items[0].post.content.value.includes("回复 @Bob"));
// Leaf child comment hides contextTabs
const leafSubTabs = await plugin.capabilities.post.contextTabs({ key: subByScore.items[0].post.key }, context);
assert.deepEqual(Array.from(leafSubTabs.tabs), []);

const question = await plugin.capabilities.post.detail({ key: questionKey }, context);
assert.equal(question.post.author, undefined);
assert.equal(question.post.sourceChannel, undefined);
assert.ok(question.post.content.value.includes("<h2><b>今天的热门问题</b></h2>"));
assert.ok(question.post.content.value.includes("提问者小王 提问"));
assert.ok(question.post.content.value.includes("问题完整描述"));
const longQuestion = await plugin.capabilities.post.detail({ key: hot.items[2].post.key }, context);
assert.equal(longQuestion.post.url, "https://www.zhihu.com/question/" + longQuestionId);
const questionPage = await plugin.capabilities.post.context({ key: questionKey, page: refresh }, context);
assert.equal(questionPage.items[0].post.key.id, questionKey.id);
assert.equal(questionPage.items[0].post.author, undefined);
assert.equal(questionPage.items[1].post.detailType, "post");
assert.equal(questionPage.items[1].post.url, "https://www.zhihu.com/question/999/answer/123");
assert.equal(questionPage.items[1].post.content.value, "回答列表摘要");
const moreQuestion = await plugin.capabilities.post.context({
  key: questionKey, page: older(questionPage.olderCursor),
}, context);
assert.equal(moreQuestion.items.length, 1);
assert.equal(moreQuestion.items[0].post.key.id, "question-answer:124");

const collectionTabs = await plugin.capabilities.tabCatalog.page(refresh, context);
const folder = collectionTabs.items[0].timelines.items[0];
assert.equal(folder.id, "collection-456");
assert.equal(folder.title.value, "我的收藏");
const collection = await plugin.capabilities.timeline.page({
  timelineId: folder.id, page: refresh, parameters: {},
}, context);
assert.equal(collection.items[0].post.key.id, "pin-preview:" + pinId);
assert.equal(collection.items[1].post.key.id, "article-preview:789");

const preferences = sandbox.flare.storage.open("options");
await preferences.write({ set: { collectionQuery: "文章" } });
const matching = await plugin.capabilities.timeline.page({ timelineId: folder.id, page: refresh, parameters: {} }, context);
assert.deepEqual(Array.from(matching.items, row => row.post.key.id), ["article-preview:789"]);
await preferences.write({ set: { collectionQuery: "" } });
const scopedSearch = await plugin.capabilities.search.posts({ query: "收藏:456 文章", page: refresh }, context);
assert.equal(scopedSearch.items[0].post.key.id, "article-preview:789");

const notifications = await plugin.capabilities.notification.page({ filterId: "all", page: refresh }, context);
const [firstNotice, secondNotice] = notifications.items;
assert.equal(firstNotice.message.target.type, "post");
assert.equal(firstNotice.message.target.key.id, "pin:" + pinId);
assert.ok(firstNotice.message.text.includes("通知里的评论"));
assert.notEqual(firstNotice.message.key.id, secondNotice.message.key.id);

const query = "Flare & 知乎";
const searchPosts = await plugin.capabilities.search.posts({ query, page: refresh }, context);
assert.equal(searchPosts.items[0].post.key.id, "answer:123");
await preferences.write({ set: { blockedKeywords: "搜索回答摘要" } });
assert.equal((await plugin.capabilities.search.posts({ query, page: refresh }, context)).items.length, 0);
await preferences.write({ set: { filterSearch: false } });
assert.equal((await plugin.capabilities.search.posts({ query, page: refresh }, context)).items[0].post.key.id, "answer:123");
await preferences.write({ set: { blockedKeywords: "", filterSearch: true } });
const moreSearch = await plugin.capabilities.search.posts({
  query, page: older(searchPosts.olderCursor),
}, context);
assert.equal(moreSearch.items[0].post.key.id, "pin-preview:" + pinId);
const searchProfiles = await plugin.capabilities.search.profiles({ query, page: refresh }, context);
assert.equal(searchProfiles.items[0].handle, "alice");
const trending = await plugin.capabilities.search.discoverHashtags({ query: "", page: refresh }, context);
assert.equal(trending.items.length, 1);
assert.equal(trending.items[0].name, "测试热搜");
const discoveryAuthors = await plugin.capabilities.search.discoverProfiles({ query: "", page: refresh }, context);
assert.equal(discoveryAuthors.items[0].handle, "alice");
const discoveryPosts = await plugin.capabilities.search.discoverPosts({ query: "", page: refresh }, context);
assert.equal(discoveryPosts.items[0].post.key.id, questionKey.id);

// Read-only counter actions only (C1)
assert.equal(recommend.items[0].post.actions.length, 2);
assert.equal(recommend.items[0].post.actions[0].action, "Reply");
assert.equal(recommend.items[0].post.actions[0].enabled, false);
assert.equal(recommend.items[0].post.actions[0].count, 7);
assert.equal(recommend.items[0].post.actions[1].action, "Favourite");
assert.equal(recommend.items[0].post.actions[1].enabled, false);
assert.equal(recommend.items[0].post.actions[1].count, 42);

// Notification badge is omitted so unread counts cannot get stuck (C5)
assert.equal(plugin.capabilities.notification.badge, undefined);
assert.deepEqual(
  Object.keys(manifest.platform.capabilities["flare.datasource.notification/v1"].operations),
  ["page"],
);

// Deep link bare numeric answer resolution
const mark = requests.length;
const beforeDetail = await plugin.capabilities.post.contextTabs({ key: { id: "123", host: "www.zhihu.com" } }, context);
assert.equal(beforeDetail.tabs[0].id, "comments");
const deepLinkAnswer = await plugin.capabilities.post.detail({ key: { id: "123", host: "www.zhihu.com" } }, context);
assert.deepEqual(requests.slice(mark).map(r => new URL(r.url).pathname), ["/api/v4/questions/123", "/api/v4/answers/123"]);
assert.equal(deepLinkAnswer.post.key.id, "123");
assert.equal(deepLinkAnswer.post.url, "https://www.zhihu.com/question/456/answer/123");
assert.match(deepLinkAnswer.post.content.value, /<h2><b>如何评价 Flutter？<\/b><\/h2><p>正文<\/p>/);
assert.match(deepLinkAnswer.post.content.value, /<figure><img src="https:\/\/pic1\.zhimg\.com\/real\.jpg"/);
assert.equal(deepLinkAnswer.presentation.message.target.key.id, questionJump.target.key.id);
const deepLinkAnswerTabs = await plugin.capabilities.post.contextTabs({ key: { id: "123", host: "www.zhihu.com" } }, context);
assert.deepEqual(Array.from(deepLinkAnswerTabs.tabs, (t) => t.id), ["comments"]);

// Storage options: hidePaidContent, hideVideoItems, blockedKeywords, defaultAnswerSort, defaultCommentSort, showCommentPreviews
await sandbox.flare.storage.open("options").write({
  set: {
    hidePaidContent: true,
    hideVideoItems: true,
    showCommentPreviews: false,
    defaultAnswerSort: "updated",
    defaultCommentSort: "ts",
    blockedKeywords: "Flutter",
  },
});
const filteredRecommend = await plugin.capabilities.timeline.page({
  timelineId: "recommend", page: refresh, parameters: {},
}, context);
assert.equal(filteredRecommend.items.length, 0);
const qTabsCustom = await plugin.capabilities.post.contextTabs({ key: questionKey }, context);
assert.equal(qTabsCustom.tabs[0].filter.defaultOptionId, "updated");
const cTabsCustom = await plugin.capabilities.post.contextTabs({ key: nativeAnswerKey }, context);
assert.equal(cTabsCustom.tabs[0].filter.defaultOptionId, "ts");
const noPreviewComments = await plugin.capabilities.post.contextPage(
  { key: nativeAnswerKey, tabId: "comments", filterId: "ts", page: refresh },
  context,
);
assert.equal(noPreviewComments.items[0].presentation, undefined);
await sandbox.flare.storage.open("options").write({
  set: {
    hidePaidContent: false,
    hideVideoItems: false,
    showCommentPreviews: true,
    defaultAnswerSort: "default",
    defaultCommentSort: "score",
    blockedKeywords: "",
  },
});

overrideRoute = (request) => {
  const { pathname } = new URL(request.url);
  if (pathname === "/api/v4/articles/901") {
    return json({
      id: "901",
      title: "标题 &mdash; &#x27;Test&#x27; &amp;lt;tag&amp;gt;",
      author: { id: "u1", url_token: "alice", name: "Alice" },
      content:
        '<p><a href="javascript:alert(1)">xss</a>' +
        '<a href="mailto:user@example.com">mail</a>' +
        '<a href="https://user:pass@example.com/secret">cred</a>' +
        '<a href="https://link.zhihu.com/?target=javascript%3Aalert(1)">bad-redirect</a>' +
        '<a href="https://link.zhihu.com/?target=http%3A%2F%2Fexample.com%2Fa%3Fb%3D1">ok-redirect</a>' +
        '<a href="/question/999">rel</a></p>',
      created: 1700000500,
    });
  }
  if (pathname === "/api/v3/feed/topstory/recommend") {
    return {
      ...json({
        data: [{
          type: "feed_group",
          list: [1, 2, 3].map((n) => ({
            type: "feed",
            target: { type: "answer", id: String(910 + n), question: { title: "问题 " + n }, excerpt: "摘要" },
          })),
        }],
        paging: { is_end: true },
      }),
      headers: {
        "content-type": ["application/json"],
        "set-cookie": ["_xsrf=xsrf-rotated; Path=/; Secure"],
      },
    };
  }
  if (pathname === "/api/v4/search/hot_search") {
    return { status: 429, headers: { "Retry-After": ["45"] }, body: "" };
  }
  if (pathname === "/api/v4/notifications/v2/recent") {
    return { status: 403, headers: {}, body: JSON.stringify({ error: { code: 101, message: "用户未登录" } }) };
  }
  if (pathname === "/api/v4/collections/456/items") {
    return { status: 404, headers: {}, body: "{}" };
  }
  if (pathname === "/api/v4/search_v3") {
    return {
      status: 403,
      headers: {},
      body: JSON.stringify({ error: { code: 40362, message: "系统监测到您的网络环境存在异常", redirect: "https://www.zhihu.com/account/unhuman?type=unhuman" } }),
    };
  }
  return null;
};

const sanitizedArticle = await plugin.capabilities.article.detail(
  { key: { id: "article:901", host: "www.zhihu.com" } },
  context,
);
assert.equal(sanitizedArticle.title, "标题 \u2014 'Test' &lt;tag&gt;");
assert.ok(!sanitizedArticle.content.value.includes("javascript:"));
assert.ok(!sanitizedArticle.content.value.includes("mailto:"));
assert.ok(!sanitizedArticle.content.value.includes("user:pass@"));
assert.ok(sanitizedArticle.content.value.includes('href="https://example.com/a?b=1"'));
assert.ok(sanitizedArticle.content.value.includes('href="https://www.zhihu.com/question/999"'));
assert.ok(sanitizedArticle.content.value.includes(">xss</a>"));

const groupedRecommend = await plugin.capabilities.timeline.page(
  { timelineId: "recommend", page: { direction: "refresh", limit: 2, parameters: {} }, parameters: {} },
  context,
);
assert.equal(groupedRecommend.items.length, 3);
// Verify Set-Cookie rotation synced into stored credential
assert.equal(storedCredential.xsrf, "xsrf-rotated");

// Verify ChallengeRequired triggers on 40362 anti-bot and sessionChallenge.complete recovers
await assert.rejects(
  plugin.capabilities.search.posts({ query: "test", page: refresh }, context),
  (err) => err.code === "ChallengeRequired" && err.challenge?.url === "https://www.zhihu.com/account/unhuman?type=unhuman",
);
overrideRoute = null;
const oldRevision = credentialRevision;
overrideRoute = () => json({ id: "other", user_type: "people" });
await assert.rejects(plugin.capabilities.sessionChallenge.complete({ cookies: { cookies: [] } }, context), { code: "AuthenticationRequired" });
assert.equal(credentialRevision, oldRevision);
overrideRoute = null;
const recovered = await plugin.capabilities.sessionChallenge.complete(
  {
    challengeUrl: "https://www.zhihu.com/account/unhuman?type=unhuman",
    userAgent: "Mozilla/5.0 ChallengeWebView",
    cookies: {
      cookies: [
        { name: "z_c0", value: "z-c0-value", sourceUrl: "https://www.zhihu.com/api/v4/me" },
        { name: "d_c0", value: "dummy", sourceUrl: "https://www.zhihu.com/api/v4/me" },
        { name: "_xsrf", value: "xsrf-value", sourceUrl: "https://www.zhihu.com/api/v4/me" },
        { name: "KLBRSID", value: "klbr-fresh", sourceUrl: "https://www.zhihu.com/api/v4/me" },
      ],
    },
  },
  context,
);
assert.equal(recovered.type, "completed");
assert.equal(storedCredential.userAgent, "Mozilla/5.0 ChallengeWebView");
assert.ok(storedCredential.cookies.some((c) => c.name === "KLBRSID" && c.value === "klbr-fresh"));

overrideRoute = (request) => {
  const { pathname } = new URL(request.url);
  if (pathname === "/api/v4/search/hot_search") {
    return { status: 429, headers: { "Retry-After": ["45"] }, body: "" };
  }
  if (pathname === "/api/v4/notifications/v2/recent") {
    return { status: 403, headers: {}, body: JSON.stringify({ error: { code: 101, message: "用户未登录" } }) };
  }
  if (pathname === "/api/v4/collections/456/items") {
    return { status: 404, headers: {}, body: "{}" };
  }
  return null;
};

await assert.rejects(
  plugin.capabilities.search.discoverHashtags({ query: "", page: refresh }, context),
  (err) => err.code === "RateLimited" && err.retryAfterSeconds === 45,
);
await assert.rejects(
  plugin.capabilities.notification.page({ filterId: "all", page: refresh }, context),
  (err) => err.code === "AuthenticationRequired",
);
await assert.rejects(
  plugin.capabilities.timeline.page({ timelineId: "collection-456", page: refresh, parameters: {} }, context),
  (err) => err.code === "NotFound",
);
overrideRoute = null;

// Verify Zhihu built-in emoji rendering, comment stickers, and rich typography normalization
overrideRoute = (request) => {
  const { pathname } = new URL(request.url);
  if (pathname === "/api/v4/articles/950") {
    return json({
      id: "950",
      title: "排版与表情测试",
      author: { id: "u1", url_token: "alice", name: "Alice" },
      content:
        '<p>测试默认表情[捂脸]和[doge]，包子表情[666]，未知[不存在]和[toString]</p>' +
        '<p>自带小图<img class="sticker" src="//pic1.zhimg.com/s.png" alt="[惊喜]"></p>' +
        '<p>结论一<sup data-text="参考资料一" data-url="https://link.zhihu.com/?target=https%3A%2F%2Fexample.com%2Fref1" data-draft-node="inline" data-draft-type="reference" data-numero="1"><a href="#ref_1">[1]</a></sup>' +
        '重复引用<sup data-text="参考资料一" data-url="https://example.com/ref1" data-draft-type="reference" data-numero="1">[1]</sup>' +
        '和无链引用<sup data-text="纸质文献" data-draft-type="reference" data-numero="2">[2]</sup></p>' +
        '<p>化学与数学：H<sub>2</sub>O、m<sup>2</sup>、10<sup>-3</sup>、x<sup>n</sup></p>' +
        '<p>行内公式<span class="ztext-math" data-eeimg="1" data-tex="E=mc^2">E=mc^2</span>' +
        '与公式图<img eeimg="2" alt="a^2+b^2=c^2" src="https://www.zhihu.com/equation?tex=a%5E2%2Bb%5E2%3Dc%5E2"></p>' +
        '<hr/>' +
        '<ol start="3"><li><p>第三步</p></li><li>第四步</li></ol>' +
        '<div class="highlight"><pre><code class="language-js">function demo() {\n  return "[捂脸]";\n}</code></pre></div>' +
        '<table><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>A</td><td>100</td></tr></tbody></table>' +
        '<a data-draft-type="link-card" data-text="知乎卡片标题" href="https://link.zhihu.com/?target=https%3A%2F%2Fexample.com%2Fcard"></a>',
      created: 1700000500,
    });
  }
  if (pathname === "/api/v4/articles/951") {
    return json({
      id: "951",
      title: "原生 ReferenceList 测试",
      author: { id: "u1", url_token: "alice", name: "Alice" },
      content:
        '<p>正文<sup data-text="条目" data-url="https://example.com/native" data-draft-type="reference" data-numero="1">[1]</sup></p>' +
        '<h2>参考</h2><ol class="ReferenceList"><li id="ref_1"><a href="#ref_1_0">^</a>条目 <a href="https://example.com/native">link</a></li></ol>',
      created: 1700000500,
    });
  }
  if (pathname === "/api/v4/comment_v5/articles/950/root_comment") {
    return json({
      data: [{
        id: "cs1",
        author: { member: { id: "u2", url_token: "bob", name: "Bob" } },
        content:
          '<p>哈哈太真实了[飙泪笑][狗头]</p>' +
          '<a class="comment_sticker" href="//pic1.zhimg.com/v2-sticker-anim.gif">贴纸</a>' +
          '<img class="comment_sticker" src="//pic2.zhimg.com/v2-sticker-static.png">',
        created_time: 1700000600,
        vote_count: 5,
      }],
      paging: { is_end: true },
    });
  }
  if (pathname === "/api/v3/feed/topstory/recommend") {
    return json({
      data: [{
        type: "feed",
        target: {
          type: "answer",
          id: "952",
          question: { id: "456", title: "测试摘要表情[doge]" },
          content:
            '<p>开头公式<img eeimg="1" alt="x+1" src="https://www.zhihu.com/equation?tex=x%2B1">' +
            '与表情<img class="sticker" src="//pic1.zhimg.com/s.png" alt="[捂脸]">和正文</p>' +
            '<img src="//pic1.zhimg.com/real-cover.jpg">',
          created_time: 1700000600,
        },
      }],
      paging: { is_end: true },
    });
  }
  return null;
};

const richArticle = await plugin.capabilities.article.detail(
  { key: { id: "article:950", host: "www.zhihu.com" } },
  context,
);
const richHtml = richArticle.content.value;
assert.ok(richHtml.includes('<emoji target="https://pic1.zhimg.com/v2-b62e608e405aeb33cd52830218f561ea.png" alt="[捂脸]" />'));
assert.ok(richHtml.includes('<emoji target="https://pic4.zhimg.com/v2-501ff2e1fb7cf3f9326ec5348dc8d84f.png" alt="[doge]" />'));
assert.ok(richHtml.includes('<emoji target="https://pic3.zhimg.com/v2-35808905e85664eda2125a334fc7dff8.png" alt="[666]" />'));
assert.ok(richHtml.includes("未知[不存在]和[toString]"));
assert.ok(richHtml.includes('<img src="https://pic1.zhimg.com/s.png" alt="[惊喜]" />'));
assert.ok(!richHtml.includes('<figure><img src="https://pic1.zhimg.com/s.png"'));
assert.ok(richHtml.includes('<small><a href="https://example.com/ref1">[1]</a></small>'));
assert.ok(richHtml.includes("<small>[2]</small>"));
assert.ok(richHtml.includes("<p><b>参考</b></p>"));
assert.equal((richHtml.match(/参考资料一/g) ?? []).length, 1, "deduplicates repeated footnote references");
assert.ok(richHtml.includes("纸质文献"));
assert.ok(richHtml.includes("H₂O、m²、10⁻³、x<small>n</small>"));
assert.ok(richHtml.includes("<code>E=mc^2</code>"));
assert.ok(richHtml.includes("<blockquote><code>a^2+b^2=c^2</code></blockquote>"));
assert.ok(!richHtml.includes("equation?tex="));
assert.ok(richHtml.includes("<center><small>———</small></center>"));
assert.ok(richHtml.includes("<p>3. 第三步</p><p>4. 第四步</p>"));
assert.ok(richHtml.includes("<blockquote><code>function demo() {<br/>&nbsp;&nbsp;return &quot;[捂脸]&quot;;<br/>}</code></blockquote>"));
assert.ok(richHtml.includes("<blockquote><p><b>项目 | 数值</b></p><p>A | 100</p></blockquote>"));
assert.ok(richHtml.includes('<blockquote><p><a href="https://example.com/card">知乎卡片标题</a></p></blockquote>'));

const richArticleEn = await plugin.capabilities.article.detail(
  { key: { id: "article:950", host: "www.zhihu.com" } },
  { ...context, locale: "en" },
);
assert.ok(richArticleEn.content.value.includes("<p><b>References</b></p>"));

const nativeRefArticle = await plugin.capabilities.article.detail(
  { key: { id: "article:951", host: "www.zhihu.com" } },
  context,
);
assert.equal((nativeRefArticle.content.value.match(/<b>参考<\/b>/g) ?? []).length, 0, "does not duplicate native ReferenceList");
assert.ok(!nativeRefArticle.content.value.includes(">^<"), "strips backlink caret from native ReferenceList");
assert.ok(nativeRefArticle.content.value.includes("<blockquote><p><small>1. 条目 "));

const stickerComments = await plugin.capabilities.article.comments(
  { key: { id: "article:950", host: "www.zhihu.com" }, page: refresh },
  context,
);
const stickerComment = stickerComments.items.find((item) => item.type === "post").post;
assert.ok(stickerComment.content.value.includes('<emoji target="https://pic4.zhimg.com/v2-3bb879be3497db9051c1953cdf98def6.png" alt="[飙泪笑]" />'));
assert.ok(stickerComment.content.value.includes("[狗头]"), "preserves unknown shortcode [狗头]");
assert.ok(!stickerComment.content.value.includes("comment_sticker"));
assert.equal(stickerComment.media.length, 2);
assert.equal(stickerComment.media[0].type, "gif");
assert.equal(stickerComment.media[0].url, "https://pic1.zhimg.com/v2-sticker-anim.gif");
assert.equal(stickerComment.media[1].type, "image");
assert.equal(stickerComment.media[1].url, "https://pic2.zhimg.com/v2-sticker-static.png");

const emojiFeed = await plugin.capabilities.timeline.page(
  { timelineId: "recommend", page: refresh, parameters: {} },
  context,
);
const emojiPost = emojiFeed.items[0].post;
assert.ok(emojiPost.content.value.includes('<emoji target="https://pic4.zhimg.com/v2-501ff2e1fb7cf3f9326ec5348dc8d84f.png" alt="[doge]" />'));
assert.ok(emojiPost.content.value.includes('<emoji target="https://pic1.zhimg.com/v2-b62e608e405aeb33cd52830218f561ea.png" alt="[捂脸]" />'));
assert.equal(emojiPost.media[0].url, "https://pic1.zhimg.com/real-cover.jpg", "skips equation and sticker icons when picking cover image");
overrideRoute = null;

console.log("zhihu plugin tests passed");
