import { replaceZhihuEmojiShortcodes } from "./zhihu-emojis";

const ACCOUNT_CAPABILITIES_CAPABILITY = "flare.datasource.account-capabilities/v1";
const SESSION_CHALLENGE_CAPABILITY = "flare.datasource.session-challenge/v1";
const TIMELINE_CAPABILITY = "flare.datasource.timeline/v1";
const ARTICLE_CAPABILITY = "flare.datasource.article/v1";
const POST_CAPABILITY = "flare.datasource.post/v1";
const COMPOSE_CAPABILITY = "flare.datasource.compose/v2";
const TAB_CATALOG_CAPABILITY = "flare.datasource.tab-catalog/v1";
const NOTIFICATION_CAPABILITY = "flare.datasource.notification/v1";
const SEARCH_CAPABILITY = "flare.datasource.search/v1";
const PROFILE_CAPABILITY = "flare.datasource.profile/v1";

// C1: Strictly read-only plugin; compose/v2 is declared only as a disabled stub so Flare renders read-only Reply counts next to Favourite counts.
const READ_ONLY_COMPOSE_CONFIG: ComposeConfigV2 = {
  supportedTypes: ["reply"],
};

const ACCOUNT_CAPABILITIES: Record<string, string[]> = {
  [ACCOUNT_CAPABILITIES_CAPABILITY]: ["negotiate"],
  [SESSION_CHALLENGE_CAPABILITY]: ["complete"],
  [TIMELINE_CAPABILITY]: ["page"],
  [ARTICLE_CAPABILITY]: ["detail", "comments"],
  [POST_CAPABILITY]: ["detail", "context", "contextTabs", "contextPage"],
  [COMPOSE_CAPABILITY]: ["publish"],
  [TAB_CATALOG_CAPABILITY]: ["page"],
  [NOTIFICATION_CAPABILITY]: ["page"],
  [SEARCH_CAPABILITY]: ["posts", "profiles", "discoverPosts", "discoverProfiles", "discoverHashtags"],
  [PROFILE_CAPABILITY]: [
    "byId",
    "byHandle",
    "timeline",
    "following",
    "followers",
  ],
};

const ZHIHU_HOST = "www.zhihu.com";
const ZHIHU_ORIGIN = "https://www.zhihu.com";
const ZSE93 = "101_3_3.0";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MEMBER_INCLUDE =
  "id,name,url_token,avatar_url,headline,description,cover_url,gender,follower_count,following_count,answer_count,articles_count,is_following,is_followed,user_type";
const ANSWER_DETAIL_INCLUDE =
  "content,excerpt,voteup_count,comment_count,question.title,question.id,question.answer_count,question.follower_count,question.created,author.name,author.url_token,author.avatar_url,author.headline,created_time,updated_time";
const ARTICLE_DETAIL_INCLUDE =
  "content,excerpt,voteup_count,comment_count,author.name,author.url_token,author.avatar_url,author.headline,created,updated,image_url";
const QUESTION_DETAIL_INCLUDE =
  "detail,excerpt,author,answer_count,follower_count,visit_count,topics,created,created_time,updated_time";
const RECOMMEND_PATH = "/api/v3/feed/topstory/recommend";
const PAGE_SIZE = 20;
const UNKNOWN_DATE = "-100001-12-31T23:59:59.999999999Z";
const MAX_PAGE_SIZE = 20;
const PREVIEW_LENGTH = 144;
const SESSION_COOKIE_NAMES = new Set(["z_c0", "d_c0", "_xsrf", "SESSIONID", "KLBRSID"]);
const URL_TOKEN_CACHE = new Map<string, string>();
const COMMENT_CONTEXT = new Map<string, ArticleRef>();
const CHILD_COMMENT_INFO = new Map<string, { isChild: boolean; childCount?: number }>();
const RESOLVED_BARE_IDS = new Map<string, ArticleRef>();

type PluginOptions = {
  hidePaidContent: boolean;
  hideVideoItems: boolean;
  showCommentPreviews: boolean;
  fetchCommentPreviews: boolean;
  filterSearch: boolean;
  collectionQuery: string;
  defaultAnswerSort: "default" | "updated";
  defaultCommentSort: "score" | "ts";
  blockedKeywords: string[];
};

const DEFAULT_OPTIONS: PluginOptions = {
  hidePaidContent: false,
  hideVideoItems: false,
  showCommentPreviews: true,
  fetchCommentPreviews: true,
  filterSearch: true,
  collectionQuery: "",
  defaultAnswerSort: "default",
  defaultCommentSort: "score",
  blockedKeywords: [],
};

function rememberResolvedBareId(id: string, ref: ArticleRef): void {
  if (!id) return;
  if (RESOLVED_BARE_IDS.size >= 200) {
    const oldest = RESOLVED_BARE_IDS.keys().next().value;
    if (oldest !== undefined) RESOLVED_BARE_IDS.delete(oldest);
  }
  RESOLVED_BARE_IDS.set(id, ref);
}

function rememberCommentContext(commentId: string, ref: ArticleRef): void {
  if (!commentId || ref.id === "0") return;
  if (COMMENT_CONTEXT.size >= 500) {
    const oldest = COMMENT_CONTEXT.keys().next().value;
    if (oldest !== undefined) COMMENT_CONTEXT.delete(oldest);
  }
  COMMENT_CONTEXT.set(commentId, ref);
}

function rememberChildCommentInfo(commentId: string, isChild: boolean, childCount?: number): void {
  if (!commentId) return;
  if (CHILD_COMMENT_INFO.size >= 500) {
    const oldest = CHILD_COMMENT_INFO.keys().next().value;
    if (oldest !== undefined) CHILD_COMMENT_INFO.delete(oldest);
  }
  CHILD_COMMENT_INFO.set(commentId, { isChild, childCount });
}

type JsonObject = Record<string, unknown>;
type ZhihuCookie = { name: string; value: string };
type ArticleKind = "answer" | "article" | "pin" | "question";
type ArticleRef = { kind: ArticleKind; id: string };
type AuthState = { cookies: ZhihuCookie[]; dc0: string; xsrf: string; userAgent?: string };
type ReplyPreviewV1 = {
  items: PostV1[];
  target?: NavigationTargetV1;
  totalCount?: number;
};
type PostPresentationWithReplyPreview = PostPresentationV1 & {
  replyPreview?: ReplyPreviewV1;
};

defineFlareSocialPlugin({
  login: {
    browser: {
      async begin(_request, context) {
        return { type: "webCookie", startUrl: context.origin + "/signin?next=%2F" };
      },
      async check(request, context) {
        const path = "/api/v4/me";
        const probeUrl = context.origin + path;
        const cookies = request.cookies.cookies
          .filter((cookie) => cookie.sourceUrl === probeUrl && cookie.value)
          .map(({ name, value }) => ({ name, value }));
        const userAgent = sanitizeUserAgent(request.userAgent);
        const auth: AuthState = {
          cookies,
          dc0: cookieValue(cookies, "d_c0"),
          xsrf: cookieValue(cookies, "_xsrf"),
          ...(userAgent ? { userAgent } : {}),
        };
        if (!hasCookie(cookies, "z_c0") || !auth.dc0) {
          return { type: "pending" };
        }
        const response = await hostRequest({
          url: probeUrl,
          cookies,
          headers: await signedHeaders(path, auth),
        });
        if (response.status === 401 || response.status === 403) {
          return { type: "pending" };
        }
        if (response.status < 200 || response.status >= 300) {
          fail("Remote", "error.loginVerifyRejected", "知乎拒绝了登录校验请求");
        }
        const root = parseJsonObject(response.body);
        if (!root || asObject(root.error) || root.user_type === "guest") {
          return { type: "pending" };
        }
        const userId = text(root.id).trim();
        if (!userId) return { type: "pending" };
        const name = text(root.name).trim();
        const urlToken = text(root.url_token).trim();
        const mergedCookies = mergeCookieUpdates(cookies, parseSetCookieHeaders(response.headers));
        const finalAuth: AuthState = {
          cookies: mergedCookies,
          dc0: cookieValue(mergedCookies, "d_c0") || auth.dc0,
          xsrf: cookieValue(mergedCookies, "_xsrf") || auth.xsrf,
          ...(userAgent ? { userAgent } : {}),
        };
        return {
          type: "success",
          value: {
            accountId: userId,
            origin: context.origin,
            credential: {
              ...finalAuth,
              userId,
              urlToken,
              userName: name,
              avatarUrl: text(root.avatar_url),
            },
            profile: {
              key: { id: userId, host: accountHost(context) },
              handle: urlToken || name || userId,
              displayName: name || urlToken || userId,
              avatarUrl: normalizeMediaUrl(text(root.avatar_url)),
              url: "https://www.zhihu.com/people/" + encodeURIComponent(urlToken || userId),
            },
            capabilities: ACCOUNT_CAPABILITIES,
            composeConfig: READ_ONLY_COMPOSE_CONFIG,
          },
        };
      },
    },
  },
  capabilities: {
    accountCapabilities: {
      async negotiate() {
        await readAuth();
        return {
          capabilities: ACCOUNT_CAPABILITIES,
          composeConfig: READ_ONLY_COMPOSE_CONFIG,
        };
      },
    },
    compose: {
      async publish() {
        // C1: Never issue write mutations to Zhihu.
        fail("Unsupported", "error.readOnly", "知乎插件为只读模式，不支持回复或发帖");
      },
    },
    sessionChallenge: {
      complete: completeSessionChallenge,
    },
    timeline: {
      async page(request, context) {
        if (request.page.direction === "newer") {
          fail("Unsupported", "error.timelineNewerUnsupported", "知乎时间线不支持更新方向的分页");
        }
        if (request.timelineId === "recommend") {
          return loadRecommend(request.page, context);
        }
        if (request.timelineId === "hot") {
          return loadHot(request.page, context);
        }
        if (request.timelineId === "following") {
          return loadFollowing(request.page, context);
        }
        const collection = /^collection-(\d+)$/.exec(request.timelineId);
        if (collection) {
          const options = await readOptions();
          return options.collectionQuery
            ? searchCollection(collection[1], options.collectionQuery, request.page, context, options)
            : loadCollection(collection[1], request.page, context, options);
        }
        fail("Unsupported", "error.timelineUnknown", "未知的知乎时间线：{id}", { id: request.timelineId });
      },
    },
    tabCatalog: {
      page: loadCollectionTabs,
    },
    notification: {
      async page(request, context) {
        return loadNotifications(request.page, context);
      },
    },
    search: {
      async posts(request, context) {
        const collection = /^收藏[:：](\d+)\s+(.+)$/.exec(request.query.trim());
        if (collection) return searchCollection(collection[1], collection[2], request.page, context);
        const saved = await readOptions();
        const options = saved.filterSearch ? saved : DEFAULT_OPTIONS;
        return loadSearch(request, "general", context, (result) => {
          if (options.hidePaidContent && isPaidTarget(undefined, result)) return undefined;
          const post = mapFeedTarget(result, context, undefined, options);
          if (post && isKeywordBlocked(post, options.blockedKeywords)) return undefined;
          return post ? { type: "post", post } : undefined;
        });
      },
      async profiles(request, context) {
        return loadSearch(request, "people", context, (result) =>
          result.type === "people" ? mapAuthor(result, context) : undefined);
      },
      async discoverPosts(request, context) {
        return loadHot(request.page, context);
      },
      async discoverProfiles(request, context) {
        const recommendations = await loadRecommend(request.page, context);
        const profiles = new Map<string, ProfileV1>();
        for (const item of recommendations.items ?? []) {
          if (item.type !== "post" || !item.post.author) continue;
          const author = item.post.author;
          profiles.set(author.key.id, author);
        }
        return { ...recommendations, items: [...profiles.values()] };
      },
      async discoverHashtags(request, context) {
        const root = await apiGet("/api/v4/search/hot_search", context);
        const limit = clampLimit(request.page.limit);
        const words = new Set<string>();
        for (const value of asArray(asObject(root.top_search)?.words)) {
          const query = text(asObject(value)?.query).trim();
          if (query && query.length <= 1_024) words.add(query);
          if (words.size === limit) break;
        }
        return { items: [...words].map((name) => ({ name })), endReached: true };
      },
    },
    post: {
      async detail(request, context) {
        const commentsRef = parseCommentsKey(request.key.id);
        if (commentsRef) {
          const post = await loadContentPreview(commentsRef, context);
          return {
            post: {
              ...post,
              key: request.key,
              media: undefined,
              target: post.target ?? { type: "article", key: post.key },
            },
          };
        }
        const commentId = parseCommentKey(request.key.id);
        if (commentId) {
          return { post: await loadCommentPost(commentId, request.key, context) };
        }
        const ref = parseArticleKey(request.key.id);
        if (ref && /^(?:article|pin)-preview:/.test(request.key.id)) {
          return { post: await loadContentPreview(ref, context) };
        }
        if (ref?.kind === "answer" && !request.key.id.startsWith("answer-detail:")) {
          return loadCachedAnswerPost(ref, request.key.id, context);
        }
        if (ref && ref.kind !== "question") return loadContentPostDetail(ref, context, request.key);
        if (/^\d+$/.test(request.key.id)) {
          return loadBareDeepLinkDetail(request.key.id, context);
        }
        return { post: await loadQuestionPost(request.key.id, context) };
      },
      async contextTabs(request, context) {
        const options = await readOptions();
        const directRef = contentCommentsRef(request.key.id) ?? await resolvedContentRef(request.key.id, context);
        if (directRef) {
          return {
            tabs: [{
              id: "comments",
              title: { key: "contextTab.comments", fallback: "Comments" },
              filter: {
                defaultOptionId: options.defaultCommentSort,
                options: [
                  { id: "score", title: { key: "contextFilter.score", fallback: "Default" } },
                  { id: "ts", title: { key: "contextFilter.ts", fallback: "Newest" } },
                ],
              },
            }],
            replyTabId: "comments",
          };
        }
        const commentId = parseCommentKey(request.key.id);
        if (commentId) {
          const info = CHILD_COMMENT_INFO.get(commentId);
          if (info?.isChild || info?.childCount === 0) {
            return { tabs: [] };
          }
          return {
            tabs: [{
              id: "replies",
              title: { key: "contextTab.replies", fallback: "Replies" },
              filter: {
                defaultOptionId: "ts",
                options: [
                  { id: "ts", title: { key: "contextFilter.childTs", fallback: "Default" } },
                  { id: "score", title: { key: "contextFilter.childScore", fallback: "Top" } },
                ],
              },
            }],
          };
        }
        if (/^(?:question:)?\d+$/.test(request.key.id)) {
          return {
            tabs: [{
              id: "answers",
              title: { key: "contextTab.answers", fallback: "Answers" },
              filter: {
                defaultOptionId: options.defaultAnswerSort,
                options: [
                  { id: "default", title: { key: "contextFilter.default", fallback: "Default" } },
                  { id: "updated", title: { key: "contextFilter.updated", fallback: "Newest" } },
                ],
              },
            }],
          };
        }
        return { tabs: [] };
      },
      async contextPage(request, context) {
        const options = await readOptions();
        const commentsRef = contentCommentsRef(request.key.id) ?? await resolvedContentRef(request.key.id, context);
        if (commentsRef) {
          const orderBy = request.filterId === "ts"
            ? "ts"
            : request.filterId === "score"
              ? "score"
              : options.defaultCommentSort;
          return loadRootComments(commentsRef, request.page, context, orderBy, false, options);
        }
        const commentId = parseCommentKey(request.key.id);
        if (commentId) {
          const orderBy = request.filterId === "score" ? "score" : "ts";
          return loadChildComments(commentId, orderBy, request.page, context);
        }
        if (/^(?:question:)?\d+$/.test(request.key.id)) {
          const order = request.filterId === "updated"
            ? "updated"
            : request.filterId === "default"
              ? "default"
              : options.defaultAnswerSort;
          return loadQuestionAnswers(request.key.id, request.page, context, false, order);
        }
        return { items: [], endReached: true };
      },
      async context(request, context) {
        const options = await readOptions();
        const ref = contentCommentsRef(request.key.id) ?? await resolvedContentRef(request.key.id, context);
        if (ref) return loadRootComments(ref, request.page, context, options.defaultCommentSort, false, options);
        const commentId = parseCommentKey(request.key.id);
        if (commentId) {
          const info = CHILD_COMMENT_INFO.get(commentId);
          if (info?.isChild || info?.childCount === 0) return { items: [], endReached: true };
          return loadChildComments(commentId, "ts", request.page, context);
        }
        return loadQuestionAnswers(request.key.id, request.page, context, true, options.defaultAnswerSort);
      },
    },
    article: {
      async detail(request, context) {
        const ref = parseArticleKey(request.key.id);
        if (!ref) fail("NotFound", "error.contentInvalidId", "无法识别这条知乎内容");
        if (ref.kind === "question") return loadQuestionArticle(ref.id, request.key, context);
        const root = await loadContent(ref, context);
        if (ref.kind === "pin") return mapPinDetail(root, request.key, ref.id, context);
        return mapArticleDetail(ref, root, request.key, context);
      },
      async comments(request, context) {
        const options = await readOptions();
        const ref = parseArticleKey(request.key.id);
        if (!ref) fail("NotFound", "error.contentInvalidId", "无法识别这条知乎内容");
        if (ref.kind === "question") {
          const result = await loadQuestionAnswers(ref.id, request.page, context, false, options.defaultAnswerSort);
          if (request.page.direction === "refresh" && request.page.limit > 1 && result.items?.length) {
            const chinese = context.locale.toLowerCase().startsWith("zh");
            result.items.unshift({
              type: "message",
              message: {
                key: { id: "answers-entry:" + ref.id, host: accountHost(context) },
                createdAt: UNKNOWN_DATE,
                icon: "List",
                text: chinese ? "按默认 / 最新排序查看全部回答 ›" : "Sort & view all answers ›",
                target: { type: "post", key: { id: "question:" + ref.id, host: accountHost(context) } },
              },
            });
          }
          return result;
        }
        if (request.page.direction === "newer") {
          fail("Unsupported", "error.commentsNewerUnsupported", "知乎评论不支持更新方向的分页");
        }
        return loadRootComments(ref, request.page, context, options.defaultCommentSort, true, options);
      },
    },
    profile: {
      async byId(request, context) {
        const member = await fetchMember(request.key.id, context);
        return mapMemberProfile(member, request.key.id, context);
      },
      async byHandle(request, context) {
        const handle = request.handle.trim();
        if (!handle) fail("NotFound", "error.handleEmpty", "知乎用户名不能为空");
        const member = await fetchMember(handle, context);
        const id = memberIdOf(member) || handle;
        return mapMemberProfile(member, id, context);
      },
      async timeline(request, context) {
        const tabId = request.tabId || "answers";
        if (tabId !== "answers" && tabId !== "articles" && tabId !== "pins") {
          fail("Unsupported", "error.profileTabUnknown", "未知的知乎个人页标签：{tab}", { tab: tabId });
        }
        if (request.page.direction === "newer") {
          fail("Unsupported", "error.profileNewerUnsupported", "知乎个人页不支持更新方向的分页");
        }
        const offset = parseOffset(request.page);
        const limit = clampLimit(request.page.limit);
        const memberId = await memberSubresourceId(request.profile.id, context);
        const path =
          "/api/v4/members/" +
          encodeURIComponent(memberId) +
          "/" +
          tabId +
          "?offset=" +
          String(offset) +
          "&limit=" +
          String(limit);
        const root = await apiGet(path, context);
        const options = await readOptions();
        const items: TimelineItemV1[] = [];
        for (const value of asArray(root.data)) {
          const obj = asObject(value);
          if (!obj || (options.hidePaidContent && isPaidTarget(undefined, obj))) continue;
          const post =
            tabId === "answers"
              ? mapAnswerPreview(obj, undefined, context)
              : tabId === "articles"
                ? mapArticlePreview(obj, undefined, context)
                : mapPinPreview(obj, context);
          if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
        }
        return pageFromOffset(root, offset, limit, items);
      },
      async following(request, context) {
        return loadPeople(request.key.id, "followees", request.page, context);
      },
      async followers(request, context) {
        return loadPeople(request.key.id, "followers", request.page, context);
      },
    },
  },
});

function contentEndpoint(ref: ArticleRef): string {
  return "/api/v4/" + ref.kind + "s/" + ref.id;
}

async function loadContent(ref: ArticleRef, context: PluginInvocationContextV1): Promise<JsonObject> {
  const include = ref.kind === "pin" ? "topics" :
    (ref.kind === "answer" ? ANSWER_DETAIL_INCLUDE : ARTICLE_DETAIL_INCLUDE) + ",reaction,relationship.voting";
  const root = await apiGet(contentEndpoint(ref) + "?include=" + include, context, true);
  if (!root || root.is_deleted === true) fail("NotFound", "error.contentNotFound", "这条知乎内容不存在或已被删除");
  return root;
}

async function loadContentPostDetail(
  ref: ArticleRef,
  context: PluginInvocationContextV1,
  key?: EntityKeyV1,
  resolved?: JsonObject,
): Promise<{ post: PostV1; presentation?: PostPresentationV1 }> {
  const root: JsonObject = { ...(resolved ?? await loadContent(ref, context)), id: ref.id };
  const post = ref.kind === "pin" ? mapPinPreview(root, context) :
    ref.kind === "answer" ? mapAnswerPreview(root, undefined, context) :
    mapArticlePreview(root, undefined, context);
  if (!post) fail("InvalidResponse", "error.contentIncomplete", "知乎内容资料不完整");

  const article = ref.kind === "pin"
    ? mapPinDetail(root, post.key, ref.id, context)
    : mapArticleDetail(ref, root, post.key, context, false);
  const title = ref.kind === "pin" ? pinTitle(root) : article.title;
  const answerCount = numberOrUndefined(asObject(root.question)?.answer_count);
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const questionLink = (chinese ? "查看问题" : "View question") +
    (answerCount === undefined ? "" : " · " + answerCount + (chinese ? " 个回答" : answerCount === 1 ? " answer" : " answers")) + " ›";
  const bodyHtml = article.content.value;
  const content = (title ? "<h2><b>" + escapeHtml(title) + "</b></h2>" : "") + bodyHtml;
  const questionId = ref.kind === "answer" ? answerQuestionId(root) : undefined;
  return {
    post: {
      ...post,
      target: undefined,
      key: key ?? post.key,
      content: { format: "html", value: content },
      sourceLanguages: zhihuSourceLanguages(title, stripTags(bodyHtml)),
      media: imageMedia(article.coverUrl ?? "", (key ?? post.key).id + "-cover"),
      mediaClickPolicy: "openMedia",
    },
    ...(questionId ? {
      presentation: {
        message: {
          key: { ...post.key, id: "question-jump:" + ref.id },
          createdAt: post.createdAt,
          icon: "List",
          text: questionLink,
          target: { type: "post", key: { id: questionId, host: post.key.host } },
        },
      },
    } : {}),
  };
}

async function loadCachedAnswerPost(
  ref: ArticleRef,
  keyId: string,
  context: PluginInvocationContextV1,
): Promise<{ post: PostV1; presentation: PostPresentationV1 }> {
  // C2: Old cached answer cards still open post.detail with the feed key.
  // Keep that shared cache entry a preview and open the full answer under its own key.
  const post = await loadContentPreview(ref, context, keyId.startsWith("answer:"));
  return {
    post,
    presentation: {
      message: {
        key: { ...post.key, id: "read-answer:" + ref.id },
        createdAt: post.createdAt,
        text: context.locale.toLowerCase().startsWith("zh") ? "阅读全文 ›" : "Read full answer ›",
        target: post.target,
      },
    },
  };
}

async function loadContentPreview(
  ref: ArticleRef,
  context: PluginInvocationContextV1,
  showQuestionTitle = true,
): Promise<PostV1> {
  const root: JsonObject = { ...await loadContent(ref, context), id: ref.id };
  const post = ref.kind === "pin" ? mapPinPreview(root, context) :
    ref.kind === "answer" ? mapAnswerPreview(root, undefined, context, undefined, showQuestionTitle) :
    mapArticlePreview(root, undefined, context);
  if (!post) fail("InvalidResponse", "error.contentIncomplete", "知乎内容资料不完整");
  return post;
}

function readOnlyPostActions(
  voteCount: number | undefined,
  replyCount?: number | undefined,
): ActionDescriptorV1[] | undefined {
  // C1: Keep reply and vote counts visible as disabled read-only indicators; never expose write actions.
  const actions: ActionDescriptorV1[] = [];
  if (replyCount !== undefined) actions.push({ action: "Reply", enabled: false, count: replyCount });
  if (voteCount !== undefined) actions.push({ action: "Favourite", enabled: false, count: voteCount });
  return actions.length ? actions : undefined;
}

type ResolvedLink = { ref: ArticleRef; body: JsonObject };
const resolving = new Map<string, Promise<ResolvedLink>>();
let pendingDetail: { key: string; expires: number; result: ResolvedLink } | undefined;

function resolutionKey(id: string, context: PluginInvocationContextV1): string {
  return JSON.stringify([context.origin, context.accountId, id]);
}

async function resolvedContentRef(id: string, context: PluginInvocationContextV1): Promise<ArticleRef | undefined> {
  if (!/^\d+$/.test(id)) return undefined;
  const ref = RESOLVED_BARE_IDS.get(resolutionKey(id, context)) ?? (await resolveLink(id, context)).ref;
  return ref.kind === "question" ? undefined : ref;
}

async function resolveLink(id: string, context: PluginInvocationContextV1): Promise<ResolvedLink> {
  const key = resolutionKey(id, context);
  if (pendingDetail?.key === key && pendingDetail.expires > Date.now()) return pendingDetail.result;
  const pending = resolving.get(key);
  if (pending) return pending;
  const query = async (): Promise<ResolvedLink> => {
    const known = RESOLVED_BARE_IDS.get(key);
    const kinds: ArticleKind[] = known ? [known.kind] : ["question", "answer", "pin"];
    for (const kind of kinds) {
      const ref = { kind, id };
      const include = kind === "question" ? QUESTION_DETAIL_INCLUDE :
        kind === "pin" ? "topics" : ANSWER_DETAIL_INCLUDE + ",reaction,relationship.voting";
      const body = await apiRequest("GET", contentEndpoint(ref) + "?include=" + include, context, true);
      if (!body || body.is_deleted === true) continue;
      rememberResolvedBareId(key, ref);
      const result = { ref, body };
      pendingDetail = { key, expires: Date.now() + 15000, result };
      return result;
    }
    fail("NotFound", "error.contentNotFound", "这条知乎内容不存在或已被删除");
  };
  resolving.set(key, query());
  try {
    return await resolving.get(key)!;
  } finally {
    resolving.delete(key);
  }
}

async function loadBareDeepLinkDetail(
  id: string,
  context: PluginInvocationContextV1,
): Promise<{ post: PostV1; presentation?: PostPresentationV1 }> {
  const { ref, body } = await resolveLink(id, context);
  if (pendingDetail?.result.body === body) pendingDetail = undefined;
  if (ref.kind !== "question") return loadContentPostDetail(ref, context, { id, host: accountHost(context) }, body);
  const post = mapQuestionPreview({ ...body, id }, context, undefined, undefined, true);
  if (!post) fail("InvalidResponse", "error.questionIncomplete", "知乎问题资料不完整");
  return { post: { ...post, key: { ...post.key, id } } };
}

async function completeSessionChallenge(
  request: SessionChallengeCompleteRequestV1,
  context: PluginInvocationContextV1,
): Promise<SessionChallengeResultV1> {
  const path = "/api/v4/me";
  const probeUrl = context.origin + path;
  const stored = await readCredentialSnapshot();
  const baseObj = asObject(stored.value) ?? {};
  const existingCookies = parseStoredCookies(baseObj.cookies);
  const incomingCookies = request.cookies.cookies
    .filter((cookie) => (cookie.sourceUrl === probeUrl || cookie.sourceUrl.startsWith(context.origin + "/")) && cookie.value)
    .map(({ name, value }) => ({ name, value }));
  const mergedCookies = mergeCookieUpdates(existingCookies, incomingCookies);
  const userAgent = sanitizeUserAgent(request.userAgent) ?? sanitizeUserAgent(text(baseObj.userAgent));
  const dc0 = cookieValue(mergedCookies, "d_c0") || text(baseObj.dc0);
  const xsrf = cookieValue(mergedCookies, "_xsrf") || cookieValue(mergedCookies, "xsrf") || text(baseObj.xsrf);
  if (!hasCookie(mergedCookies, "z_c0") || !dc0) {
    return { type: "pending" };
  }
  const auth: AuthState = {
    cookies: mergedCookies,
    dc0,
    xsrf,
    ...(userAgent ? { userAgent } : {}),
  };
  const response = await hostRequest({
    url: probeUrl,
    cookies: mergedCookies,
    headers: await signedHeaders(path, auth),
  });
  if (response.status === 401) {
    fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
  }
  if (response.status === 403) {
    const error = asObject(parseJsonObject(response.body)?.error);
    const errorCode = text(error?.code).trim();
    const message = text(error?.message).trim();
    if (errorCode === "101" || /未经过验证|登录/.test(message)) {
      fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
    }
    return { type: "pending" };
  }
  if (response.status < 200 || response.status >= 300) {
    return { type: "pending" };
  }
  const root = parseJsonObject(response.body);
  if (!root || asObject(root.error)) {
    const error = asObject(root?.error);
    if (text(error?.code).trim() === "101") {
      fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
    }
    return { type: "pending" };
  }
  if (root.user_type === "guest" || !text(root.id).trim()) {
    fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
  }
  const verifiedId = text(root.id).trim();
  if (verifiedId !== context.accountId || (baseObj.userId && verifiedId !== baseObj.userId)) {
    fail("AuthenticationRequired", "error.accountMismatch", "请使用原知乎账号完成验证");
  }
  const finalCookies = mergeCookieUpdates(mergedCookies, parseSetCookieHeaders(response.headers));
  const nextCredential: JsonValue = {
    ...baseObj,
    cookies: finalCookies,
    dc0: cookieValue(finalCookies, "d_c0") || dc0,
    xsrf: cookieValue(finalCookies, "_xsrf") || xsrf,
    ...(userAgent ? { userAgent } : {}),
  } as JsonValue;
  if (!stored.revision || !await flare.credential.replace(nextCredential, { expectedRevision: stored.revision })) {
    return { type: "pending" };
  }
  return { type: "completed" };
}

async function readOptions(): Promise<PluginOptions> {
  if (typeof flare?.storage?.open !== "function") return DEFAULT_OPTIONS;
  try {
    const snapshot = await flare.storage.open("options").read();
    const values = asObject(snapshot?.values) ?? {};
    const rawKeywords = text(values.blockedKeywords);
    const blockedKeywords = rawKeywords
      .split(/[\r\n,，]+/)
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 64);
    return {
      hidePaidContent: typeof values.hidePaidContent === "boolean" ? values.hidePaidContent : DEFAULT_OPTIONS.hidePaidContent,
      hideVideoItems: typeof values.hideVideoItems === "boolean" ? values.hideVideoItems : DEFAULT_OPTIONS.hideVideoItems,
      filterSearch: values.filterSearch !== false,
      collectionQuery: text(values.collectionQuery).trim(),
      fetchCommentPreviews: values.previewMode !== "light" && values.previewMode !== "off",
      showCommentPreviews: values.previewMode !== "off" && values.showCommentPreviews !== false,
      defaultAnswerSort: values.defaultAnswerSort === "updated" ? "updated" : "default",
      defaultCommentSort: values.defaultCommentSort === "ts" ? "ts" : "score",
      blockedKeywords,
    };
  } catch {
    return DEFAULT_OPTIONS;
  }
}

function isPaidTarget(entry: JsonObject | undefined, target: JsonObject | undefined): boolean {
  for (const obj of [entry, target]) {
    if (!obj) continue;
    const type = text(obj.type).toLowerCase();
    if (type === "market_card" || type === "paid_column" || type === "edu_card") return true;
    if (obj.is_paid === true || obj.paid_info != null || obj.payment_info != null) return true;
    if (asObject(obj.reaction)?.is_paid === true) return true;
    const label = text(asObject(obj.label_info)?.text) || text(asObject(obj.tag_area)?.text);
    if (/盐选|付费/.test(label)) return true;
  }
  return false;
}

function isKeywordBlocked(post: PostV1, keywords: string[]): boolean {
  if (!keywords.length) return false;
  const haystack = stripTags(post.content.value).toLowerCase();
  return keywords.some((keyword) => haystack.includes(keyword));
}

function answerQuestionId(answer: JsonObject): string | undefined {
  const question = asObject(answer.question);
  return numericId(question?.id_str) ?? numericId(question?.id) ?? numericId(answer.question_id);
}

function questionIdFromKey(key: string): string {
  const id = /^(?:question:)?(\d+)$/.exec(key)?.[1];
  if (!id) fail("NotFound", "error.questionInvalidId", "无法识别这个知乎问题");
  return id;
}

function questionTopics(question: JsonObject): string[] {
  const topics: string[] = [];
  const seen = new Set<string>();
  for (const entry of asArray(question.topics)) {
    const name = decodeEntities(text(asObject(entry)?.name)).replace(/[\r\n\t]+/g, " ").trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      topics.push(name);
    }
  }
  return topics;
}

function questionStatsParts(question: JsonObject, context: PluginInvocationContextV1): string[] {
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const parts: string[] = [];
  const answerCount = numberOrUndefined(question.answer_count);
  if (answerCount !== undefined) {
    parts.push(String(answerCount) + (chinese ? " 个回答" : (answerCount === 1 ? " answer" : " answers")));
  }
  const followerCount = numberOrUndefined(question.follower_count);
  if (followerCount !== undefined) {
    parts.push(String(followerCount) + (chinese ? " 人关注" : (followerCount === 1 ? " follower" : " followers")));
  }
  return parts;
}

function questionAskerByline(question: JsonObject, context: PluginInvocationContextV1): string | undefined {
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const asker = sanitizeSingleLine(decodeEntities(text(asObject(question.author)?.name)), 120);
  if (!asker) return undefined;
  return chinese ? asker + " 提问" : "Asked by " + asker;
}

async function fetchQuestion(id: string, context: PluginInvocationContextV1): Promise<JsonObject> {
  const question = await apiGet(
    "/api/v4/questions/" + id + "?include=" + QUESTION_DETAIL_INCLUDE,
    context,
    true,
  );
  if (!question) fail("NotFound", "error.questionNotFound", "这个知乎问题不存在或已被删除");
  return question;
}

async function loadQuestionArticle(
  id: string,
  key: EntityKeyV1,
  context: PluginInvocationContextV1,
): Promise<ArticleV1> {
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const question = await fetchQuestion(id, context);
  const title = decodeEntities(text(question.title) || text(question.name)).trim() ||
    (chinese ? "知乎问题" : "Zhihu Question");
  const detailRaw = text(question.detail) || text(question.excerpt);
  const detailHtml = detailRaw.trim() ? cleanHtml(detailRaw, true, { chinese }).trim() : "";
  const topics = questionTopics(question);
  const topicsHtml = topics.length
    ? "<p><small>" + escapeHtml((chinese ? "话题：" : "Topics: ") + topics.join(" · ")) + "</small></p>"
    : "";
  const bodyHtml = [topicsHtml, detailHtml && detailHtml !== " " ? detailHtml : ""].filter(Boolean).join("\n");
  const stats = questionStatsParts(question, context);
  const siteName = sanitizeSingleLine([chinese ? "知乎问题" : "Zhihu Question", ...stats].join(" · "));
  const byline = questionAskerByline(question, context);
  const createdAt = isoFromTimestamp(question.created ?? question.created_time ?? question.updated_time);
  return {
    key,
    title,
    attribution: {
      siteName,
      ...(byline ? { byline } : {}),
    },
    ...(createdAt ? { createdAt } : {}),
    content: { format: "html", value: bodyHtml || " " },
    url: ZHIHU_ORIGIN + "/question/" + encodeURIComponent(id),
    ...(bodyHtml ? { blocks: [{ type: "text", content: { format: "html", value: bodyHtml } }] } : {}),
  } as ArticleV1;
}

async function loadQuestionPost(
  keyId: string,
  context: PluginInvocationContextV1,
): Promise<PostV1> {
  const id = questionIdFromKey(keyId);
  const question = await fetchQuestion(id, context);
  const post = mapQuestionPreview({ ...question, id }, context, undefined, undefined, true);
  if (!post) fail("InvalidResponse", "error.questionIncomplete", "知乎问题资料不完整");
  return { ...post, key: { ...post.key, id: keyId } };
}

async function loadQuestionAnswers(
  keyId: string,
  page: PageRequestV1,
  context: PluginInvocationContextV1,
  includeRootQuestion: boolean,
  order: "default" | "updated" = "default",
): Promise<PageV1<TimelineItemV1>> {
  if (page.direction === "newer") fail("Unsupported", "error.questionNewerUnsupported", "知乎问题不支持更新方向的分页");
  const id = questionIdFromKey(keyId);
  const limit = clampLimit(page.limit);
  const refresh = includeRootQuestion && page.direction === "refresh";
  const answerLimit = refresh ? limit - 1 : limit;
  if (answerLimit === 0) {
    const post = await loadQuestionPost(keyId, context);
    return { items: [{ type: "post", post }], olderCursor: "0", endReached: false };
  }
  const endpoint = "/api/v4/questions/" + id + "/feeds";
  const path = pagedPath(endpoint, "?limit=" + answerLimit + "&order=" + order, page);
  const [root, response] = await Promise.all([
    refresh ? loadQuestionPost(keyId, context) : undefined,
    apiGet(path, context),
  ]);
  const options = await readOptions();
  const items: TimelineItemV1[] = root ? [{ type: "post", post: root }] : [];
  for (const value of asArray(response.data)) {
    const entry = asObject(value);
    const answer = asObject(entry?.target);
    if (!answer || answer.type !== "answer" || (options.hidePaidContent && isPaidTarget(entry, answer))) continue;
    const question = asObject(answer.question);
    const post = mapAnswerPreview({ ...answer, question: { ...question, id } }, undefined, context, undefined, false);
    if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
  }
  return pageFromNextUrl(response, endpoint, path, items);
}

async function loadRootComments(
  ref: ArticleRef,
  page: PageRequestV1,
  context: PluginInvocationContextV1,
  orderBy: "score" | "ts" = "score",
  includeSortBanner = false,
  options?: PluginOptions,
): Promise<PageV1<TimelineItemV1>> {
  if (page.direction === "newer") {
    fail("Unsupported", "error.commentsNewerUnsupported", "知乎评论不支持更新方向的分页");
  }
  const resolvedOptions = options ?? await readOptions();
  const endpoint = "/api/v4/comment_v5/" + ref.kind + "s/" + ref.id + "/root_comment";
  const path = pagedPath(endpoint, "?order_by=" + orderBy + "&limit=" + clampLimit(page.limit), page);
  const root = await apiGet(path, context);
  const comments = asArray(root.data).map(asObject).filter((comment) => comment !== undefined);
  const previews = new Map<string, unknown[]>();
  if (resolvedOptions.showCommentPreviews) {
    const missing = new Map<string, number>();
    for (const comment of comments) {
      const id = text(comment.id).trim();
      if (!id) continue;
      const children = asArray(comment.child_comments).filter(child => text(asObject(child)?.id).trim());
      if (children.length) {
        previews.set(id, children);
        missing.delete(id);
        continue;
      }
      const count = numberOrUndefined(comment.child_comment_count) ?? 0;
      if (resolvedOptions.fetchCommentPreviews && count > 0 && !previews.has(id)) missing.set(id, count);
    }
    const candidates = [...missing].sort((a, b) => Number(b[1] === 1) - Number(a[1] === 1)).slice(0, 4);
    let stop = false;
    for (let i = 0; i < candidates.length && !stop; i += 2) {
      await Promise.all(candidates.slice(i, i + 2).map(async ([id]) => {
        try {
          const response = await apiGet(childCommentEndpoint(id) + "?order_by=ts&limit=2", context, true);
          previews.set(id, asArray(response.data));
        } catch (error) {
          // C3: Keep the root comments and navigation usable if optional previews are unavailable.
          if (asObject(error)?.code !== "NotFound") stop = true;
        }
      }));
    }
  }
  const items = comments.flatMap((comment) => {
    const post = mapComment(comment, ref, context);
    if (!post) return [];
    const children = previews.get(text(comment.id).trim()) ?? [];
    return [resolvedOptions.showCommentPreviews ? commentItem(post, children, ref, context) : { type: "post" as const, post }];
  });
  if (includeSortBanner && page.direction === "refresh" && page.limit > 1 && items.length > 0) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    items.unshift({
      type: "message",
      message: {
        key: { id: "comments-entry:" + ref.kind + ":" + ref.id, host: accountHost(context) },
        createdAt: UNKNOWN_DATE,
        icon: "Messages",
        text: chinese ? "按默认 / 最新排序查看全部评论 ›" : "Sort & view all comments ›",
        target: { type: "post", key: { id: "comments:" + ref.kind + ":" + ref.id, host: accountHost(context) } },
      },
    });
  }
  return pageFromNextUrl(root, endpoint, path, items);
}

function childCommentEndpoint(commentId: string): string {
  return "/api/v4/comment_v5/comment/" + encodeURIComponent(commentId) + "/child_comment";
}

async function loadChildComments(
  commentId: string,
  orderBy: "ts" | "score",
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<TimelineItemV1>> {
  if (page.direction === "newer") {
    fail("Unsupported", "error.commentsNewerUnsupported", "知乎评论不支持更新方向的分页");
  }
  const endpoint = childCommentEndpoint(commentId);
  const path = pagedPath(endpoint, "?order_by=" + orderBy + "&limit=" + clampLimit(page.limit), page);
  const root = await apiGet(path, context);
  const parentRef = COMMENT_CONTEXT.get(commentId) ?? inferCommentArticleRef(asObject(root.root));
  const items: TimelineItemV1[] = [];
  for (const value of asArray(root.data)) {
    const item = mapComment(value, parentRef, context, false, true);
    if (item) items.push({ type: "post", post: item });
  }
  return pageFromNextUrl(root, endpoint, path, items);
}

async function loadCommentPost(
  commentId: string,
  key: EntityKeyV1,
  context: PluginInvocationContextV1,
): Promise<PostV1> {
  const endpoint = childCommentEndpoint(commentId);
  const response = await apiGet(endpoint + "?order_by=ts&limit=1", context, true);
  const rootComment = asObject(response?.root);
  if (!rootComment) {
    fail("NotFound", "error.commentNotFound", "这条知乎评论不存在或已被删除");
  }
  const ref = COMMENT_CONTEXT.get(commentId) ?? inferCommentArticleRef(rootComment);
  const replyCommentId = text(rootComment.reply_comment_id).trim();
  const isChild = Boolean(replyCommentId && replyCommentId !== "0");
  const post = mapComment(rootComment, ref, context, key.id.startsWith("comment:"), isChild);
  if (!post) fail("NotFound", "error.commentNotFound", "这条知乎评论不存在或已被删除");
  return { ...post, key };
}

function inferCommentArticleRef(comment: JsonObject | undefined): ArticleRef {
  const resourceType = text(comment?.resource_type).trim();
  const kind: ArticleKind = resourceType === "article" || resourceType === "pin" ? resourceType : "answer";
  return { kind, id: "0" };
}

async function loadCollectionTabs(
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<TimelineSectionV1>> {
  if (page.direction === "newer") fail("Unsupported", "error.collectionNewerUnsupported", "知乎收藏夹不支持更新方向的分页");
  await readAuth();
  if (!context.accountId) fail("AuthenticationRequired", "error.loginRequired", "请先登录知乎");
  const member = await memberSubresourceId(context.accountId, context);
  const endpoint = "/api/v4/people/" + encodeURIComponent(member) + "/collections";
  const path = pagedPath(endpoint, "?limit=" + clampLimit(page.limit) + "&offset=0", page);
  const root = await apiGet(path, context);
  const items: TimelineDescriptorV1[] = [];
  for (const value of asArray(root.data)) {
    const collection = asObject(value);
    const id = numericId(collection?.id);
    const title = decodeEntities(text(collection?.title)).trim();
    if (!id || !title) continue;
    items.push({ id: "collection-" + id, title: { value: title }, icon: "Bookmark" });
  }
  const sections: TimelineSectionV1[] = items.length ? [{
    id: "collections",
    title: { key: "timeline.collections.title", fallback: "Collections" },
    timelines: { items, endReached: true },
  }] : [];
  return pageFromNextUrl(root, endpoint, path, sections);
}

async function searchCollection(
  id: string, query: string, page: PageRequestV1, context: PluginInvocationContextV1, options?: PluginOptions,
): Promise<PageV1<TimelineItemV1>> {
  const word = query.trim().toLowerCase();
  const preferences = options ?? await readOptions();
  for (let batch = 0; ; batch++) {
    const result = await loadCollection(id, page, context, preferences);
    const items = (result.items ?? []).filter(item =>
      item.type === "post" && stripTags(item.post.content.value).toLowerCase().includes(word));
    if (items.length || !result.olderCursor || batch >= 2) return { ...result, items };
    page = { ...page, direction: "older", cursor: result.olderCursor };
  }
}

async function loadCollection(
  id: string,
  page: PageRequestV1,
  context: PluginInvocationContextV1,
  options: PluginOptions,
): Promise<PageV1<TimelineItemV1>> {
  if (page.direction === "newer") fail("Unsupported", "error.collectionNewerUnsupported", "知乎收藏夹不支持更新方向的分页");
  const endpoint = "/api/v4/collections/" + id + "/items";
  const path = pagedPath(endpoint, "?limit=" + clampLimit(page.limit) + "&offset=0", page);
  const root = await apiGet(path, context);
  const items: TimelineItemV1[] = [];
  for (const value of asArray(root.data)) {
    const target = asObject(asObject(value)?.content);
    if (options.hidePaidContent && isPaidTarget(asObject(value), target)) continue;
    const post = mapFeedTarget(target, context, undefined, options);
    if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
  }
  return pageFromNextUrl(root, endpoint, path, items);
}

async function loadNotifications(
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<TimelineItemV1>> {
  if (page.direction === "newer") fail("Unsupported", "error.notificationNewerUnsupported", "知乎通知不支持更新方向的分页");
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const endpoint = "/api/v4/notifications/v2/recent";
  const path = pagedPath(endpoint, "?limit=" + clampLimit(page.limit) + "&entry_name=all&offset=0", page);
  const root = await apiGet(path, context);
  const items: TimelineItemV1[] = [];
  for (const value of asArray(root.data)) {
    const event = asObject(value);
    const id = text(event?.id).trim();
    const createdAt = isoFromTimestamp(event?.create_time);
    const content = asObject(event?.content);
    if (!id || !createdAt || !content) continue;
    const actors = Array.isArray(content.actors) ? content.actors : [content.actors];
    const actor = mapAuthor(actors[0], context);
    const names = actors.map((entry) => text(asObject(entry)?.name).trim()).filter(Boolean);
    const summary = actor
      ? (names.length > 1 ? (chinese ? "等 " + names.length + " 人" : "and " + (names.length - 1) + " others") : "")
      : names.join(chinese ? "、" : ", ");
    const target = asObject(content.target);
    const comment = asObject(event?.target);
    const body = [
      [summary, stripTags(text(content.verb)).trim()].filter(Boolean).join(" "),
      stripTags(text(comment?.type === "comment" ? comment.content : "")).trim(),
      stripTags(text(target?.text) || text(content.text)).trim(),
    ].filter(Boolean).join("\n");
    if (!body) continue;
    items.push({
      type: "message",
      message: {
        key: { id: "notification:" + id, host: accountHost(context) },
        createdAt,
        icon: "Notification",
        actor,
        text: body,
        target: zhihuNavigationTarget(text(target?.link), context),
      },
    });
  }
  return pageFromNextUrl(root, endpoint, path, items);
}

function zhihuNavigationTarget(raw: string, context: PluginInvocationContextV1): NavigationTargetV1 | undefined {
  const url = normalizeLinkUrl(raw);
  if (!url) return undefined;
  const host = accountHost(context);
  const answer = /^https:\/\/www\.zhihu\.com\/(?:question\/\d+\/)?answer\/(\d+)(?:[/?#]|$)/.exec(url)?.[1];
  if (answer) return answerDetailTarget(answer, host);
  const pin = /^https:\/\/www\.zhihu\.com\/pin\/(\d+)(?:[/?#]|$)/.exec(url)?.[1];
  if (pin) return { type: "post", key: { id: "pin:" + pin, host } };
  const article = /^https:\/\/zhuanlan\.zhihu\.com\/p\/(\d+)(?:[/?#]|$)/.exec(url)?.[1];
  if (article) return { type: "post", key: { id: "article:" + article, host } };
  const question = /^https:\/\/www\.zhihu\.com\/question\/(\d+)(?:[/?#]|$)/.exec(url)?.[1];
  if (question) return { type: "article", key: { id: "question:" + question, host } };
  const profile = /^https:\/\/www\.zhihu\.com\/people\/([\w-]+)(?:[/?#]|$)/.exec(url)?.[1];
  if (profile) return { type: "profile", key: { id: profile, host } };
  return { type: "link", url };
}

async function loadSearch<T>(
  request: SearchRequestV1,
  type: "general" | "people",
  context: PluginInvocationContextV1,
  map: (result: JsonObject) => T | undefined,
): Promise<PageV1<T>> {
  const query = request.query.trim();
  if (!query) return { items: [], endReached: true };
  const endpoint = "/api/v4/search_v3";
  const path = pagedPath(
    endpoint,
    "?gk_version=gz-gaokao&t=" + type + "&q=" + encodeURIComponent(query) +
      "&correction=1&offset=0&limit=" + clampLimit(request.page.limit) +
      "&search_source=Normal&show_all_topics=0",
    request.page,
  );
  const root = await apiGet(path, context);
  const items: T[] = [];
  for (const value of asArray(root.data)) {
    const entry = asObject(value);
    if (entry?.type !== "search_result") continue;
    const result = asObject(entry.object);
    if (!result) continue;
    const item = map(result);
    if (item) items.push(item);
  }
  return pageFromNextUrl(root, endpoint, path, items);
}

function pagedPath(endpoint: string, query: string, page: PageRequestV1): string {
  if (page.direction === "refresh" || page.cursor === "0") return endpoint + query;
  const path = nextPathForEndpoint(endpoint, page.cursor);
  if (!path) fail("Validation", "error.cursorInvalid", "分页游标无效");
  return path;
}

function nextPathForEndpoint(endpoint: string, value: unknown): string | undefined {
  const path = text(value).trim().replace(/^(?:https?:)?\/\/www\.zhihu\.com(?=\/)/i, "");
  return path.startsWith(endpoint + "?") && !/[\s#\\]/.test(path) ? path : undefined;
}

function pageFromNextUrl<T>(
  root: JsonObject,
  endpoint: string,
  currentPath: string,
  items: T[],
): PageV1<T> {
  const paging = asObject(root.paging);
  const next = nextPathForEndpoint(endpoint, paging?.next);
  const hasData = asArray(root.data).length > 0;
  const olderCursor = hasData && paging?.is_end !== true && next !== currentPath ? next : undefined;
  return { items, olderCursor, endReached: olderCursor === undefined };
}

async function loadRecommend(
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<TimelineItemV1>> {
  const options = await readOptions();
  const limit = clampLimit(page.limit);
  const path =
    page.direction === "older"
      ? recommendPagePath(page.cursor ?? "", limit)
      : RECOMMEND_PATH + "?limit=" + String(limit);
  if (!path) {
    fail("Validation", "error.recommendCursorInvalid", "推荐流分页游标无效");
  }
  const root = await apiGet(path, context);
  const items = mapFeedItems(asArray(root.data), context, options).slice(0, 200);
  const paging = asObject(root.paging);
  const next = text(paging?.next).trim();
  const nextPath = recommendPagePath(next, limit);
  const olderCursor =
    paging?.is_end !== true && nextPath && nextPath !== path ? next : undefined;
  return {
    items,
    olderCursor,
    endReached: olderCursor === undefined,
  };
}

function recommendPagePath(cursor: string, limit: number): string | undefined {
  const path = cursor.replace(/^(?:https?:)?\/\/www\.zhihu\.com(?=\/)/i, "");
  if (path.startsWith(RECOMMEND_PATH + "?") && !/[\s#\\]/.test(path)) return path;
  if (!/^[\w.~%+/=-]+$/.test(cursor) || cursor.startsWith("/")) return undefined;
  return RECOMMEND_PATH + "?limit=" + String(limit) + "&cursor=" + encodeURIComponent(cursor);
}

async function loadHot(
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<TimelineItemV1>> {
  const options = await readOptions();
  let index = parseOffset(page);
  const root = await apiGet(
    "/api/v3/feed/topstory/hot-lists/total?limit=50",
    context,
  );
  const limit = clampLimit(page.limit);
  const items: TimelineItemV1[] = [];
  const data = asArray(root.data);
  for (; index < data.length && items.length < limit; index += 1) {
    const entry = asObject(data[index]);
    if (options.hidePaidContent && isPaidTarget(entry, asObject(entry?.target))) continue;
    const item = mapHotItem(data[index], index + 1, context);
    if (item && !isKeywordBlocked(item, options.blockedKeywords)) items.push({ type: "post", post: item });
  }
  return {
    items,
    olderCursor: index < data.length ? String(index) : undefined,
    endReached: index >= data.length,
  };
}

async function loadFollowing(
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<TimelineItemV1>> {
  const options = await readOptions();
  const limit = clampLimit(page.limit);
  const offset = page.direction === "older" ? parseCursorOffset(page.cursor) : 0;
  let path = "/api/v3/moments?limit=" + String(limit);
  if (offset > 0) path += "&offset=" + String(offset);
  const root = await apiGet(path, context);
  const items = mapMomentItems(asArray(root.data), context, options).slice(0, 200);
  const paging = asObject(root.paging);
  const next = nextOffsetFromUrl(paging?.next);
  const endReached = boolOr(paging?.is_end, next === undefined);
  return {
    items,
    olderCursor: endReached || next === undefined ? undefined : String(next),
    endReached,
  };
}

async function loadPeople(
  profileId: string,
  kind: "followees" | "followers",
  page: PageRequestV1,
  context: PluginInvocationContextV1,
): Promise<PageV1<ProfileV1>> {
  if (page.direction === "newer") {
    fail("Unsupported", "error.followListNewerUnsupported", "知乎关注列表不支持更新方向的分页");
  }
  const offset = parseOffset(page);
  const limit = clampLimit(page.limit);
  const memberId = await memberSubresourceId(profileId, context);
  const path =
    "/api/v4/members/" +
    encodeURIComponent(memberId) +
    "/" +
    kind +
    "?offset=" +
    String(offset) +
    "&limit=" +
    String(limit);
  const root = await apiGet(path, context);
  const items: ProfileV1[] = [];
  for (const value of asArray(root.data)) {
    const member = asObject(value);
    if (!member) continue;
    const id = memberIdOf(member);
    if (!id) continue;
    const profile = mapMemberProfile(member, id, context);
    if (profile) items.push(profile);
  }
  return pageFromOffset(root, offset, limit, items);
}

function pageFromOffset<T>(
  root: JsonObject,
  offset: number,
  limit: number,
  items: T[],
): PageV1<T> {
  const paging = asObject(root.paging);
  const endReached = boolOr(paging?.is_end, items.length < limit);
  const next =
    nextOffsetFromUrl(paging?.next) ??
    (endReached ? undefined : offset + Math.max(items.length, limit));
  return {
    items,
    olderCursor: endReached || next === undefined ? undefined : String(next),
    endReached,
  };
}

function mapFeedItems(
  data: unknown[],
  context: PluginInvocationContextV1,
  options: PluginOptions = DEFAULT_OPTIONS,
): TimelineItemV1[] {
  const items: TimelineItemV1[] = [];
  for (const value of data) {
    const entry = asObject(value);
    if (!entry) continue;
    const type = text(entry.type);
    if (type === "feed_advert" || type === "feed_ad") continue;
    if (type === "feed_group") {
      items.push(...mapFeedItems(asArray(entry.list), context, options));
      continue;
    }
    const target = asObject(entry.target);
    if (options.hidePaidContent && isPaidTarget(entry, target)) continue;
    const children = asArray(entry.children);
    const thumbnail = text(asObject(children[0])?.thumbnail);
    const post = mapFeedTarget(target, context, thumbnail, options);
    if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
  }
  return items;
}

function mapFeedTarget(
  target: JsonObject | undefined,
  context: PluginInvocationContextV1,
  thumbnail?: string,
  options: PluginOptions = DEFAULT_OPTIONS,
): PostV1 | undefined {
  if (!target) return undefined;
  const type = text(target.type);
  if (type === "answer") {
    return mapAnswerPreview(target, thumbnail, context);
  }
  if (type === "article") {
    return mapArticlePreview(target, thumbnail, context);
  }
  if (type === "pin") return mapPinPreview(target, context);
  if (type === "zvideo" || type === "video") {
    if (options.hideVideoItems) return undefined;
    return mapVideoPreview(target, context);
  }
  if (type === "question") return mapQuestionPreview(target, context);
  return undefined;
}

function answerDetailTarget(id: string, host: string): NavigationTargetV1 {
  return { type: "post", key: { id: "answer-detail:" + id, host } };
}

function mapAnswerPreview(
  target: JsonObject,
  thumbnail: string | undefined,
  context: PluginInvocationContextV1,
  createdAtOverride?: string,
  showQuestionTitle = true,
): PostV1 | undefined {
  const id = text(target.id).trim();
  if (!/^\d+$/.test(id)) return undefined;
  const question = asObject(target.question);
  const questionId = answerQuestionId(target);
  const title = showQuestionTitle ? decodeEntities(text(question?.title)).trim() : "";
  const body = text(target.content);
  const excerpt = previewText(body) || previewText(text(target.excerpt));
  const host = accountHost(context);
  // C2: The feed, question list and full answer render different content and share Flare's post cache.
  const keyId = (showQuestionTitle ? "answer:" : "question-answer:") + id;
  const voteCount = numberOrUndefined(target.voteup_count);
  const commentCount = numberOrUndefined(target.comment_count);
  return {
    key: { id: keyId, host },
    author: mapAuthor(target.author, context),
    authorSubtitle: authorSubtitleOf(target.author),
    createdAt:
      createdAtOverride ??
      isoFromTimestamp(target.created_time ?? target.updated_time) ??
      UNKNOWN_DATE,
    content: {
      format: "html",
      value: titleAndBody(title, excerpt),
    },
    sourceLanguages: zhihuSourceLanguages(title, excerpt),
    media: imageMedia(thumbnail || text(target.thumbnail) || text(target.cover_url), keyId + "-cover") ??
      previewImage(body, keyId),
    detailType: "post",
    target: answerDetailTarget(id, host),
    mediaClickPolicy: "openTarget",
    url: questionId
      ? "https://www.zhihu.com/question/" +
        encodeURIComponent(questionId) +
        "/answer/" +
        encodeURIComponent(id)
      : "https://www.zhihu.com/answer/" + encodeURIComponent(id),
    favouritesCount: voteCount,
    actions: readOnlyPostActions(voteCount, commentCount),
    repliesCount: commentCount,
  } as PostV1;
}

function mapArticlePreview(
  target: JsonObject,
  thumbnail: string | undefined,
  context: PluginInvocationContextV1,
  createdAtOverride?: string,
): PostV1 | undefined {
  const id = text(target.id).trim();
  if (!/^\d+$/.test(id)) return undefined;
  const title = decodeEntities(text(target.title)).trim();
  const body = text(target.content);
  const excerpt = previewText(body) || previewText(text(target.excerpt));
  const keyId = "article-preview:" + id;
  const voteCount = numberOrUndefined(target.voteup_count);
  const commentCount = numberOrUndefined(target.comment_count);
  return {
    target: { type: "post", key: { id: "article:" + id, host: accountHost(context) } },
    key: { id: keyId, host: accountHost(context) },
    author: mapAuthor(target.author, context),
    authorSubtitle: authorSubtitleOf(target.author),
    createdAt:
      createdAtOverride ??
      isoFromTimestamp(
        target.created_time ?? target.created ?? target.updated_time,
      ) ??
      UNKNOWN_DATE,
    content: {
      format: "html",
      value: titleAndBody(title, excerpt),
    },
    sourceLanguages: zhihuSourceLanguages(title, excerpt),
    media:
      imageMedia(thumbnail, keyId + "-cover") ??
      imageMedia(text(target.image_url), keyId + "-cover") ??
      previewImage(body, keyId),
    detailType: "post",
    mediaClickPolicy: "openTarget",
    url: "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(id),
    favouritesCount: voteCount,
    actions: readOnlyPostActions(voteCount, commentCount),
    repliesCount: commentCount,
  } as PostV1;
}

function mapPinPreview(
  target: JsonObject,
  context: PluginInvocationContextV1,
): PostV1 | undefined {
  const urlId = /^https?:\/\/www\.zhihu\.com\/pin\/(\d+)(?:[/?#]|$)/i.exec(text(target.url))?.[1];
  const id = numericId(target.id_str) ?? urlId ?? numericId(target.id);
  if (!id) return undefined;
  const excerpt = pinExcerpt(target);
  const title = pinTitle(target) || (excerpt ? "" : pinLabel(context));
  const keyId = "pin-preview:" + id;
  const voteCount = numberOrUndefined(target.like_count ?? target.reaction_count);
  const commentCount = numberOrUndefined(target.comment_count);
  return {
    target: { type: "post", key: { id: "pin:" + id, host: accountHost(context) } },
    key: { id: keyId, host: accountHost(context) },
    author: mapAuthor(target.author, context),
    authorSubtitle: authorSubtitleOf(target.author),
    createdAt:
      isoFromTimestamp(target.created ?? target.created_time) ?? UNKNOWN_DATE,
    content: { format: "html", value: titleAndBody(title, excerpt) },
    sourceLanguages: zhihuSourceLanguages(title, excerpt),
    media: pinMedia(target, keyId),
    detailType: "post",
    mediaClickPolicy: "openTarget",
    url: ZHIHU_ORIGIN + "/pin/" + id,
    favouritesCount: voteCount,
    actions: readOnlyPostActions(voteCount, commentCount),
    repliesCount: commentCount,
  } as PostV1;
}

function mapQuestionPreview(
  target: JsonObject,
  context: PluginInvocationContextV1,
  hotText?: string,
  rank?: number,
  full = false,
): PostV1 | undefined {
  const id = numericId(target.id_str) ?? numericId(target.id);
  const title = decodeEntities(text(target.title) || text(target.name)).trim();
  if (!id || !title) return undefined;
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const detail = text(target.detail) || text(target.excerpt);
  const excerpt = previewText(detail);
  const heading = rank === undefined ? title : "#" + String(rank) + " " + title;
  const answerCount = numberOrUndefined(target.answer_count);
  const answerUnit = chinese
    ? " 个回答"
    : (answerCount === 1 ? " answer" : " answers");
  const answers = answerCount === undefined ? "" : String(answerCount) + answerUnit;
  const metadata = [hotText, answers].filter(Boolean).join(" · ");
  const body = [metadata, excerpt === title ? "" : excerpt].filter(Boolean).join("\n");
  let content: string;
  if (full) {
    const stats = questionStatsParts(target, context);
    const askerByline = questionAskerByline(target, context);
    const fullMeta = [...stats, askerByline].filter(Boolean).join(" · ");
    const topics = questionTopics(target);
    const topicsHtml = topics.length
      ? "<p><small>" + escapeHtml((chinese ? "话题：" : "Topics: ") + topics.join(" · ")) + "</small></p>"
      : "";
    const detailHtml = detail.trim() ? cleanHtml(detail, true, { chinese }).trim() : "";
    content = [
      "<h2><b>" + escapeHtml(title) + "</b></h2>",
      fullMeta ? "<p><small>" + escapeHtml(fullMeta) + "</small></p>" : "",
      topicsHtml,
      detailHtml && detailHtml !== " " ? detailHtml : "",
    ].filter(Boolean).join("\n");
  } else {
    content = titleAndBody(heading, body);
  }
  return {
    key: { id: "question:" + id, host: accountHost(context) },
    createdAt:
      isoFromTimestamp(target.created ?? target.created_time ?? target.updated_time) ?? UNKNOWN_DATE,
    content: {
      format: "html",
      value: content,
    },
    sourceLanguages: zhihuSourceLanguages(title, excerpt),
    media: imageMedia(text(target.thumbnail), "question:" + id + "-cover"),
    detailType: full ? "post" : "article",
    url: "https://www.zhihu.com/question/" + encodeURIComponent(id),
    repliesCount: answerCount,
    actions: readOnlyPostActions(undefined, answerCount),
  } as PostV1;
}

function mapVideoPreview(
  target: JsonObject,
  context: PluginInvocationContextV1,
): PostV1 | undefined {
  const id = text(target.id).trim();
  if (!id) return undefined;
  const title = decodeEntities(text(target.title)).trim();
  const excerpt = stripTags(
    text(target.description) || text(target.excerpt),
  ).trim();
  const url =
    normalizeLinkUrl(text(target.url)) ||
    "https://www.zhihu.com/zvideo/" + encodeURIComponent(id);
  const voteCount = numberOrUndefined(target.vote_count ?? target.voteup_count);
  const commentCount = numberOrUndefined(target.comment_count);
  return {
    key: { id: "video:" + id, host: accountHost(context) },
    author: mapAuthor(target.author, context),
    authorSubtitle: authorSubtitleOf(target.author),
    createdAt:
      isoFromTimestamp(
        target.created_time ?? target.created ?? target.updated,
      ) ?? UNKNOWN_DATE,
    content: { format: "html", value: titleAndBody(title, excerpt) },
    sourceLanguages: zhihuSourceLanguages(title, excerpt),
    media: imageMedia(
      text(target.thumbnail) || text(target.cover_url),
      "video:" + id + "-cover",
    ),
    detailType: "link",
    url,
    favouritesCount: voteCount,
    actions: readOnlyPostActions(voteCount, commentCount),
    repliesCount: commentCount,
  } as PostV1;
}

function mapHotItem(
  value: unknown,
  rank: number,
  context: PluginInvocationContextV1,
): PostV1 | undefined {
  const item = asObject(value);
  if (!item) return undefined;
  const target = asObject(item.target);
  if (!target) return undefined;
  const detail = text(item.detail_text).trim();
  const children = asArray(item.children);
  const firstChild = asObject(children[0]);
  const thumbnail = text(firstChild?.thumbnail) || text(target.thumbnail);
  const post = mapQuestionPreview(
    target,
    context,
    detail,
    rank,
  );
  if (!post) return undefined;
  post.media = imageMedia(thumbnail, post.key.id + "-cover");
  return post;
}

function mapMomentItems(
  data: unknown[],
  context: PluginInvocationContextV1,
  options: PluginOptions = DEFAULT_OPTIONS,
): TimelineItemV1[] {
  const items: TimelineItemV1[] = [];
  for (const value of data) {
    const entry = asObject(value);
    if (!entry) continue;
    const type = text(entry.type);
    if (type === "feed_advert" || type === "feed_ad") continue;
    if (type === "feed_group") {
      items.push(...mapMomentItems(asArray(entry.list), context, options));
      continue;
    }
    if (options.hidePaidContent && isPaidTarget(entry, asObject(entry.target))) continue;
    const item = mapMoment(entry, context, options);
    if (item && (item.type !== "post" || !isKeywordBlocked(item.post, options.blockedKeywords))) {
      items.push(item);
    }
  }
  return items;
}

function mapMoment(
  entry: JsonObject,
  context: PluginInvocationContextV1,
  options: PluginOptions = DEFAULT_OPTIONS,
): TimelineItemV1 | undefined {
  const target = asObject(entry.target);
  if (!target) return undefined;
  const targetType = text(target.type);
  const targetId = text(target.id).trim();
  if (!targetId) return undefined;
  const createdAt =
    isoFromTimestamp(entry.created_time ?? target.created_time ?? target.created) ?? UNKNOWN_DATE;
  const thumbnail = text(target.thumbnail) || text(target.cover_url);
  let post: PostV1 | undefined;
  if (targetType === "answer") {
    post = mapAnswerPreview(target, thumbnail, context, createdAt);
  } else if (targetType === "article") {
    post = mapArticlePreview(target, thumbnail, context, createdAt);
  } else if (targetType === "pin") {
    post = mapPinPreview(target, context);
  } else if (targetType === "question") {
    post = mapQuestionPreview(target, context);
  } else if (targetType === "zvideo" || targetType === "video") {
    if (options.hideVideoItems) return undefined;
    post = mapVideoPreview(target, context);
  }
  if (!post) return undefined;
  post.createdAt = createdAt;

  const activity = momentAction(text(entry.verb), context);
  const actor = asObject(asArray(entry.actors)[0]);
  const actorProfile = mapAuthor(actor, context);
  const sameAuthor = actorProfile && post.author &&
    (actorProfile.key.id === post.author.key.id || actorProfile.handle === post.author.handle);
  if (!activity || (activity.byAuthor && sameAuthor)) return { type: "post", post };

  const actorName = actorProfile ? "" : text(actor?.name).trim();
  const message: MessageV1 = {
    key: {
      id: "moment:" + targetType + ":" + targetId + ":" + createdAt,
      host: accountHost(context),
    },
    createdAt,
    icon: activity.icon,
    actor: actorProfile,
    text: [actorName, activity.text].filter(Boolean).join(" "),
    target: post.target ?? (
      post.detailType === "article"
        ? { type: "article", key: post.key }
        : post.detailType === "post"
          ? { type: "post", key: post.key }
          : post.url
            ? { type: "link", url: post.url }
            : undefined),
  };
  return { type: "post", post, presentation: { message } };
}

function momentAction(verb: string, context: PluginInvocationContextV1):
  { text: string; icon: HostIconV1; byAuthor?: boolean } | undefined {
  const chinese = context.locale.toLowerCase().startsWith("zh");
  if (/VOTEUP|VOTE_PIN|LIKE_PIN/.test(verb)) return { text: chinese ? "赞同了" : "Liked", icon: "Like" };
  if (/ANSWER_QUESTION|CREATE_ANSWER/.test(verb)) return { text: chinese ? "回答了" : "Answered", icon: "Reply", byAuthor: true };
  if (verb.includes("CREATE_ARTICLE")) return { text: chinese ? "发表了文章" : "Published an article", icon: "List", byAuthor: true };
  if (verb.includes("CREATE_PIN")) return { text: chinese ? "发布了想法" : "Published a pin", icon: "List", byAuthor: true };
  if (verb.includes("FOLLOW")) return { text: chinese ? "关注了" : "Followed", icon: "Follow" };
  return undefined;
}

function mapArticleDetail(
  ref: ArticleRef,
  root: JsonObject,
  key: EntityKeyV1,
  context: PluginInvocationContextV1,
  includeQuestionLink = true,
): ArticleV1 {
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const title =
    ref.kind === "answer"
      ? decodeEntities(text(asObject(root.question)?.title)).trim() || (chinese ? "知乎回答" : "Zhihu Answer")
      : decodeEntities(text(root.title)).trim() || (chinese ? "知乎文章" : "Zhihu Article");
  const content = cleanHtml(text(root.content) || text(root.excerpt), true, { chinese });
  const coverUrl = normalizeMediaUrl(text(root.image_url));
  const coverInBody = coverUrl !== undefined &&
    content.includes('<img src="' + escapeAttribute(coverUrl) + '"');
  const questionId = ref.kind === "answer" ? answerQuestionId(root) : undefined;
  const questionUrl = includeQuestionLink && questionId ? ZHIHU_ORIGIN + "/question/" + encodeURIComponent(questionId) : undefined;
  const answerCount = numberOrUndefined(asObject(root.question)?.answer_count);
  const questionLabel = chinese ? "查看问题" : "View question";
  const answerTotal = answerCount === undefined ? "" : " · " + answerCount +
    (chinese ? " 个回答" : (answerCount === 1 ? " answer" : " answers"));
  const questionLink = questionUrl
    ? '<p><small><a href="' + questionUrl + '">' + questionLabel + "</a>" + answerTotal + "</small></p>"
    : "";
  const url =
    ref.kind === "answer"
      ? questionId
        ? "https://www.zhihu.com/question/" +
          encodeURIComponent(questionId) +
          "/answer/" +
          encodeURIComponent(ref.id)
        : "https://www.zhihu.com/answer/" + encodeURIComponent(ref.id)
      : "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(ref.id);
  const createdAt =
    isoFromTimestamp(
      root.created_time ?? root.updated_time ?? root.created ?? root.updated,
    ) ?? UNKNOWN_DATE;
  return {
    key,
    title,
    author: mapAuthor(root.author, context),
    createdAt,
    content: { format: "html", value: questionLink + content },
    url,
    coverUrl: coverInBody ? undefined : coverUrl,
  } as ArticleV1;
}

function mapPinDetail(
  pin: JsonObject,
  key: EntityKeyV1,
  id: string,
  context: PluginInvocationContextV1,
): ArticleV1 {
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const html = text(pin.content_html).trim();
  const main = html ? cleanHtml(html, true, { chinese }).trim() : "";
  const parts = main ? [main] : [];
  const images = new Set<string>();
  const links = new Set<string>();
  for (const value of asArray(pin.content)) {
    const item = asObject(value);
    if (!item) continue;
    if (!main && item.type === "text") {
      const body = cleanHtml(text(item.content), true, { chinese }).trim();
      if (body) parts.push(body);
    }
    for (const image of pinImages(item)) {
      if (!images.has(image.url) && !main.includes('src="' + escapeAttribute(image.url) + '"')) {
        images.add(image.url);
        parts.push('<figure><img src="' + escapeAttribute(image.url) + '" /></figure>');
      }
    }
    if (item.type === "link_card") {
      const url = normalizeLinkUrl(text(item.url));
      if (url && !links.has(url) && !main.includes('href="' + escapeAttribute(url) + '"')) {
        links.add(url);
        const title = decodeEntities(text(item.title)).trim() || url;
        parts.push('<p><a href="' + escapeAttribute(url) + '">' + escapeHtml(title) + "</a></p>");
      }
    }
  }
  const fallback = pinExcerpt(pin);
  return {
    key,
    title: pinTitle(pin) || pinLabel(context),
    author: mapAuthor(pin.author, context),
    createdAt: isoFromTimestamp(pin.created ?? pin.created_time),
    content: { format: "html", value: parts.join("\n") || escapeHtml(fallback) || " " },
    url: ZHIHU_ORIGIN + "/pin/" + id,
  };
}

function extractCommentImages(rawHtml: string, id: string): MediaV1[] | undefined {
  const media: MediaV1[] = [];
  const seen = new Set<string>();
  for (const [tag] of rawHtml.matchAll(/<(?:a|img)\b[^>]*>/gi)) {
    const cls = attribute(tag, "class");
    const isAnchorMedia = /^<a\b/i.test(tag) && /\bcomment_(?:img|gif|sticker)\b/i.test(cls);
    const isStickerImg = /^<img\b/i.test(tag) && /\bcomment_sticker\b/i.test(cls);
    if (!isAnchorMedia && !isStickerImg) continue;
    const raw = isAnchorMedia
      ? (attribute(tag, "data-original") || attribute(tag, "href"))
      : (attribute(tag, "data-original") || attribute(tag, "data-actualsrc") || attribute(tag, "src"));
    const url = normalizeMediaUrl(raw);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    media.push({
      id: "comment:" + id + "-m" + media.length,
      type: /\.gif(?:[?#]|$)/i.test(url) ? "gif" : "image",
      url,
    });
    if (media.length === 9) break;
  }
  return media.length ? media : undefined;
}

function commentItem(
  post: PostV1,
  children: unknown[],
  ref: ArticleRef,
  context: PluginInvocationContextV1,
): TimelineItemV1 {
  const count = post.repliesCount;
  if (!post.target || !count) return { type: "post", post };
  const previewItems: PostV1[] = [];
  for (const entry of children.slice(0, 2)) {
    const childPost = mapComment(entry, ref, context, false, true, post.target, true);
    if (childPost) previewItems.push(childPost);
  }
  const presentation: PostPresentationWithReplyPreview = {
    replyPreview: {
      items: previewItems,
      target: post.target,
      totalCount: Math.max(count, previewItems.length),
    },
  };
  return {
    type: "post",
    post,
    presentation,
  } as TimelineItemV1;
}

function mapComment(
  value: unknown,
  ref: ArticleRef,
  context: PluginInvocationContextV1,
  linkToReplies = true,
  isChild = false,
  targetOverride?: NavigationTargetV1,
  compactPreview = false,
): PostV1 | undefined {
  const comment = asObject(value);
  if (!comment) return undefined;
  const id = text(comment.id).trim();
  if (!id) return undefined;
  rememberCommentContext(id, ref);
  const childCount = numberOrUndefined(comment.child_comment_count) ?? (asArray(comment.child_comments).length || undefined);
  rememberChildCommentInfo(id, isChild, isChild ? 0 : childCount);
  const authorObject =
    asObject(asObject(comment.author)?.member) ?? asObject(comment.author);
  const replyAuthor = asObject(comment.reply_to_author);
  const replyTo = text((asObject(replyAuthor?.member) ?? replyAuthor)?.name).trim();
  const rawContent = text(comment.content);
  const media = extractCommentImages(rawContent, id);
  const strippedContent = media
    ? rawContent
      .replace(/<a\b[^>]*class=["'][^"']*\bcomment_(?:img|gif|sticker)\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, "")
      .replace(/<img\b[^>]*class=["'][^"']*\bcomment_sticker\b[^"']*["'][^>]*>/gi, "")
    : rawContent;
  const chinese = context.locale.toLowerCase().startsWith("zh");
  const body = cleanHtml(strippedContent, false, { chinese });
  const prefix = !compactPreview && replyTo
    ? (chinese ? "<p>回复 @" + escapeHtml(replyTo) + "：</p>" : "<p>Reply to @" + escapeHtml(replyTo) + ":</p>")
    : "";
  const mainHtml = (prefix + body).trim() || " ";
  const url =
    ref.kind === "answer"
      ? "https://www.zhihu.com/answer/" + encodeURIComponent(ref.id)
      : ref.kind === "pin"
        ? ZHIHU_ORIGIN + "/pin/" + ref.id
        : "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(ref.id);
  const tags = [
    ...asArray(comment.comment_tag),
    ...asArray(comment.author_tag),
  ].map((entry) => text(asObject(entry)?.text).trim()).filter(Boolean);
  const previewReplyLabel = compactPreview && replyTo
    ? (chinese ? "回复 @" + replyTo : "to @" + replyTo)
    : undefined;
  const extraSubtitle = [...new Set([previewReplyLabel, ...tags].filter(Boolean))].join(" · ");
  const target: NavigationTargetV1 | undefined = targetOverride ?? (linkToReplies && !isChild && childCount
    ? { type: "post", key: { id: "comment-replies:" + id, host: accountHost(context) } }
    : undefined);
  const voteCount = numberOrUndefined(comment.vote_count ?? comment.like_count);
  const replyCount = isChild ? undefined : childCount;
  return {
    key: { id: "comment:" + id, host: accountHost(context) },
    author: mapAuthor(authorObject, context),
    authorSubtitle: compactPreview
      ? sanitizeSingleLine(extraSubtitle, 60)
      : authorSubtitleOf(authorObject, extraSubtitle || undefined),
    createdAt: isoFromTimestamp(comment.created_time) ?? UNKNOWN_DATE,
    content: { format: "html", value: mainHtml },
    sourceLanguages: zhihuSourceLanguages(stripTags(body)),
    media,
    detailType: "post",
    target,
    url,
    favouritesCount: voteCount,
    actions: compactPreview ? undefined : readOnlyPostActions(voteCount, replyCount),
    repliesCount: replyCount,
  } as PostV1;
}

function sanitizeSingleLine(value: string, maxLength = 1024): string {
  const clean = value.replace(/[\u0000-\u001f\u007f-\u009f]+/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const chars = Array.from(clean);
  if (chars.length <= maxLength) return clean;
  return chars.slice(0, Math.max(1, maxLength - 1)).join("").trimEnd() + "…";
}

function authorSubtitleOf(value: unknown, extra?: string): string {
  const author = asObject(value);
  const headline = sanitizeSingleLine(stripTags(text(author?.headline)).trim(), 80);
  const note = extra ? sanitizeSingleLine(extra, 40) : "";
  return [note, headline].filter(Boolean).join(" · ");
}

function mapMemberProfile(
  member: JsonObject,
  keyId: string,
  context: PluginInvocationContextV1,
): ProfileV1 {
  const fallback = text(member.url_token).trim() || keyId;
  const id = keyId || memberIdOf(member) || fallback;
  const handle = text(member.url_token).trim() || id;
  const name = text(member.name).trim() || handle;
  const headline =
    text(member.headline).trim() || text(member.description).trim();
  return {
    key: { id, host: accountHost(context) },
    handle,
    displayName: name,
    avatarUrl: normalizeMediaUrl(text(member.avatar_url)),
    bannerUrl: normalizeMediaUrl(text(member.cover_url)),
    description: headline
      ? { format: "plain", value: headline }
      : undefined,
    url: "https://www.zhihu.com/people/" + encodeURIComponent(handle),
    followersCount: numberOrUndefined(member.follower_count),
    followingCount: numberOrUndefined(member.following_count),
    postsCount: numberOrUndefined(member.answer_count),
    entityToken: handle,
  };
}

function mapAuthor(
  value: unknown,
  context: PluginInvocationContextV1,
): ProfileV1 | undefined {
  const author = asObject(value);
  if (!author) return undefined;
  const id =
    text(author.id).trim() ||
    text(author.url_token).trim();
  if (!id) return undefined;
  const handle = text(author.url_token).trim() || id;
  const name = text(author.name).trim() || handle;
  const headline =
    text(author.headline).trim() || text(author.description).trim();
  return {
    key: { id, host: accountHost(context) },
    handle,
    displayName: name,
    avatarUrl: normalizeMediaUrl(text(author.avatar_url)),
    description: headline
      ? { format: "plain", value: headline }
      : undefined,
    url: "https://www.zhihu.com/people/" + encodeURIComponent(handle),
  };
}

async function fetchMember(
  id: string,
  context: PluginInvocationContextV1,
): Promise<JsonObject> {
  const member = await apiGet(
    "/api/v4/members/" +
      encodeURIComponent(id) +
      "?include=" +
      MEMBER_INCLUDE,
    context,
    true,
  );
  if (!member) fail("NotFound", "error.userNotFound", "知乎用户不存在");
  if (!memberIdOf(member)) fail("InvalidResponse", "error.userIncomplete", "知乎用户资料不完整");
  return member;
}

async function memberSubresourceId(
  id: string,
  context: PluginInvocationContextV1,
): Promise<string> {
  const cached = URL_TOKEN_CACHE.get(id);
  if (cached) return cached;
  const needsResolution =
    /^\d+$/.test(id) || /^[0-9a-f]{32}$/i.test(id) || /^[0-9a-f-]{36}$/i.test(id);
  if (!needsResolution) {
    URL_TOKEN_CACHE.set(id, id);
    return id;
  }
  try {
    const member = await fetchMember(id, context);
    const token = text(member.url_token).trim() || id;
    URL_TOKEN_CACHE.set(id, token);
    URL_TOKEN_CACHE.set(token, token);
    return token;
  } catch {
    URL_TOKEN_CACHE.set(id, id);
    return id;
  }
}

async function apiGet(
  path: string,
  context: PluginInvocationContextV1,
  allowNotFound = false,
): Promise<JsonObject> {
  const result = await apiRequest("GET", path, context, allowNotFound);
  if (!result) fail("NotFound", "error.notFound", "知乎内容不存在");
  return result;
}

async function apiRequest(
  method: "GET",
  path: string,
  context: PluginInvocationContextV1,
  allowNotFound: boolean,
): Promise<JsonObject | undefined> {
  const auth = await readAuth();
  const response = await hostRequest({
    method,
    url: context.origin + path,
    cookies: auth.cookies,
    headers: await signedHeaders(path, auth),
  });
  await syncResponseCookies(response.headers, context);
  if (response.status === 401) {
    fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
  }
  if (response.status === 404) {
    if (allowNotFound) return undefined;
    fail("NotFound", "error.notFound", "知乎内容不存在");
  }
  if (response.status === 429) {
    const retryAfterSeconds = parseRetryAfter(response.headers);
    throw flare.error({
      code: "RateLimited",
      message: retryAfterSeconds !== undefined
        ? {
            key: "error.rateLimitedRetryAfter",
            fallback: "知乎请求过于频繁，请在 {seconds} 秒后重试",
            args: { seconds: retryAfterSeconds },
          }
        : { key: "error.rateLimited", fallback: "知乎请求过于频繁，请稍后再试" },
      ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
    });
  }
  if (response.status === 403) {
    const error = asObject(parseJsonObject(response.body)?.error);
    const errorCode = text(error?.code).trim();
    const message = text(error?.message).trim();
    if (errorCode === "101" || /未经过验证|登录/.test(message)) {
      fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
    }
    if (context.scope === "account") {
      const challengeUrl = approvedChallengeUrl(text(error?.redirect), context.origin);
      throw flare.error({
        code: "ChallengeRequired",
        message: { key: "error.challengeRequired", fallback: "知乎要求完成安全验证后才能继续阅读" },
        challenge: { url: challengeUrl },
      });
    }
    failRemoteMessage("Remote", "", "error.blocked", "知乎风控拦截了请求，请稍后再试或重新登录", errorCode || undefined);
  }
  if (response.status < 200 || response.status >= 300) {
    fail("Remote", "error.httpStatus", "知乎接口返回错误（{status}）", { status: response.status });
  }
  if (response.status === 204 || !response.body.trim()) {
    fail("InvalidResponse", "error.emptyBody", "知乎没有返回内容");
  }
  const root = parseJsonObject(response.body);
  if (!root) fail("InvalidResponse", "error.invalidJson", "知乎没有返回 JSON");
  const error = asObject(root.error);
  if (error) {
    const errorCode = text(error.code).trim();
    const message = text(error.message).trim();
    if (errorCode === "101" || /未经过验证|登录/.test(message)) {
      fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
    }
    if (context.scope === "account" && (errorCode === "40362" || errorCode === "40352" || /异常|验证/.test(message))) {
      const challengeUrl = approvedChallengeUrl(text(error.redirect), context.origin);
      throw flare.error({
        code: "ChallengeRequired",
        message: { key: "error.challengeRequired", fallback: "知乎要求完成安全验证后才能继续阅读" },
        challenge: { url: challengeUrl },
      });
    }
    failRemoteMessage("Remote", message, "error.remote", "知乎接口返回错误", errorCode || undefined);
  }
  return root;
}

function approvedChallengeUrl(raw: string, origin: string): string {
  const trimmed = raw.trim().split("#")[0];
  if (
    trimmed &&
    (trimmed === origin || trimmed.startsWith(origin + "/")) &&
    !/[\s\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return trimmed;
  }
  return origin + "/";
}

function sanitizeUserAgent(value: string | undefined): string | undefined {
  const clean = (value ?? "").trim();
  if (!clean || clean.length > 1024 || /[\u0000-\u001f\u007f]/.test(clean)) return undefined;
  return clean;
}

function parseSetCookieHeaders(headers: Record<string, string[]>): ZhihuCookie[] {
  const updates: ZhihuCookie[] = [];
  for (const [headerName, values] of Object.entries(headers)) {
    if (headerName.toLowerCase() !== "set-cookie") continue;
    for (const raw of values) {
      const pair = raw.split(";", 1)[0];
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      if (!SESSION_COOKIE_NAMES.has(name) || !value) continue;
      updates.push({ name, value });
    }
  }
  return updates;
}

function mergeCookieUpdates(existing: ZhihuCookie[], updates: ZhihuCookie[]): ZhihuCookie[] {
  if (!updates.length) return existing;
  const map = new Map<string, string>();
  for (const cookie of existing) map.set(cookie.name, cookie.value);
  for (const cookie of updates) map.set(cookie.name, cookie.value);
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

async function readCredentialSnapshot(): Promise<{ value: JsonValue; revision?: string }> {
  try {
    const snapshot = await flare.credential.read({ withRevision: true });
    if (snapshot && typeof snapshot === "object" && "value" in snapshot && typeof snapshot.revision === "string") {
      return snapshot;
    }
    return { value: snapshot as unknown as JsonValue };
  } catch {
    return { value: await flare.credential.read() };
  }
}

async function syncResponseCookies(
  headers: Record<string, string[]>,
  context: PluginInvocationContextV1,
): Promise<void> {
  if (context.scope !== "account" || !context.credentialAvailable) return;
  const updates = parseSetCookieHeaders(headers);
  if (!updates.length) return;
  try {
    const snapshot = await readCredentialSnapshot();
    const stored = asObject(snapshot.value);
    if (!stored) return;
    const existing = parseStoredCookies(stored.cookies);
    const changed = updates.some((u) => cookieValue(existing, u.name) !== u.value);
    if (!changed) return;
    const merged = mergeCookieUpdates(existing, updates);
    const next: JsonValue = {
      ...stored,
      cookies: merged,
      dc0: cookieValue(merged, "d_c0") || text(stored.dc0),
      xsrf: cookieValue(merged, "_xsrf") || text(stored.xsrf),
    } as JsonValue;
    if (snapshot.revision) {
      await flare.credential.replace(next, { expectedRevision: snapshot.revision });
    } else {
      await flare.credential.replace(next);
    }
  } catch {
    // Best-effort cookie sync should never break a completed read.
  }
}

async function readAuth(): Promise<AuthState> {
  const stored = asObject(await flare.credential.read());
  if (!stored) fail("AuthenticationRequired", "error.loginRequired", "请先登录知乎");
  const cookies = parseStoredCookies(stored.cookies);
  if (!hasCookie(cookies, "z_c0")) {
    fail("AuthenticationRequired", "error.loginExpired", "知乎登录已过期，请重新登录");
  }
  const dc0 = text(stored.dc0) || cookieValue(cookies, "d_c0");
  if (!dc0) {
    fail("AuthenticationRequired", "error.loginMissingDc0", "知乎登录缺少 d_c0，请重新登录");
  }
  const xsrf =
    text(stored.xsrf) ||
    cookieValue(cookies, "_xsrf") ||
    cookieValue(cookies, "xsrf");
  const userAgent = sanitizeUserAgent(text(stored.userAgent));
  const userId = text(stored.userId).trim();
  const urlToken = text(stored.urlToken).trim();
  if (userId && urlToken) {
    URL_TOKEN_CACHE.set(userId, urlToken);
    URL_TOKEN_CACHE.set(urlToken, urlToken);
  }
  return { cookies, dc0, xsrf, ...(userAgent ? { userAgent } : {}) };
}

function parseStoredCookies(value: unknown): ZhihuCookie[] {
  const list = Array.isArray(value) ? value : [];
  const cookies: ZhihuCookie[] = [];
  for (const entry of list) {
    const cookie = asObject(entry);
    if (!cookie) continue;
    const name = text(cookie.name);
    const content = text(cookie.value);
    if (name && content) cookies.push({ name, value: content });
  }
  return cookies;
}

async function signedHeaders(
  path: string,
  auth: AuthState,
): Promise<Record<string, string>> {
  const digest = await flare.crypto.md5(ZSE93 + "+" + path + "+" + auth.dc0);
  const headers: Record<string, string> = {
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: ZHIHU_ORIGIN + "/",
    "User-Agent": auth.userAgent || USER_AGENT,
    "x-requested-with": "fetch",
    "x-zse-93": ZSE93,
    "x-zse-96": "2.0_" + encryptZseV4(digest),
  };
  if (auth.xsrf) headers["x-xsrftoken"] = auth.xsrf;
  return headers;
}

async function hostRequest(request: HttpRequestV1): Promise<HttpResponseV1> {
  try {
    return await flare.http.request(request);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      const code = (error as { code?: unknown }).code;
      if (code === "host.unavailable") {
        fail("Network", "error.network", "网络请求失败");
      }
    }
    throw error;
  }
}

function parseRetryAfter(headers: Record<string, string[]>): number | undefined {
  const entry = Object.entries(headers).find(([name]) => name.toLowerCase() === "retry-after");
  const value = entry?.[1]?.[0]?.trim();
  if (!value || !/^\d+$/.test(value)) return undefined;
  const seconds = Number(value);
  return Number.isInteger(seconds) && seconds >= 0 && seconds <= 604800 ? seconds : undefined;
}

function parseArticleKey(id: string): ArticleRef | undefined {
  const match = /^(answer(?:-detail)?|question-answer|article(?:-preview)?|pin(?:-preview)?|question):(\d+)$/.exec(id);
  if (!match) return undefined;
  const kind = match[1].replace(/-preview$/, "");
  return { kind: kind === "question-answer" || kind === "answer-detail" ? "answer" : kind as ArticleKind, id: match[2] };
}

function parseCommentsKey(id: string): ArticleRef | undefined {
  const match = /^comments:(answer|article|pin):(\d+)$/.exec(id);
  if (!match) return undefined;
  return { kind: match[1] as ArticleKind, id: match[2] };
}

function contentCommentsRef(id: string): ArticleRef | undefined {
  const ref = parseArticleKey(id) ?? parseCommentsKey(id);
  return ref?.kind === "question" ? undefined : ref;
}

function parseCommentKey(id: string): string | undefined {
  const match = /^comment(?:-replies)?:([A-Za-z0-9_-]+)$/.exec(id);
  return match?.[1];
}

function parseOffset(page: PageRequestV1): number {
  if (page.direction === "refresh") return 0;
  const cursor = page.cursor;
  if (!cursor || !/^\d+$/.test(cursor)) {
    fail("Validation", "error.cursorInvalid", "分页游标无效");
  }
  const value = Number(cursor);
  if (!Number.isSafeInteger(value) || value < 0) {
    fail("Validation", "error.cursorInvalid", "分页游标无效");
  }
  return value;
}

function parseCursorOffset(cursor: string | undefined): number {
  if (!cursor) fail("Validation", "error.cursorInvalid", "分页游标无效");
  if (!/^\d+$/.test(cursor)) fail("Validation", "error.cursorInvalid", "分页游标无效");
  const value = Number(cursor);
  if (!Number.isSafeInteger(value) || value < 0) {
    fail("Validation", "error.cursorInvalid", "分页游标无效");
  }
  return value;
}

function nextOffsetFromUrl(value: unknown): number | undefined {
  const raw = text(value).trim();
  if (!raw) return undefined;
  const match = /[?&]offset=([^&]+)/.exec(raw);
  if (match) {
    const decoded = decodeURIComponent(match[1]);
    if (/^\d+$/.test(decoded)) {
      const parsed = Number(decoded);
      if (Number.isSafeInteger(parsed) && parsed >= 0) return parsed;
    }
    return undefined;
  }
  if (/^\d+$/.test(raw)) {
    const parsed = Number(raw);
    if (Number.isSafeInteger(parsed) && parsed >= 0) return parsed;
  }
  return undefined;
}

function clampLimit(value: number): number {
  if (!Number.isFinite(value)) return PAGE_SIZE;
  return Math.max(1, Math.min(MAX_PAGE_SIZE, Math.floor(value)));
}

function titleAndBody(title: string, body: string): string {
  const parts: string[] = [];
  if (title) parts.push("<b>" + replaceZhihuEmojiShortcodes(escapeHtml(title)) + "</b>");
  if (body && body !== title) {
    const paragraphs = body.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    const characters = Array.from(paragraphs.slice(0, 2).join("\n"));
    const clipped = paragraphs.length > 2 || characters.length > PREVIEW_LENGTH;
    const preview = characters.slice(0, PREVIEW_LENGTH).join("").trimEnd();
    parts.push(replaceZhihuEmojiShortcodes(
      escapeHtml(clipped ? preview.replace(/[.。…]+$/, "") + "…" : preview).replace(/\n/g, "<br/>"),
    ));
  }
  return parts.join("<br/>") || " ";
}

function previewText(value: string): string {
  return decodeEntities(value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<img\b[^>]*>/gi, (tag) => {
      if (!isInlineIcon(tag)) return "";
      const alt = attribute(tag, "alt").trim();
      return alt ? escapeHtml(decodeEntities(alt)) : "";
    })
    .replace(/<br\s*\/?\s*>|<\/(?:p|div|li|blockquote|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]*>/g, ""))
    .split(/\r?\n/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}

function pinExcerpt(target: JsonObject): string {
  const parts: string[] = [];
  for (const value of asArray(target.content)) {
    const item = asObject(value);
    if (item?.type !== "text") continue;
    const content = previewText(text(item.content));
    if (content) parts.push(content);
  }
  return parts.join("\n") || previewText(text(target.content_html) || text(target.excerpt_title));
}

function previewImage(html: string, key: string): MediaV1[] | undefined {
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    if (isInlineIcon(tag)) continue;
    const previewUrl = normalizeMediaUrl(attribute(tag, "data-actualsrc") || attribute(tag, "src"));
    const url = normalizeMediaUrl(attribute(tag, "data-original")) ?? previewUrl;
    if (url) return [{
      id: key + "-cover",
      type: "image",
      url,
      previewUrl: previewUrl !== url ? previewUrl : undefined,
      description: decodeEntities(attribute(tag, "alt")) || undefined,
    }];
  }
  return undefined;
}

function pinTitle(pin: JsonObject): string {
  const textItem = asArray(pin.content).map(asObject).find((item) => item?.type === "text");
  return text(textItem?.title).trim();
}

function pinLabel(context: PluginInvocationContextV1): string {
  return context.locale.toLowerCase().startsWith("zh") ? "想法" : "Pin";
}

function pinImages(item: JsonObject): { url: string; previewUrl?: string }[] {
  const images: { url: string; previewUrl?: string }[] = [];
  const direct = normalizeMediaUrl(
    text(item.original_url) || text(item.image_url) || (item.type === "image" ? text(item.url) : ""),
  );
  if (direct) images.push({ url: direct, previewUrl: normalizeMediaUrl(text(item.thumbnail)) });
  for (const value of asArray(item.image_urls)) {
    const url = normalizeMediaUrl(text(value));
    if (url) images.push({ url });
  }
  return images;
}

function pinMedia(target: JsonObject, keyId: string): MediaV1[] | undefined {
  const media: MediaV1[] = [];
  const urls = new Set<string>();
  for (const value of asArray(target.content)) {
    const item = asObject(value);
    if (!item) continue;
    for (const image of pinImages(item)) {
      if (urls.has(image.url)) continue;
      urls.add(image.url);
      media.push({ id: keyId + "-" + media.length, type: "image", ...image });
      if (media.length === 9) return media;
    }
  }
  return media.length ? media : undefined;
}

function imageMedia(
  value: string | undefined,
  id: string,
): MediaV1[] | undefined {
  const url = normalizeMediaUrl(value || "");
  return url ? [{ id, type: "image", url }] : undefined;
}

const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "\u2070", "1": "\u00b9", "2": "\u00b2", "3": "\u00b3", "4": "\u2074",
  "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079",
  "+": "\u207a", "-": "\u207b", "(": "\u207d", ")": "\u207e",
};
const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "\u2080", "1": "\u2081", "2": "\u2082", "3": "\u2083", "4": "\u2084",
  "5": "\u2085", "6": "\u2086", "7": "\u2087", "8": "\u2088", "9": "\u2089",
  "+": "\u208a", "-": "\u208b", "(": "\u208d", ")": "\u208e",
};

type FootnoteReference = { numero: string; text: string; url?: string };

function mapUnicodeScript(raw: string, table: Record<string, string>): string | undefined {
  const textValue = decodeEntities(raw).trim();
  if (!textValue) return undefined;
  let result = "";
  for (const ch of textValue) {
    const mapped = table[ch];
    if (!mapped) return undefined;
    result += mapped;
  }
  return result;
}

function extractMathTex(tag: string, fallback = ""): string {
  const dataTex = decodeEntities(attribute(tag, "data-tex")).trim();
  if (dataTex) return dataTex;
  const alt = decodeEntities(attribute(tag, "alt")).trim();
  if (alt) return alt;
  const src = decodeEntities(attribute(tag, "src")).trim();
  const queryTex = /[?&]tex=([^&#]+)/i.exec(src)?.[1];
  if (queryTex) {
    try {
      return decodeURIComponent(queryTex).trim();
    } catch {
      // Ignore malformed equation query parameter.
    }
  }
  return stripTags(fallback).trim();
}

function formatCodeBlock(innerHtml: string): string {
  const plain = decodeEntities(
    innerHtml
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<[^>]*>/g, ""),
  )
    .replace(/\r\n?/g, "\n")
    .replace(/^\n/, "")
    .replace(/\n$/, "");
  if (!plain.trim()) return "";
  const formatted = plain
    .split("\n")
    .map((line) => escapeHtml(line.replace(/\t/g, "  ")).replace(/^ +/, (spaces) => "&nbsp;".repeat(spaces.length)))
    .join("<br/>");
  return "<blockquote><code>" + formatted + "</code></blockquote>";
}

function convertOrderedLists(html: string): string {
  const innerOl = /<ol\b([^>]*)>((?:(?!<ol\b|<\/ol>)[\s\S])*)<\/ol>/gi;
  let current = html;
  for (let pass = 0; pass < 16; pass += 1) {
    let changed = false;
    current = current.replace(innerOl, (_match, attrs: string, body: string) => {
      changed = true;
      const startAttr = Number.parseInt(attribute(attrs, "start"), 10);
      let index = Number.isInteger(startAttr) && startAttr > 0 ? startAttr : 1;
      const isReferenceList = /\bReferenceList\b/i.test(attribute(attrs, "class"));
      const items: string[] = [];
      for (const itemMatch of body.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
        let content = itemMatch[1].trim();
        if (isReferenceList) {
          content = content.replace(/<a\b[^>]*href\s*=\s*(?:"[^"]*#[^"]*"|'[^']*#[^']*')[^>]*>\s*(?:\^|↑|↩)\s*<\/a>/gi, "").trim();
        }
        content = content.replace(/^<p\b[^>]*>([\s\S]*?)<\/p>$/i, "$1").trim();
        if (!content) continue;
        const line = index + ". " + content;
        items.push(isReferenceList ? "<p><small>" + line + "</small></p>" : "<p>" + line + "</p>");
        index += 1;
      }
      if (!items.length) return "";
      return isReferenceList ? "<blockquote>" + items.join("") + "</blockquote>" : items.join("");
    });
    if (!changed) break;
  }
  return current;
}

function convertTables(html: string): string {
  return html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_match, tableBody: string) => {
    const rows: string[] = [];
    for (const rowMatch of tableBody.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const cells: { header: boolean; content: string }[] = [];
      for (const cellMatch of rowMatch[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
        const content = cellMatch[2]
          .replace(/<\/(?:p|div)>/gi, " ")
          .replace(/<(?:p|div)\b[^>]*>/gi, "")
          .replace(/\s+/g, " ")
          .trim();
        cells.push({ header: cellMatch[1].toLowerCase() === "th", content });
      }
      if (!cells.length || cells.every((cell) => !cell.content)) continue;
      const line = cells.map((cell) => cell.content || "-").join(" | ");
      const isHeaderRow = cells.every((cell) => cell.header);
      rows.push(isHeaderRow ? "<p><b>" + line + "</b></p>" : "<p>" + line + "</p>");
    }
    return rows.length ? "<blockquote>" + rows.join("") + "</blockquote>" : "";
  });
}

function cleanHtml(
  value: string,
  blockImages = false,
  options: { chinese?: boolean } = {},
): string {
  const chinese = options.chinese ?? true;
  let html = value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");

  // Protect formatted code blocks and math formulas from inline emoji/script rewrites.
  const protectedBlocks: string[] = [];
  const stashProtected = (markup: string): string => {
    const token = "\u0000ZHIHU_PROTECTED_" + protectedBlocks.length + "\u0000";
    protectedBlocks.push(markup);
    return token;
  };

  html = html.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_match, inner: string) => {
    const formatted = formatCodeBlock(inner);
    return formatted ? stashProtected(formatted) : "";
  });

  html = html.replace(
    /<span\b([^>]*\bclass\s*=\s*(?:"[^"]*\bztext-math\b[^"]*"|'[^']*\bztext-math\b[^']*')[^>]*)>([\s\S]*?)<\/span>/gi,
    (_match, attrs: string, inner: string) => {
      const tex = extractMathTex("<span " + attrs + ">", inner);
      if (!tex) return "";
      const isBlock = attribute(attrs, "data-eeimg") === "2";
      const markup = isBlock
        ? "<blockquote><code>" + escapeHtml(tex) + "</code></blockquote>"
        : "<code>" + escapeHtml(tex) + "</code>";
      return stashProtected(markup);
    },
  );

  html = html.replace(/<img\b[^>]*\beeimg\s*=\s*(?:"(\w+)"|'(\w+)'|(\w+))[^>]*>/gi, (tag, d?: string, s?: string, u?: string) => {
    const tex = extractMathTex(tag);
    if (!tex) return "";
    const isBlock = (d ?? s ?? u) === "2";
    const markup = isBlock
      ? "<blockquote><code>" + escapeHtml(tex) + "</code></blockquote>"
      : "<code>" + escapeHtml(tex) + "</code>";
    return stashProtected(markup);
  });

  // Convert Zhihu reference footnotes and ordinary superscripts/subscripts.
  const references: FootnoteReference[] = [];
  const seenReferences = new Set<string>();
  const hasNativeReferenceList = /\bReferenceList\b/i.test(html);
  html = html.replace(/<sup\b([^>]*)>([\s\S]*?)<\/sup>/gi, (_match, attrs: string, inner: string) => {
    const draftType = attribute(attrs, "data-draft-type").toLowerCase();
    const rawNumero = decodeEntities(attribute(attrs, "data-numero")).trim();
    const rawText = decodeEntities(attribute(attrs, "data-text")).trim();
    const rawUrl = attribute(attrs, "data-url");
    if (draftType === "reference" || rawNumero || rawText || rawUrl) {
      const fallbackNum = /\d+/.exec(stripTags(inner))?.[0] || String(references.length + 1);
      const numero = rawNumero || fallbackNum;
      const innerHref = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(inner);
      const url = sanitizeZhihuHref(rawUrl) ?? sanitizeZhihuHref(innerHref?.[1] ?? innerHref?.[2] ?? "");
      if (rawText || url) {
        const dedupeKey = numero + "|" + rawText + "|" + (url ?? "");
        if (!seenReferences.has(dedupeKey)) {
          seenReferences.add(dedupeKey);
          references.push({ numero, text: rawText, url });
        }
      }
      const badge = "[" + escapeHtml(numero) + "]";
      return url
        ? '<small><a href="' + escapeAttribute(url) + '">' + badge + "</a></small>"
        : "<small>" + badge + "</small>";
    }
    if (!/<[^>]*>/.test(inner)) {
      const unicode = mapUnicodeScript(inner, SUPERSCRIPT_MAP);
      if (unicode) return unicode;
    }
    const trimmed = inner.trim();
    return trimmed ? "<small>" + trimmed + "</small>" : "";
  });

  html = html.replace(/<sub\b[^>]*>([\s\S]*?)<\/sub>/gi, (_match, inner: string) => {
    if (!/<[^>]*>/.test(inner)) {
      const unicode = mapUnicodeScript(inner, SUBSCRIPT_MAP);
      if (unicode) return unicode;
    }
    const trimmed = inner.trim();
    return trimmed ? "<small>" + trimmed + "</small>" : "";
  });

  // Convert Zhihu link cards so empty/card anchors always show a readable link.
  html = html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (original, attrs: string, inner: string) => {
    const isLinkCard = attribute(attrs, "data-draft-type").toLowerCase() === "link-card" ||
      /\blink-card\b/i.test(attribute(attrs, "class"));
    if (!isLinkCard) return original;
    const url = sanitizeZhihuHref(attribute(attrs, "href"));
    const label = stripTags(inner).trim() || decodeEntities(attribute(attrs, "data-text")).trim() || url || "";
    if (!url) return label ? escapeHtml(label) : "";
    const anchor = '<a href="' + escapeAttribute(url) + '">' + escapeHtml(label || url) + "</a>";
    return blockImages ? "<blockquote><p>" + anchor + "</p></blockquote>" : anchor;
  });

  html = convertOrderedLists(html);
  html = convertTables(html);
  html = html.replace(/<hr\b[^>]*\/?>/gi, "<center><small>———</small></center>");

  // Flare uses figure elements to distinguish article images from inline icons.
  const imageMarkup = blockImages ? /<\/?figure\b[^>]*>|<img\b[^>]*>/gi : /<img\b[^>]*>/gi;
  let figureDepth = 0;
  html = html.replace(imageMarkup, (tag) => {
    if (/^<figure\b/i.test(tag)) {
      figureDepth += 1;
      return tag;
    }
    if (/^<\/figure\b/i.test(tag)) {
      figureDepth = Math.max(0, figureDepth - 1);
      return tag;
    }
    const source =
      attribute(tag, "data-original") ||
      attribute(tag, "data-actualsrc") ||
      attribute(tag, "src");
    const alt = attribute(tag, "alt");
    const url = normalizeMediaUrl(source);
    if (!url) return "";
    const altAttribute = alt
      ? ' alt="' + escapeAttribute(decodeEntities(alt)) + '"'
      : "";
    const image = '<img src="' + escapeAttribute(url) + '"' + altAttribute + " />";
    return blockImages && figureDepth === 0 && !isInlineIcon(tag) ? "<figure>" + image + "</figure>" : image;
  });
  html = html.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  html = html.replace(/\s+src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (_match, doubleQuoted?: string, singleQuoted?: string, unquoted?: string) => {
      const url = normalizeMediaUrl(doubleQuoted ?? singleQuoted ?? unquoted ?? "");
      return url ? ' src="' + escapeAttribute(url) + '"' : "";
    });
  html = html.replace(/\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (_match, doubleQuoted?: string, singleQuoted?: string, unquoted?: string) => {
      const url = sanitizeZhihuHref(doubleQuoted ?? singleQuoted ?? unquoted ?? "");
      return url ? ' href="' + escapeAttribute(url) + '"' : "";
    });

  html = replaceZhihuEmojiShortcodes(html);

  if (blockImages && references.length > 0 && !hasNativeReferenceList) {
    const heading = chinese ? "参考" : "References";
    const refLines = references.map((item) => {
      const prefix = escapeHtml(item.numero) + ". ";
      if (item.url && item.text) {
        return '<p><small>' + prefix + '<a href="' + escapeAttribute(item.url) + '">' + escapeHtml(item.text) + "</a></small></p>";
      }
      if (item.url) {
        return '<p><small>' + prefix + '<a href="' + escapeAttribute(item.url) + '">' + escapeHtml(item.url) + "</a></small></p>";
      }
      return "<p><small>" + prefix + escapeHtml(item.text) + "</small></p>";
    });
    html += "<center><small>———</small></center><p><b>" + heading + "</b></p><blockquote>" + refLines.join("") + "</blockquote>";
  }

  for (let index = 0; index < protectedBlocks.length; index += 1) {
    html = html.replace("\u0000ZHIHU_PROTECTED_" + index + "\u0000", () => protectedBlocks[index]);
  }

  return html.trim() || " ";
}

function sanitizeZhihuHref(raw: string): string | undefined {
  let url = decodeEntities(raw).trim();
  if (!url) return undefined;
  if (url.startsWith("/") && !url.startsWith("//")) {
    url = ZHIHU_ORIGIN + url;
  }
  const redirect = /^(?:https?:)?\/\/link\.zhihu\.com\/?\?(?:[^#]*&)?target=([^&#]+)/i.exec(url);
  if (redirect) {
    try {
      url = decodeURIComponent(redirect[1]);
    } catch {
      return undefined;
    }
  }
  return normalizeLinkUrl(url);
}

function isInlineIcon(tag: string): boolean {
  return /(?:^|[\s_-])(?:emoji|emoticon|sticker)(?:$|[\s_-])/i.test(attribute(tag, "class")) ||
    Boolean(attribute(tag, "eeimg"));
}

function attribute(tag: string, name: string): string {
  const pattern = new RegExp("(?:^|\\s)" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i");
  const match = pattern.exec(tag);
  return match ? (match[1] ?? match[2] ?? match[3] ?? "") : "";
}

function normalizeMediaUrl(value: string): string | undefined {
  let url = decodeEntities(value).trim();
  if (!url) return undefined;
  if (url.startsWith("//")) url = "https:" + url;
  url = url.replace(/^http:\/\//i, "https://");
  if (/^https:\/\/[^\s/@]+@/i.test(url)) return undefined;
  return /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#]|$)/i.test(url) && !/[\s<>"']/.test(url)
    ? url
    : undefined;
}

function normalizeLinkUrl(value: string): string | undefined {
  return normalizeMediaUrl(value);
}

function stripTags(value: string): string {
  return decodeEntities(
    value
      .replace(/<emoji\b[^>]*>/gi, (tag) => {
        const alt = attribute(tag, "alt").trim();
        return alt ? " " + alt + " " : " ";
      })
      .replace(/<img\b[^>]*>/gi, (tag) => {
        if (!isInlineIcon(tag)) return " ";
        const alt = attribute(tag, "alt").trim();
        return alt ? " " + alt + " " : " ";
      })
      .replace(/<[^>]*>/g, " "),
  ).replace(/\s+/g, " ");
}

function zhihuSourceLanguages(...parts: string[]): string[] | undefined {
  const prose = parts.map((part) => part.replace(/(?:https?:\/\/|www\.)\S+/gi, ""));
  const combined = prose.join(" ");
  if (!/\p{Script=Han}/u.test(combined)) return undefined;
  if (/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(combined)) {
    return undefined;
  }

  // Check the excerpt separately so a Chinese question title cannot hide a foreign answer.
  for (const part of prose) {
    const hanCount = part.match(/\p{Script=Han}/gu)?.length ?? 0;
    const foreignWords = part.replace(/\p{Script=Han}/gu, " ").match(/\p{L}+/gu)?.length ?? 0;
    if (foreignWords >= 2 && foreignWords * 2 > hanCount) return undefined;
  }

  // Use common script-specific forms. Shared Han characters follow Zhihu's Simplified default.
  const simplified = /[与为书买亲们众会体写动发变听问国图场实对学应开当总戏战报换数时术机条样汉没测湾点现环画种简经网线号视计评语说读课车转这过还进选长门闭间队际难电风马验龙]/u;
  const traditional = /[與為書買親們眾會體寫動發變聽問國圖場實對學應開當總戲戰報換數時術機條樣漢沒測灣點現環畫種簡經網線號視計評語說讀課車轉這過還進選長門閉間隊際難電風馬驗龍個熱頁關]/u;
  if (!traditional.test(combined)) return ["zh-Hans"];
  return simplified.test(combined) ? undefined : ["zh-Hant"];
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "\u2014",
  ndash: "\u2013",
  hellip: "\u2026",
  ldquo: "\u201c",
  rdquo: "\u201d",
  lsquo: "\u2018",
  rsquo: "\u2019",
  middot: "\u00b7",
};

function decodeEntities(value: string): string {
  return value.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (entity, dec?: string, hex?: string, named?: string) => {
    if (named) return NAMED_ENTITIES[named.toLowerCase()] ?? entity;
    const code = dec ? Number.parseInt(dec, 10) : Number.parseInt(hex!, 16);
    if (!Number.isInteger(code) || code <= 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
      return entity;
    }
    return code === 0xa0 ? " " : String.fromCodePoint(code);
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/'/g, "&#39;");
}

function memberIdOf(member: JsonObject): string {
  return text(member.id).trim() || text(member.url_token).trim();
}

function hasCookie(cookies: ZhihuCookie[], name: string): boolean {
  return cookies.some(
    (cookie) => cookie.name === name && cookie.value.length > 0,
  );
}

function cookieValue(cookies: ZhihuCookie[], name: string): string {
  const found = cookies.find((cookie) => cookie.name === name);
  return found ? found.value : "";
}

function parseJsonObject(body: string): JsonObject | undefined {
  try {
    // Keep Zhihu's long IDs exact before JSON.parse converts numeric literals to JS numbers.
    const json = /"(?:id|question_id)"\s*:\s*\d{16,}(?=\s*[,}])/.test(body)
      ? body.replace(
        /("(?:id|question_id)"\s*:\s*)(\d{16,})(?=\s*[,}])|"(?:[^"\\]|\\.)*"/g,
        (token, prefix?: string, digits?: string) =>
          prefix && digits && !Number.isSafeInteger(Number(digits)) ? prefix + '"' + digits + '"' : token,
      )
      : body;
    const parsed: unknown = JSON.parse(json);
    return asObject(parsed);
  } catch {
    return undefined;
  }
}

function asObject(value: unknown): JsonObject | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : undefined;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

function numericId(value: unknown): string | undefined {
  if (typeof value === "number" && !Number.isSafeInteger(value)) return undefined;
  const id = text(value).trim();
  return /^\d+$/.test(id) ? id : undefined;
}

function numberOrUndefined(value: unknown): number | undefined {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : undefined;
}

function boolOr(value: unknown, fallback: boolean): boolean {
  if (value === true || value === 1 || value === "1" || value === "true") {
    return true;
  }
  if (value === false || value === 0 || value === "0" || value === "false") {
    return false;
  }
  return fallback;
}

function isoFromTimestamp(value: unknown): string | undefined {
  const raw =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d+$/.test(value)
        ? Number(value)
        : NaN;
  if (!Number.isFinite(raw) || raw <= 0) return undefined;
  const milliseconds = raw > 1e12 ? raw : raw * 1000;
  const date = new Date(milliseconds);
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

function accountHost(context: PluginInvocationContextV1): string {
  return context.origin.slice("https://".length);
}

function fail(
  code: PluginErrorCodeV1,
  key: string,
  fallback: string,
  args?: Record<string, JsonPrimitive>,
): never {
  throw flare.error({
    code,
    message: args ? { key, fallback, args } : { key, fallback },
  });
}

function failRemoteMessage(
  code: PluginErrorCodeV1,
  message: string,
  key: string,
  fallback: string,
  remoteCode?: string,
): never {
  throw flare.error({
    code,
    message: message ? { value: message } : { key, fallback },
    ...(remoteCode ? { remoteCode: remoteCode.slice(0, 512) } : {}),
  });
}

function encryptZseV4(input: string): string {
  const inputBytes = utf8Bytes(input);
  const plain = new Uint8Array(2 + inputBytes.length);
  plain[0] = 210;
  plain[1] = 0;
  plain.set(inputBytes, 2);
  const pad = 16 - (plain.length % 16);
  const padded = new Uint8Array(plain.length + pad);
  padded.set(plain);
  padded.fill(pad, plain.length);
  const first = new Uint8Array(16);
  for (let index = 0; index < 16; index += 1) {
    first[index] = padded[index] ^ KEY16[index] ^ 42;
  }
  let previous = rBlock(first);
  const cipher = new Uint8Array(padded.length);
  cipher.set(previous, 0);
  for (let offset = 16; offset < padded.length; offset += 16) {
    const block = new Uint8Array(16);
    for (let index = 0; index < 16; index += 1) {
      block[index] = padded[offset + index] ^ previous[index];
    }
    previous = rBlock(block);
    cipher.set(previous, offset);
  }
  return customEncode(cipher);
}

const ZSE_ZB = [
  20, 223, 245, 7, 248, 2, 194, 209, 87, 6, 227, 253, 240, 128, 222, 91, 237,
  9, 125, 157, 230, 93, 252, 205, 90, 79, 144, 199, 159, 197, 186, 167, 39, 37,
  156, 198, 38, 42, 43, 168, 217, 153, 15, 103, 80, 189, 71, 191, 97, 84, 247,
  95, 36, 69, 14, 35, 12, 171, 28, 114, 178, 148, 86, 182, 32, 83, 158, 109, 22,
  255, 94, 238, 151, 85, 77, 124, 254, 18, 4, 26, 123, 176, 232, 193, 131, 172,
  143, 142, 150, 30, 10, 146, 162, 62, 224, 218, 196, 229, 1, 192, 213, 27, 110,
  56, 231, 180, 138, 107, 242, 187, 54, 120, 19, 44, 117, 228, 215, 203, 53,
  239, 251, 127, 81, 11, 133, 96, 204, 132, 41, 115, 73, 55, 249, 147, 102, 48,
  122, 145, 106, 118, 74, 190, 29, 16, 174, 5, 177, 129, 63, 113, 99, 31, 161,
  76, 246, 34, 211, 13, 60, 68, 207, 160, 65, 111, 82, 165, 67, 169, 225, 57,
  112, 244, 155, 51, 236, 200, 233, 58, 61, 47, 100, 137, 185, 64, 17, 70, 234,
  163, 219, 108, 170, 166, 59, 149, 52, 105, 24, 212, 78, 173, 45, 0, 116, 226,
  119, 136, 206, 135, 175, 195, 25, 92, 121, 208, 126, 139, 3, 75, 141, 21, 130,
  98, 241, 40, 154, 66, 184, 49, 181, 46, 243, 88, 101, 183, 8, 23, 72, 188,
  104, 179, 210, 134, 250, 201, 164, 89, 216, 202, 220, 50, 221, 152, 140, 33,
  235, 214,
];

const ZSE_ZK = [
  1170614578, 1024848638, 1413669199, 3951632832, 3528873006, 2921909214,
  4151847688, 3997739139, 1933479194, 3323781115, 3888513386, 460404854,
  3747539722, 2403641034, 2615871395, 2119585428, 2265697227, 2035090028,
  2773447226, 4289380121, 4217216195, 2200601443, 3051914490, 1579901135,
  1321810770, 456816404, 2903323407, 4065664991, 330002838, 3506006750,
  363569021, 2347096187,
];

const ZSE_ALPHABET =
  "6fpLRqJO8M/c3jnYxFkUVC4ZIG12SiH=5v0mXDazWBTsuw7QetbKdoPyAl+hN9rgE";
const KEY16 = new Uint8Array([
  0x30, 0x35, 0x39, 0x30, 0x35, 0x33, 0x66, 0x37, 0x64, 0x31, 0x35, 0x65,
  0x30, 0x31, 0x64, 0x37,
]);

function rotateLeft(value: number, bits: number): number {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0;
}

function zseG(tt: number): number {
  const ti =
    ((ZSE_ZB[(tt >>> 24) & 255] << 24) |
      (ZSE_ZB[(tt >>> 16) & 255] << 16) |
      (ZSE_ZB[(tt >>> 8) & 255] << 8) |
      ZSE_ZB[tt & 255]) >>>
    0;
  return (
    ti ^
    rotateLeft(ti, 2) ^
    rotateLeft(ti, 10) ^
    rotateLeft(ti, 18) ^
    rotateLeft(ti, 24)
  ) >>> 0;
}

function rBlock(input: Uint8Array): Uint8Array {
  const tr = new Array<number>(36);
  for (let index = 0; index < 4; index += 1) {
    tr[index] = readU32Be(input, index * 4);
  }
  for (let index = 0; index < 32; index += 1) {
    tr[index + 4] =
      (tr[index] ^
        zseG((tr[index + 1] ^ tr[index + 2] ^ tr[index + 3] ^ ZSE_ZK[index]) >>> 0)) >>>
      0;
  }
  const output = new Uint8Array(16);
  writeU32Be(tr[35], output, 0);
  writeU32Be(tr[34], output, 4);
  writeU32Be(tr[33], output, 8);
  writeU32Be(tr[32], output, 12);
  return output;
}

function customEncode(bytesIn: Uint8Array): string {
  let bytes = bytesIn;
  const remainder = bytes.length % 3;
  if (remainder !== 0) {
    const padded = new Uint8Array(bytes.length + (3 - remainder));
    padded.set(bytes);
    bytes = padded;
  }
  let output = "";
  let index = 0;
  for (let position = bytes.length - 1; position >= 0; position -= 3) {
    let value = 0;
    const mask0 = (58 >>> (8 * (index % 4))) & 255;
    index += 1;
    value |= (bytes[position] ^ mask0) & 255;
    const mask1 = (58 >>> (8 * (index % 4))) & 255;
    index += 1;
    value |= ((bytes[position - 1] ^ mask1) & 255) << 8;
    const mask2 = (58 >>> (8 * (index % 4))) & 255;
    index += 1;
    value |= ((bytes[position - 2] ^ mask2) & 255) << 16;
    output += ZSE_ALPHABET[value & 63];
    output += ZSE_ALPHABET[(value >>> 6) & 63];
    output += ZSE_ALPHABET[(value >>> 12) & 63];
    output += ZSE_ALPHABET[(value >>> 18) & 63];
  }
  return output;
}

function readU32Be(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function writeU32Be(value: number, bytes: Uint8Array, offset: number): void {
  bytes[offset] = (value >>> 24) & 255;
  bytes[offset + 1] = (value >>> 16) & 255;
  bytes[offset + 2] = (value >>> 8) & 255;
  bytes[offset + 3] = value & 255;
}

function utf8Bytes(value: string): Uint8Array {
  const bytes: number[] = [];
  for (let index = 0; index < value.length; index += 1) {
    let code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff && index + 1 < value.length) {
      const next = value.charCodeAt(index + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
        index += 1;
      }
    }
    if (code <= 0x7f) {
      bytes.push(code);
    } else if (code <= 0x7ff) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code <= 0xffff) {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return new Uint8Array(bytes);
}
