"use strict";
(() => {
  // src/plugin.ts
  var ACCOUNT_CAPABILITIES_CAPABILITY = "flare.datasource.account-capabilities/v1";
  var SESSION_CHALLENGE_CAPABILITY = "flare.datasource.session-challenge/v1";
  var TIMELINE_CAPABILITY = "flare.datasource.timeline/v1";
  var ARTICLE_CAPABILITY = "flare.datasource.article/v1";
  var POST_CAPABILITY = "flare.datasource.post/v1";
  var COMPOSE_CAPABILITY = "flare.datasource.compose/v2";
  var TAB_CATALOG_CAPABILITY = "flare.datasource.tab-catalog/v1";
  var NOTIFICATION_CAPABILITY = "flare.datasource.notification/v1";
  var SEARCH_CAPABILITY = "flare.datasource.search/v1";
  var PROFILE_CAPABILITY = "flare.datasource.profile/v1";
  var READ_ONLY_COMPOSE_CONFIG = {
    supportedTypes: ["reply"]
  };
  var ACCOUNT_CAPABILITIES = {
    [ACCOUNT_CAPABILITIES_CAPABILITY]: ["negotiate"],
    [SESSION_CHALLENGE_CAPABILITY]: ["complete"],
    [TIMELINE_CAPABILITY]: ["page"],
    [ARTICLE_CAPABILITY]: ["detail", "comments"],
    [POST_CAPABILITY]: ["detail", "context", "contextTabs", "contextPage"],
    [COMPOSE_CAPABILITY]: ["publish"],
    [TAB_CATALOG_CAPABILITY]: ["page"],
    [NOTIFICATION_CAPABILITY]: ["page", "badge"],
    [SEARCH_CAPABILITY]: ["posts", "profiles", "discoverPosts", "discoverProfiles", "discoverHashtags"],
    [PROFILE_CAPABILITY]: [
      "byId",
      "byHandle",
      "timeline",
      "following",
      "followers"
    ]
  };
  var ZHIHU_ORIGIN = "https://www.zhihu.com";
  var ZSE93 = "101_3_3.0";
  var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  var MEMBER_INCLUDE = "id,name,url_token,avatar_url,headline,description,cover_url,gender,follower_count,following_count,answer_count,articles_count,is_following,is_followed,user_type";
  var ANSWER_DETAIL_INCLUDE = "content,excerpt,voteup_count,comment_count,question.title,question.id,question.answer_count,question.follower_count,question.created,author.name,author.url_token,author.avatar_url,author.headline,created_time,updated_time";
  var ARTICLE_DETAIL_INCLUDE = "content,excerpt,voteup_count,comment_count,author.name,author.url_token,author.avatar_url,author.headline,created,updated,image_url";
  var QUESTION_DETAIL_INCLUDE = "detail,excerpt,author,answer_count,follower_count,visit_count,topics,created,created_time,updated_time";
  var NOTIFICATION_BADGE_INCLUDE = "default_notifications_count,follow_notifications_count,vote_thank_notifications_count";
  var RECOMMEND_PATH = "/api/v3/feed/topstory/recommend";
  var PAGE_SIZE = 20;
  var MAX_PAGE_SIZE = 20;
  var PREVIEW_LENGTH = 144;
  var SESSION_COOKIE_NAMES = /* @__PURE__ */ new Set(["z_c0", "d_c0", "_xsrf", "SESSIONID", "KLBRSID"]);
  var URL_TOKEN_CACHE = /* @__PURE__ */ new Map();
  var COMMENT_CONTEXT = /* @__PURE__ */ new Map();
  var CHILD_COMMENT_INFO = /* @__PURE__ */ new Map();
  var RESOLVED_BARE_IDS = /* @__PURE__ */ new Map();
  var DEFAULT_OPTIONS = {
    hidePaidContent: false,
    hideVideoItems: false,
    showCommentPreviews: true,
    defaultAnswerSort: "default",
    defaultCommentSort: "score",
    blockedKeywords: []
  };
  function rememberResolvedBareId(id, ref) {
    if (!id) return;
    if (RESOLVED_BARE_IDS.size >= 200) {
      const oldest = RESOLVED_BARE_IDS.keys().next().value;
      if (oldest !== void 0) RESOLVED_BARE_IDS.delete(oldest);
    }
    RESOLVED_BARE_IDS.set(id, ref);
  }
  function rememberCommentContext(commentId, ref) {
    if (!commentId || ref.id === "0") return;
    if (COMMENT_CONTEXT.size >= 500) {
      const oldest = COMMENT_CONTEXT.keys().next().value;
      if (oldest !== void 0) COMMENT_CONTEXT.delete(oldest);
    }
    COMMENT_CONTEXT.set(commentId, ref);
  }
  function rememberChildCommentInfo(commentId, isChild, childCount) {
    if (!commentId) return;
    if (CHILD_COMMENT_INFO.size >= 500) {
      const oldest = CHILD_COMMENT_INFO.keys().next().value;
      if (oldest !== void 0) CHILD_COMMENT_INFO.delete(oldest);
    }
    CHILD_COMMENT_INFO.set(commentId, { isChild, childCount });
  }
  defineFlareSocialPlugin({
    login: {
      browser: {
        async begin(_request, context) {
          return { type: "webCookie", startUrl: context.origin + "/signin?next=%2F" };
        },
        async check(request, context) {
          const path = "/api/v4/me";
          const probeUrl = context.origin + path;
          const cookies = request.cookies.cookies.filter((cookie) => cookie.sourceUrl === probeUrl && cookie.value).map(({ name: name2, value }) => ({ name: name2, value }));
          const userAgent = sanitizeUserAgent(request.userAgent);
          const auth = {
            cookies,
            dc0: cookieValue(cookies, "d_c0"),
            xsrf: cookieValue(cookies, "_xsrf"),
            ...userAgent ? { userAgent } : {}
          };
          if (!hasCookie(cookies, "z_c0") || !auth.dc0) {
            return { type: "pending" };
          }
          const response = await hostRequest({
            url: probeUrl,
            cookies,
            headers: await signedHeaders(path, auth)
          });
          if (response.status === 401 || response.status === 403) {
            return { type: "pending" };
          }
          if (response.status < 200 || response.status >= 300) {
            fail("Remote", "error.loginVerifyRejected", "\u77E5\u4E4E\u62D2\u7EDD\u4E86\u767B\u5F55\u6821\u9A8C\u8BF7\u6C42");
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
          const finalAuth = {
            cookies: mergedCookies,
            dc0: cookieValue(mergedCookies, "d_c0") || auth.dc0,
            xsrf: cookieValue(mergedCookies, "_xsrf") || auth.xsrf,
            ...userAgent ? { userAgent } : {}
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
                avatarUrl: text(root.avatar_url)
              },
              profile: {
                key: { id: userId, host: accountHost(context) },
                handle: urlToken || name || userId,
                displayName: name || urlToken || userId,
                avatarUrl: normalizeMediaUrl(text(root.avatar_url)),
                url: "https://www.zhihu.com/people/" + encodeURIComponent(urlToken || userId)
              },
              capabilities: ACCOUNT_CAPABILITIES,
              composeConfig: READ_ONLY_COMPOSE_CONFIG
            }
          };
        }
      }
    },
    capabilities: {
      accountCapabilities: {
        async negotiate() {
          await readAuth();
          return {
            capabilities: ACCOUNT_CAPABILITIES,
            composeConfig: READ_ONLY_COMPOSE_CONFIG
          };
        }
      },
      compose: {
        async publish() {
          fail("Unsupported", "error.readOnly", "\u77E5\u4E4E\u63D2\u4EF6\u4E3A\u53EA\u8BFB\u6A21\u5F0F\uFF0C\u4E0D\u652F\u6301\u56DE\u590D\u6216\u53D1\u5E16");
        }
      },
      sessionChallenge: {
        complete: completeSessionChallenge
      },
      timeline: {
        async page(request, context) {
          if (request.page.direction === "newer") {
            fail("Unsupported", "error.timelineNewerUnsupported", "\u77E5\u4E4E\u65F6\u95F4\u7EBF\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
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
          if (collection) return loadCollection(collection[1], request.page, context);
          fail("Unsupported", "error.timelineUnknown", "\u672A\u77E5\u7684\u77E5\u4E4E\u65F6\u95F4\u7EBF\uFF1A{id}", { id: request.timelineId });
        }
      },
      tabCatalog: {
        page: loadCollectionTabs
      },
      notification: {
        async page(request, context) {
          return loadNotifications(request.page, context);
        },
        async badge(_request, context) {
          return loadNotificationBadge(context);
        }
      },
      search: {
        async posts(request, context) {
          return loadSearch(request, "general", context, (result) => {
            const post = mapFeedTarget(result, context);
            return post ? { type: "post", post } : void 0;
          });
        },
        async profiles(request, context) {
          return loadSearch(request, "people", context, (result) => result.type === "people" ? mapAuthor(result, context) : void 0);
        },
        async discoverPosts(request, context) {
          return loadHot(request.page, context);
        },
        async discoverProfiles(request, context) {
          const recommendations = await loadRecommend(request.page, context);
          const profiles = /* @__PURE__ */ new Map();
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
          const words = /* @__PURE__ */ new Set();
          for (const value of asArray(asObject(root.top_search)?.words)) {
            const query = text(asObject(value)?.query).trim();
            if (query && query.length <= 1024) words.add(query);
            if (words.size === limit) break;
          }
          return { items: [...words].map((name) => ({ name })), endReached: true };
        }
      },
      post: {
        async detail(request, context) {
          const commentsRef = parseCommentsKey(request.key.id);
          if (commentsRef) {
            const post = await loadContentPost(commentsRef, context, false);
            return {
              post: {
                ...post,
                key: request.key,
                media: void 0,
                target: { type: "article", key: { id: commentsRef.kind + ":" + commentsRef.id, host: accountHost(context) } }
              }
            };
          }
          const commentId = parseCommentKey(request.key.id);
          if (commentId) {
            return { post: await loadCommentPost(commentId, request.key, context) };
          }
          const ref = parseArticleKey(request.key.id);
          if (ref && ref.kind !== "question") return loadContentPostDetail(ref, context);
          if (/^\d+$/.test(request.key.id)) {
            return loadBareDeepLinkDetail(request.key.id, context);
          }
          return { post: await loadQuestionPost(request.key.id, context) };
        },
        async contextTabs(request) {
          const options = await readOptions();
          const directRef = contentCommentsRef(request.key.id) ?? resolvedContentRef(request.key.id);
          if (directRef) {
            return {
              tabs: [{
                id: "comments",
                title: { key: "contextTab.comments", fallback: "Comments" },
                filter: {
                  defaultOptionId: options.defaultCommentSort,
                  options: [
                    { id: "score", title: { key: "contextFilter.score", fallback: "Default" } },
                    { id: "ts", title: { key: "contextFilter.ts", fallback: "Newest" } }
                  ]
                }
              }],
              replyTabId: "comments"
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
                    { id: "score", title: { key: "contextFilter.childScore", fallback: "Top" } }
                  ]
                }
              }]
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
                    { id: "updated", title: { key: "contextFilter.updated", fallback: "Newest" } }
                  ]
                }
              }]
            };
          }
          return { tabs: [] };
        },
        async contextPage(request, context) {
          const options = await readOptions();
          const commentsRef = contentCommentsRef(request.key.id) ?? resolvedContentRef(request.key.id);
          if (commentsRef) {
            const orderBy = request.filterId === "ts" ? "ts" : request.filterId === "score" ? "score" : options.defaultCommentSort;
            return loadRootComments(commentsRef, request.page, context, orderBy, false, options);
          }
          const commentId = parseCommentKey(request.key.id);
          if (commentId) {
            const orderBy = request.filterId === "score" ? "score" : "ts";
            return loadChildComments(commentId, orderBy, request.page, context);
          }
          if (/^(?:question:)?\d+$/.test(request.key.id)) {
            const order = request.filterId === "updated" ? "updated" : request.filterId === "default" ? "default" : options.defaultAnswerSort;
            return loadQuestionAnswers(request.key.id, request.page, context, false, order);
          }
          return { items: [], endReached: true };
        },
        async context(request, context) {
          const options = await readOptions();
          const ref = contentCommentsRef(request.key.id) ?? resolvedContentRef(request.key.id);
          if (ref) return loadRootComments(ref, request.page, context, options.defaultCommentSort, false, options);
          const commentId = parseCommentKey(request.key.id);
          if (commentId) {
            const info = CHILD_COMMENT_INFO.get(commentId);
            if (info?.isChild || info?.childCount === 0) return { items: [], endReached: true };
            return loadChildComments(commentId, "ts", request.page, context);
          }
          return loadQuestionAnswers(request.key.id, request.page, context, true, options.defaultAnswerSort);
        }
      },
      article: {
        async detail(request, context) {
          const ref = parseArticleKey(request.key.id);
          if (!ref) fail("NotFound", "error.contentInvalidId", "\u65E0\u6CD5\u8BC6\u522B\u8FD9\u6761\u77E5\u4E4E\u5185\u5BB9");
          if (ref.kind === "question") return loadQuestionArticle(ref.id, request.key, context);
          const root = await loadContent(ref, context);
          if (ref.kind === "pin") return mapPinDetail(root, request.key, ref.id, context);
          return mapArticleDetail(ref, root, request.key, context);
        },
        async comments(request, context) {
          const options = await readOptions();
          const ref = parseArticleKey(request.key.id);
          if (!ref) fail("NotFound", "error.contentInvalidId", "\u65E0\u6CD5\u8BC6\u522B\u8FD9\u6761\u77E5\u4E4E\u5185\u5BB9");
          if (ref.kind === "question") {
            const result = await loadQuestionAnswers(ref.id, request.page, context, false, options.defaultAnswerSort);
            if (request.page.direction === "refresh" && request.page.limit > 1 && result.items?.length) {
              const chinese = context.locale.toLowerCase().startsWith("zh");
              result.items.unshift({
                type: "message",
                message: {
                  key: { id: "answers-entry:" + ref.id, host: accountHost(context) },
                  createdAt: nowIso(),
                  icon: "List",
                  text: chinese ? "\u6309\u9ED8\u8BA4 / \u6700\u65B0\u6392\u5E8F\u67E5\u770B\u5168\u90E8\u56DE\u7B54 \u203A" : "Sort & view all answers \u203A",
                  target: { type: "post", key: { id: "question:" + ref.id, host: accountHost(context) } }
                }
              });
            }
            return result;
          }
          if (request.page.direction === "newer") {
            fail("Unsupported", "error.commentsNewerUnsupported", "\u77E5\u4E4E\u8BC4\u8BBA\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
          }
          return loadRootComments(ref, request.page, context, options.defaultCommentSort, true, options);
        }
      },
      profile: {
        async byId(request, context) {
          const member = await fetchMember(request.key.id, context);
          return mapMemberProfile(member, request.key.id, context);
        },
        async byHandle(request, context) {
          const handle = request.handle.trim();
          if (!handle) fail("NotFound", "error.handleEmpty", "\u77E5\u4E4E\u7528\u6237\u540D\u4E0D\u80FD\u4E3A\u7A7A");
          const member = await fetchMember(handle, context);
          const id = memberIdOf(member) || handle;
          return mapMemberProfile(member, id, context);
        },
        async timeline(request, context) {
          const tabId = request.tabId || "answers";
          if (tabId !== "answers" && tabId !== "articles" && tabId !== "pins") {
            fail("Unsupported", "error.profileTabUnknown", "\u672A\u77E5\u7684\u77E5\u4E4E\u4E2A\u4EBA\u9875\u6807\u7B7E\uFF1A{tab}", { tab: tabId });
          }
          if (request.page.direction === "newer") {
            fail("Unsupported", "error.profileNewerUnsupported", "\u77E5\u4E4E\u4E2A\u4EBA\u9875\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
          }
          const offset = parseOffset(request.page);
          const limit = clampLimit(request.page.limit);
          const memberId = await memberSubresourceId(request.profile.id, context);
          const path = "/api/v4/members/" + encodeURIComponent(memberId) + "/" + tabId + "?offset=" + String(offset) + "&limit=" + String(limit);
          const root = await apiGet(path, context);
          const items = [];
          for (const value of asArray(root.data)) {
            const obj = asObject(value);
            if (!obj) continue;
            const post = tabId === "answers" ? mapAnswerPreview(obj, void 0, context) : tabId === "articles" ? mapArticlePreview(obj, void 0, context) : mapPinPreview(obj, context);
            if (post) items.push({ type: "post", post });
          }
          return pageFromOffset(root, offset, limit, items);
        },
        async following(request, context) {
          return loadPeople(request.key.id, "followees", request.page, context);
        },
        async followers(request, context) {
          return loadPeople(request.key.id, "followers", request.page, context);
        }
      }
    }
  });
  function contentEndpoint(ref) {
    return "/api/v4/" + ref.kind + "s/" + ref.id;
  }
  async function loadContent(ref, context) {
    const include = ref.kind === "pin" ? "topics" : (ref.kind === "answer" ? ANSWER_DETAIL_INCLUDE : ARTICLE_DETAIL_INCLUDE) + ",reaction,relationship.voting";
    const root = await apiGet(contentEndpoint(ref) + "?include=" + include, context, true);
    if (!root || root.is_deleted === true) fail("NotFound", "error.contentNotFound", "\u8FD9\u6761\u77E5\u4E4E\u5185\u5BB9\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664");
    return root;
  }
  async function loadContentPostDetail(ref, context) {
    const root = { ...await loadContent(ref, context), id: ref.id };
    const post = ref.kind === "pin" ? mapPinPreview(root, context) : ref.kind === "answer" ? mapAnswerPreview(root, void 0, context) : mapArticlePreview(root, void 0, context);
    if (!post) fail("InvalidResponse", "error.contentIncomplete", "\u77E5\u4E4E\u5185\u5BB9\u8D44\u6599\u4E0D\u5B8C\u6574");
    const article = ref.kind === "pin" ? mapPinDetail(root, post.key, ref.id, context) : mapArticleDetail(ref, root, post.key, context, false);
    const title = ref.kind === "pin" ? pinTitle(root) : article.title;
    const questionId = ref.kind === "answer" ? answerQuestionId(root) : void 0;
    const bodyHtml = article.content.value;
    const content = (title ? "<h2><b>" + escapeHtml(title) + "</b></h2>" : "") + bodyHtml;
    if (questionId && title) {
      const chinese = context.locale.toLowerCase().startsWith("zh");
      const question = asObject(root.question);
      const answerCount = numberOrUndefined(question?.answer_count);
      const questionCreatedAt = isoFromTimestamp(question?.created ?? question?.created_time) ?? post.createdAt;
      const questionKey = { id: "question:" + questionId, host: accountHost(context) };
      const questionTarget = { type: "post", key: questionKey };
      const jumpLabel = chinese ? answerCount !== void 0 ? "\u77E5\u4E4E\u95EE\u9898 \xB7 \u67E5\u770B\u5168\u90E8 " + answerCount + " \u4E2A\u56DE\u7B54 \u203A" : "\u77E5\u4E4E\u95EE\u9898 \xB7 \u67E5\u770B\u5168\u90E8\u56DE\u7B54 \u203A" : answerCount !== void 0 ? "Zhihu Question \xB7 View all " + answerCount + " answers \u203A" : "Zhihu Question \xB7 View all answers \u203A";
      return {
        post: {
          ...post,
          content: { format: "html", value: content },
          sourceLanguages: zhihuSourceLanguages(title, stripTags(bodyHtml)),
          media: imageMedia(article.coverUrl ?? "", post.key.id + "-cover"),
          mediaClickPolicy: "openMedia"
        },
        presentation: {
          message: {
            key: { id: "question-jump:" + questionId, host: accountHost(context) },
            createdAt: questionCreatedAt,
            icon: "List",
            text: jumpLabel,
            target: questionTarget
          }
        }
      };
    }
    return {
      post: {
        ...post,
        content: { format: "html", value: content },
        sourceLanguages: zhihuSourceLanguages(title, stripTags(bodyHtml)),
        media: imageMedia(article.coverUrl ?? "", post.key.id + "-cover"),
        mediaClickPolicy: "openMedia"
      }
    };
  }
  async function loadContentPost(ref, context, full = true) {
    if (full) return (await loadContentPostDetail(ref, context)).post;
    const root = { ...await loadContent(ref, context), id: ref.id };
    const post = ref.kind === "pin" ? mapPinPreview(root, context) : ref.kind === "answer" ? mapAnswerPreview(root, void 0, context) : mapArticlePreview(root, void 0, context);
    if (!post) fail("InvalidResponse", "error.contentIncomplete", "\u77E5\u4E4E\u5185\u5BB9\u8D44\u6599\u4E0D\u5B8C\u6574");
    return post;
  }
  function readOnlyPostActions(voteCount, replyCount) {
    const actions = [];
    if (replyCount !== void 0) actions.push({ action: "Reply", enabled: false, count: replyCount });
    if (voteCount !== void 0) actions.push({ action: "Favourite", enabled: false, count: voteCount });
    return actions.length ? actions : void 0;
  }
  function resolvedContentRef(id) {
    if (!/^\d+$/.test(id)) return void 0;
    const cached = RESOLVED_BARE_IDS.get(id);
    return cached && cached.kind !== "question" ? cached : void 0;
  }
  async function loadBareDeepLinkDetail(id, context) {
    const cached = RESOLVED_BARE_IDS.get(id);
    if (cached) {
      if (cached.kind === "question") {
        const post = await loadQuestionPost(id, context);
        return { post: { ...post, key: { ...post.key, id } } };
      }
      const detail = await loadContentPostDetail(cached, context);
      return { ...detail, post: { ...detail.post, key: { ...detail.post.key, id } } };
    }
    const question = await apiRequest(
      "GET",
      "/api/v4/questions/" + id + "?include=" + QUESTION_DETAIL_INCLUDE,
      context,
      true
    );
    if (question) {
      rememberResolvedBareId(id, { kind: "question", id });
      const post = mapQuestionPreview({ ...question, id }, context, void 0, void 0, true);
      if (!post) fail("InvalidResponse", "error.questionIncomplete", "\u77E5\u4E4E\u95EE\u9898\u8D44\u6599\u4E0D\u5B8C\u6574");
      return { post: { ...post, key: { ...post.key, id } } };
    }
    for (const kind of ["answer", "pin"]) {
      const include = kind === "pin" ? "topics" : ANSWER_DETAIL_INCLUDE;
      const root = await apiRequest("GET", contentEndpoint({ kind, id }) + "?include=" + include, context, true);
      if (root && root.is_deleted !== true) {
        rememberResolvedBareId(id, { kind, id });
        const detail = await loadContentPostDetail({ kind, id }, context);
        return { ...detail, post: { ...detail.post, key: { ...detail.post.key, id } } };
      }
    }
    fail("NotFound", "error.contentNotFound", "\u8FD9\u6761\u77E5\u4E4E\u5185\u5BB9\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664");
  }
  async function loadNotificationBadge(context) {
    const root = await apiGet("/api/v4/me?include=" + NOTIFICATION_BADGE_INCLUDE, context);
    const total = (numberOrUndefined(root.default_notifications_count) ?? 0) + (numberOrUndefined(root.follow_notifications_count) ?? 0) + (numberOrUndefined(root.vote_thank_notifications_count) ?? 0);
    return { value: total };
  }
  async function completeSessionChallenge(request, context) {
    const path = "/api/v4/me";
    const probeUrl = context.origin + path;
    const stored = await readCredentialSnapshot();
    const baseObj = asObject(stored.value) ?? {};
    const existingCookies = parseStoredCookies(baseObj.cookies);
    const incomingCookies = request.cookies.cookies.filter((cookie) => (cookie.sourceUrl === probeUrl || cookie.sourceUrl.startsWith(context.origin + "/")) && cookie.value).map(({ name, value }) => ({ name, value }));
    const mergedCookies = mergeCookieUpdates(existingCookies, incomingCookies);
    const userAgent = sanitizeUserAgent(request.userAgent) ?? sanitizeUserAgent(text(baseObj.userAgent));
    const dc0 = cookieValue(mergedCookies, "d_c0") || text(baseObj.dc0);
    const xsrf = cookieValue(mergedCookies, "_xsrf") || cookieValue(mergedCookies, "xsrf") || text(baseObj.xsrf);
    if (!hasCookie(mergedCookies, "z_c0") || !dc0) {
      return { type: "pending" };
    }
    const auth = {
      cookies: mergedCookies,
      dc0,
      xsrf,
      ...userAgent ? { userAgent } : {}
    };
    const response = await hostRequest({
      url: probeUrl,
      cookies: mergedCookies,
      headers: await signedHeaders(path, auth)
    });
    if (response.status === 401) {
      fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
    }
    if (response.status === 403) {
      const error = asObject(parseJsonObject(response.body)?.error);
      const errorCode = text(error?.code).trim();
      const message = text(error?.message).trim();
      if (errorCode === "101" || /未经过验证|登录/.test(message)) {
        fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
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
        fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
      }
      return { type: "pending" };
    }
    if (root.user_type === "guest" || !text(root.id).trim()) {
      fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
    }
    const finalCookies = mergeCookieUpdates(mergedCookies, parseSetCookieHeaders(response.headers));
    const nextCredential = {
      ...baseObj,
      cookies: finalCookies,
      dc0: cookieValue(finalCookies, "d_c0") || dc0,
      xsrf: cookieValue(finalCookies, "_xsrf") || xsrf,
      ...userAgent ? { userAgent } : {}
    };
    await replaceCredentialOptimistic(nextCredential, stored.revision);
    return { type: "completed" };
  }
  async function readOptions() {
    if (typeof flare?.storage?.open !== "function") return DEFAULT_OPTIONS;
    try {
      const snapshot = await flare.storage.open("options").read();
      const values = asObject(snapshot?.values) ?? {};
      const rawKeywords = text(values.blockedKeywords);
      const blockedKeywords = rawKeywords.split(/[\r\n,，]+/).map((item) => item.trim().toLowerCase()).filter(Boolean).slice(0, 64);
      return {
        hidePaidContent: typeof values.hidePaidContent === "boolean" ? values.hidePaidContent : DEFAULT_OPTIONS.hidePaidContent,
        hideVideoItems: typeof values.hideVideoItems === "boolean" ? values.hideVideoItems : DEFAULT_OPTIONS.hideVideoItems,
        showCommentPreviews: typeof values.showCommentPreviews === "boolean" ? values.showCommentPreviews : DEFAULT_OPTIONS.showCommentPreviews,
        defaultAnswerSort: values.defaultAnswerSort === "updated" ? "updated" : "default",
        defaultCommentSort: values.defaultCommentSort === "ts" ? "ts" : "score",
        blockedKeywords
      };
    } catch {
      return DEFAULT_OPTIONS;
    }
  }
  function isPaidTarget(entry, target) {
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
  function isKeywordBlocked(post, keywords) {
    if (!keywords.length) return false;
    const haystack = stripTags(post.content.value).toLowerCase();
    return keywords.some((keyword) => haystack.includes(keyword));
  }
  function answerQuestionId(answer) {
    const question = asObject(answer.question);
    return numericId(question?.id_str) ?? numericId(question?.id) ?? numericId(answer.question_id);
  }
  function questionIdFromKey(key) {
    const id = /^(?:question:)?(\d+)$/.exec(key)?.[1];
    if (!id) fail("NotFound", "error.questionInvalidId", "\u65E0\u6CD5\u8BC6\u522B\u8FD9\u4E2A\u77E5\u4E4E\u95EE\u9898");
    return id;
  }
  function questionTopics(question) {
    const topics = [];
    const seen = /* @__PURE__ */ new Set();
    for (const entry of asArray(question.topics)) {
      const name = decodeEntities(text(asObject(entry)?.name)).replace(/[\r\n\t]+/g, " ").trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        topics.push(name);
      }
    }
    return topics;
  }
  function questionStatsParts(question, context) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const parts = [];
    const answerCount = numberOrUndefined(question.answer_count);
    if (answerCount !== void 0) {
      parts.push(String(answerCount) + (chinese ? " \u4E2A\u56DE\u7B54" : answerCount === 1 ? " answer" : " answers"));
    }
    const followerCount = numberOrUndefined(question.follower_count);
    if (followerCount !== void 0) {
      parts.push(String(followerCount) + (chinese ? " \u4EBA\u5173\u6CE8" : followerCount === 1 ? " follower" : " followers"));
    }
    return parts;
  }
  function questionAskerByline(question, context) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const asker = sanitizeSingleLine(decodeEntities(text(asObject(question.author)?.name)), 120);
    if (!asker) return void 0;
    return chinese ? asker + " \u63D0\u95EE" : "Asked by " + asker;
  }
  async function fetchQuestion(id, context) {
    const question = await apiGet(
      "/api/v4/questions/" + id + "?include=" + QUESTION_DETAIL_INCLUDE,
      context,
      true
    );
    if (!question) fail("NotFound", "error.questionNotFound", "\u8FD9\u4E2A\u77E5\u4E4E\u95EE\u9898\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664");
    return question;
  }
  async function loadQuestionArticle(id, key, context) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const question = await fetchQuestion(id, context);
    const title = decodeEntities(text(question.title) || text(question.name)).trim() || (chinese ? "\u77E5\u4E4E\u95EE\u9898" : "Zhihu Question");
    const detailRaw = text(question.detail) || text(question.excerpt);
    const detailHtml = detailRaw.trim() ? cleanHtml(detailRaw, true).trim() : "";
    const topics = questionTopics(question);
    const topicsHtml = topics.length ? "<p><small>" + escapeHtml((chinese ? "\u8BDD\u9898\uFF1A" : "Topics: ") + topics.join(" \xB7 ")) + "</small></p>" : "";
    const bodyHtml = [topicsHtml, detailHtml && detailHtml !== " " ? detailHtml : ""].filter(Boolean).join("\n");
    const stats = questionStatsParts(question, context);
    const siteName = sanitizeSingleLine([chinese ? "\u77E5\u4E4E\u95EE\u9898" : "Zhihu Question", ...stats].join(" \xB7 "));
    const byline = questionAskerByline(question, context);
    const createdAt = isoFromTimestamp(question.created ?? question.created_time ?? question.updated_time);
    return {
      key,
      title,
      attribution: {
        siteName,
        ...byline ? { byline } : {}
      },
      ...createdAt ? { createdAt } : {},
      content: { format: "html", value: bodyHtml || " " },
      url: ZHIHU_ORIGIN + "/question/" + encodeURIComponent(id),
      ...bodyHtml ? { blocks: [{ type: "text", content: { format: "html", value: bodyHtml } }] } : {}
    };
  }
  async function loadQuestionPost(keyId, context) {
    const id = questionIdFromKey(keyId);
    const question = await fetchQuestion(id, context);
    const post = mapQuestionPreview({ ...question, id }, context, void 0, void 0, true);
    if (!post) fail("InvalidResponse", "error.questionIncomplete", "\u77E5\u4E4E\u95EE\u9898\u8D44\u6599\u4E0D\u5B8C\u6574");
    return { ...post, key: { ...post.key, id: keyId } };
  }
  async function loadQuestionAnswers(keyId, page, context, includeRootQuestion, order = "default") {
    if (page.direction === "newer") fail("Unsupported", "error.questionNewerUnsupported", "\u77E5\u4E4E\u95EE\u9898\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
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
      refresh ? loadQuestionPost(keyId, context) : void 0,
      apiGet(path, context)
    ]);
    const items = root ? [{ type: "post", post: root }] : [];
    for (const value of asArray(response.data)) {
      const entry = asObject(value);
      const answer = asObject(entry?.target);
      if (!answer || answer.type !== "answer") continue;
      const question = asObject(answer.question);
      const post = mapAnswerPreview({ ...answer, question: { ...question, id } }, void 0, context, void 0, false);
      if (post) items.push({ type: "post", post });
    }
    return pageFromNextUrl(response, endpoint, path, items);
  }
  async function loadRootComments(ref, page, context, orderBy = "score", includeSortBanner = false, options) {
    if (page.direction === "newer") {
      fail("Unsupported", "error.commentsNewerUnsupported", "\u77E5\u4E4E\u8BC4\u8BBA\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
    }
    const resolvedOptions = options ?? await readOptions();
    const endpoint = "/api/v4/comment_v5/" + ref.kind + "s/" + ref.id + "/root_comment";
    const path = pagedPath(endpoint, "?order_by=" + orderBy + "&limit=" + clampLimit(page.limit), page);
    const root = await apiGet(path, context);
    const comments = asArray(root.data).map(asObject).filter((comment) => comment !== void 0);
    const missingPreviews = resolvedOptions.showCommentPreviews ? comments.filter(
      (comment) => !asArray(comment.child_comments).length && (numberOrUndefined(comment.child_comment_count) ?? 0) > 0 && text(comment.id).trim()
    ).slice(0, 4) : [];
    const previews = new Map(await Promise.all(missingPreviews.map(async (comment) => {
      const id = text(comment.id).trim();
      const response = await apiGet(childCommentEndpoint(id) + "?order_by=ts&limit=2", context, true).catch(() => void 0);
      return [id, asArray(response?.data)];
    })));
    const items = comments.flatMap((comment) => {
      const post = mapComment(comment, ref, context);
      if (!post) return [];
      const children = resolvedOptions.showCommentPreviews ? previews.get(text(comment.id).trim()) ?? asArray(comment.child_comments) : [];
      return [resolvedOptions.showCommentPreviews ? commentItem(post, children, ref, context) : { type: "post", post }];
    });
    if (includeSortBanner && page.direction === "refresh" && page.limit > 1 && items.length > 0) {
      const chinese = context.locale.toLowerCase().startsWith("zh");
      items.unshift({
        type: "message",
        message: {
          key: { id: "comments-entry:" + ref.kind + ":" + ref.id, host: accountHost(context) },
          createdAt: nowIso(),
          icon: "Messages",
          text: chinese ? "\u6309\u9ED8\u8BA4 / \u6700\u65B0\u6392\u5E8F\u67E5\u770B\u5168\u90E8\u8BC4\u8BBA \u203A" : "Sort & view all comments \u203A",
          target: { type: "post", key: { id: "comments:" + ref.kind + ":" + ref.id, host: accountHost(context) } }
        }
      });
    }
    return pageFromNextUrl(root, endpoint, path, items);
  }
  function childCommentEndpoint(commentId) {
    return "/api/v4/comment_v5/comment/" + encodeURIComponent(commentId) + "/child_comment";
  }
  async function loadChildComments(commentId, orderBy, page, context) {
    if (page.direction === "newer") {
      fail("Unsupported", "error.commentsNewerUnsupported", "\u77E5\u4E4E\u8BC4\u8BBA\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
    }
    const endpoint = childCommentEndpoint(commentId);
    const path = pagedPath(endpoint, "?order_by=" + orderBy + "&limit=" + clampLimit(page.limit), page);
    const root = await apiGet(path, context);
    const parentRef = COMMENT_CONTEXT.get(commentId) ?? inferCommentArticleRef(asObject(root.root));
    const items = [];
    for (const value of asArray(root.data)) {
      const item = mapComment(value, parentRef, context, false, true);
      if (item) items.push({ type: "post", post: item });
    }
    return pageFromNextUrl(root, endpoint, path, items);
  }
  async function loadCommentPost(commentId, key, context) {
    const endpoint = childCommentEndpoint(commentId);
    const response = await apiGet(endpoint + "?order_by=ts&limit=1", context, true);
    const rootComment = asObject(response?.root);
    if (!rootComment) {
      fail("NotFound", "error.commentNotFound", "\u8FD9\u6761\u77E5\u4E4E\u8BC4\u8BBA\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664");
    }
    const ref = COMMENT_CONTEXT.get(commentId) ?? inferCommentArticleRef(rootComment);
    const replyCommentId = text(rootComment.reply_comment_id).trim();
    const isChild = Boolean(replyCommentId && replyCommentId !== "0");
    const post = mapComment(rootComment, ref, context, key.id.startsWith("comment:"), isChild);
    if (!post) fail("NotFound", "error.commentNotFound", "\u8FD9\u6761\u77E5\u4E4E\u8BC4\u8BBA\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664");
    return { ...post, key };
  }
  function inferCommentArticleRef(comment) {
    const resourceType = text(comment?.resource_type).trim();
    const kind = resourceType === "article" || resourceType === "pin" ? resourceType : "answer";
    return { kind, id: "0" };
  }
  async function loadCollectionTabs(page, context) {
    if (page.direction === "newer") fail("Unsupported", "error.collectionNewerUnsupported", "\u77E5\u4E4E\u6536\u85CF\u5939\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
    await readAuth();
    if (!context.accountId) fail("AuthenticationRequired", "error.loginRequired", "\u8BF7\u5148\u767B\u5F55\u77E5\u4E4E");
    const member = await memberSubresourceId(context.accountId, context);
    const endpoint = "/api/v4/people/" + encodeURIComponent(member) + "/collections";
    const path = pagedPath(endpoint, "?limit=" + clampLimit(page.limit) + "&offset=0", page);
    const root = await apiGet(path, context);
    const items = [];
    for (const value of asArray(root.data)) {
      const collection = asObject(value);
      const id = numericId(collection?.id);
      const title = decodeEntities(text(collection?.title)).trim();
      if (!id || !title) continue;
      items.push({ id: "collection-" + id, title: { value: title }, icon: "Bookmark" });
    }
    const sections = items.length ? [{
      id: "collections",
      title: { key: "timeline.collections.title", fallback: "Collections" },
      timelines: { items, endReached: true }
    }] : [];
    return pageFromNextUrl(root, endpoint, path, sections);
  }
  async function loadCollection(id, page, context) {
    if (page.direction === "newer") fail("Unsupported", "error.collectionNewerUnsupported", "\u77E5\u4E4E\u6536\u85CF\u5939\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
    const options = await readOptions();
    const endpoint = "/api/v4/collections/" + id + "/items";
    const path = pagedPath(endpoint, "?limit=" + clampLimit(page.limit) + "&offset=0", page);
    const root = await apiGet(path, context);
    const items = [];
    for (const value of asArray(root.data)) {
      const target = asObject(asObject(value)?.content);
      if (options.hidePaidContent && isPaidTarget(asObject(value), target)) continue;
      const post = mapFeedTarget(target, context, void 0, options);
      if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
    }
    return pageFromNextUrl(root, endpoint, path, items);
  }
  async function loadNotifications(page, context) {
    if (page.direction === "newer") fail("Unsupported", "error.notificationNewerUnsupported", "\u77E5\u4E4E\u901A\u77E5\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const endpoint = "/api/v4/notifications/v2/recent";
    const path = pagedPath(endpoint, "?limit=" + clampLimit(page.limit) + "&entry_name=all&offset=0", page);
    const root = await apiGet(path, context);
    const items = [];
    for (const value of asArray(root.data)) {
      const event = asObject(value);
      const id = text(event?.id).trim();
      const createdAt = isoFromTimestamp(event?.create_time);
      const content = asObject(event?.content);
      if (!id || !createdAt || !content) continue;
      const actors = Array.isArray(content.actors) ? content.actors : [content.actors];
      const actor = mapAuthor(actors[0], context);
      const names = actors.map((entry) => text(asObject(entry)?.name).trim()).filter(Boolean);
      const summary = actor ? names.length > 1 ? chinese ? "\u7B49 " + names.length + " \u4EBA" : "and " + (names.length - 1) + " others" : "" : names.join(chinese ? "\u3001" : ", ");
      const target = asObject(content.target);
      const comment = asObject(event?.target);
      const body = [
        [summary, stripTags(text(content.verb)).trim()].filter(Boolean).join(" "),
        stripTags(text(comment?.type === "comment" ? comment.content : "")).trim(),
        stripTags(text(target?.text) || text(content.text)).trim()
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
          target: zhihuNavigationTarget(text(target?.link), context)
        }
      });
    }
    return pageFromNextUrl(root, endpoint, path, items);
  }
  function zhihuNavigationTarget(raw, context) {
    const url = normalizeLinkUrl(raw);
    if (!url) return void 0;
    const host = accountHost(context);
    const answer = /^https:\/\/www\.zhihu\.com\/(?:question\/\d+\/)?answer\/(\d+)(?:[/?#]|$)/.exec(url)?.[1];
    if (answer) return { type: "post", key: { id: "answer:" + answer, host } };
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
  async function loadSearch(request, type, context, map) {
    const query = request.query.trim();
    if (!query) return { items: [], endReached: true };
    const endpoint = "/api/v4/search_v3";
    const path = pagedPath(
      endpoint,
      "?gk_version=gz-gaokao&t=" + type + "&q=" + encodeURIComponent(query) + "&correction=1&offset=0&limit=" + clampLimit(request.page.limit) + "&search_source=Normal&show_all_topics=0",
      request.page
    );
    const root = await apiGet(path, context);
    const items = [];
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
  function pagedPath(endpoint, query, page) {
    if (page.direction === "refresh" || page.cursor === "0") return endpoint + query;
    const path = nextPathForEndpoint(endpoint, page.cursor);
    if (!path) fail("Validation", "error.cursorInvalid", "\u5206\u9875\u6E38\u6807\u65E0\u6548");
    return path;
  }
  function nextPathForEndpoint(endpoint, value) {
    const path = text(value).trim().replace(/^(?:https?:)?\/\/www\.zhihu\.com(?=\/)/i, "");
    return path.startsWith(endpoint + "?") && !/[\s#\\]/.test(path) ? path : void 0;
  }
  function pageFromNextUrl(root, endpoint, currentPath, items) {
    const paging = asObject(root.paging);
    const next = nextPathForEndpoint(endpoint, paging?.next);
    const hasData = asArray(root.data).length > 0;
    const olderCursor = hasData && paging?.is_end !== true && next !== currentPath ? next : void 0;
    return { items, olderCursor, endReached: olderCursor === void 0 };
  }
  async function loadRecommend(page, context) {
    const options = await readOptions();
    const limit = clampLimit(page.limit);
    const path = page.direction === "older" ? recommendPagePath(page.cursor ?? "", limit) : RECOMMEND_PATH + "?limit=" + String(limit);
    if (!path) {
      fail("Validation", "error.recommendCursorInvalid", "\u63A8\u8350\u6D41\u5206\u9875\u6E38\u6807\u65E0\u6548");
    }
    const root = await apiGet(path, context);
    const items = mapFeedItems(asArray(root.data), context, options).slice(0, 200);
    const paging = asObject(root.paging);
    const next = text(paging?.next).trim();
    const nextPath = recommendPagePath(next, limit);
    const olderCursor = paging?.is_end !== true && nextPath && nextPath !== path ? next : void 0;
    return {
      items,
      olderCursor,
      endReached: olderCursor === void 0
    };
  }
  function recommendPagePath(cursor, limit) {
    const path = cursor.replace(/^(?:https?:)?\/\/www\.zhihu\.com(?=\/)/i, "");
    if (path.startsWith(RECOMMEND_PATH + "?") && !/[\s#\\]/.test(path)) return path;
    if (!/^[\w.~%+/=-]+$/.test(cursor) || cursor.startsWith("/")) return void 0;
    return RECOMMEND_PATH + "?limit=" + String(limit) + "&cursor=" + encodeURIComponent(cursor);
  }
  async function loadHot(page, context) {
    const options = await readOptions();
    let index = parseOffset(page);
    const root = await apiGet(
      "/api/v3/feed/topstory/hot-lists/total?limit=50",
      context
    );
    const limit = clampLimit(page.limit);
    const items = [];
    const data = asArray(root.data);
    for (; index < data.length && items.length < limit; index += 1) {
      const item = mapHotItem(data[index], index + 1, context);
      if (item && !isKeywordBlocked(item, options.blockedKeywords)) items.push({ type: "post", post: item });
    }
    return {
      items,
      olderCursor: index < data.length ? String(index) : void 0,
      endReached: index >= data.length
    };
  }
  async function loadFollowing(page, context) {
    const options = await readOptions();
    const limit = clampLimit(page.limit);
    const offset = page.direction === "older" ? parseCursorOffset(page.cursor) : 0;
    let path = "/api/v3/moments?limit=" + String(limit);
    if (offset > 0) path += "&offset=" + String(offset);
    const root = await apiGet(path, context);
    const items = mapMomentItems(asArray(root.data), context, options).slice(0, 200);
    const paging = asObject(root.paging);
    const next = nextOffsetFromUrl(paging?.next);
    const endReached = boolOr(paging?.is_end, next === void 0);
    return {
      items,
      olderCursor: endReached || next === void 0 ? void 0 : String(next),
      endReached
    };
  }
  async function loadPeople(profileId, kind, page, context) {
    if (page.direction === "newer") {
      fail("Unsupported", "error.followListNewerUnsupported", "\u77E5\u4E4E\u5173\u6CE8\u5217\u8868\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
    }
    const offset = parseOffset(page);
    const limit = clampLimit(page.limit);
    const memberId = await memberSubresourceId(profileId, context);
    const path = "/api/v4/members/" + encodeURIComponent(memberId) + "/" + kind + "?offset=" + String(offset) + "&limit=" + String(limit);
    const root = await apiGet(path, context);
    const items = [];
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
  function pageFromOffset(root, offset, limit, items) {
    const paging = asObject(root.paging);
    const endReached = boolOr(paging?.is_end, items.length < limit);
    const next = nextOffsetFromUrl(paging?.next) ?? (endReached ? void 0 : offset + Math.max(items.length, limit));
    return {
      items,
      olderCursor: endReached || next === void 0 ? void 0 : String(next),
      endReached
    };
  }
  function mapFeedItems(data, context, options = DEFAULT_OPTIONS) {
    const items = [];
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
  function mapFeedTarget(target, context, thumbnail, options = DEFAULT_OPTIONS) {
    if (!target) return void 0;
    const type = text(target.type);
    if (type === "answer") {
      return mapAnswerPreview(target, thumbnail, context);
    }
    if (type === "article") {
      return mapArticlePreview(target, thumbnail, context);
    }
    if (type === "pin") return mapPinPreview(target, context);
    if (type === "zvideo" || type === "video") {
      if (options.hideVideoItems) return void 0;
      return mapVideoPreview(target, context);
    }
    if (type === "question") return mapQuestionPreview(target, context);
    return void 0;
  }
  function mapAnswerPreview(target, thumbnail, context, createdAtOverride, showQuestionTitle = true) {
    const id = text(target.id).trim();
    if (!/^\d+$/.test(id)) return void 0;
    const question = asObject(target.question);
    const questionId = text(question?.id).trim();
    const title = showQuestionTitle ? decodeEntities(text(question?.title)).trim() : "";
    const body = text(target.content);
    const excerpt = previewText(body) || previewText(text(target.excerpt));
    const keyId = "answer:" + id;
    const voteCount = numberOrUndefined(target.voteup_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      key: { id: keyId, host: accountHost(context) },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: createdAtOverride ?? isoFromTimestamp(target.created_time ?? target.updated_time) ?? nowIso(),
      content: {
        format: "html",
        value: titleAndBody(title, excerpt)
      },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: imageMedia(thumbnail || text(target.thumbnail) || text(target.cover_url), keyId + "-cover") ?? previewImage(body, keyId),
      detailType: "post",
      mediaClickPolicy: "openTarget",
      url: questionId ? "https://www.zhihu.com/question/" + encodeURIComponent(questionId) + "/answer/" + encodeURIComponent(id) : "https://www.zhihu.com/answer/" + encodeURIComponent(id),
      favouritesCount: voteCount,
      actions: readOnlyPostActions(voteCount, commentCount),
      repliesCount: commentCount
    };
  }
  function mapArticlePreview(target, thumbnail, context, createdAtOverride) {
    const id = text(target.id).trim();
    if (!/^\d+$/.test(id)) return void 0;
    const title = decodeEntities(text(target.title)).trim();
    const body = text(target.content);
    const excerpt = previewText(body) || previewText(text(target.excerpt));
    const keyId = "article:" + id;
    const voteCount = numberOrUndefined(target.voteup_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      key: { id: keyId, host: accountHost(context) },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: createdAtOverride ?? isoFromTimestamp(
        target.created_time ?? target.created ?? target.updated_time
      ) ?? nowIso(),
      content: {
        format: "html",
        value: titleAndBody(title, excerpt)
      },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: imageMedia(thumbnail, keyId + "-cover") ?? imageMedia(text(target.image_url), keyId + "-cover") ?? previewImage(body, keyId),
      detailType: "post",
      mediaClickPolicy: "openTarget",
      url: "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(id),
      favouritesCount: voteCount,
      actions: readOnlyPostActions(voteCount, commentCount),
      repliesCount: commentCount
    };
  }
  function mapPinPreview(target, context) {
    const urlId = /^https?:\/\/www\.zhihu\.com\/pin\/(\d+)(?:[/?#]|$)/i.exec(text(target.url))?.[1];
    const id = numericId(target.id_str) ?? urlId ?? numericId(target.id);
    if (!id) return void 0;
    const excerpt = pinExcerpt(target);
    const title = pinTitle(target) || (excerpt ? "" : pinLabel(context));
    const keyId = "pin:" + id;
    const voteCount = numberOrUndefined(target.like_count ?? target.reaction_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      key: { id: keyId, host: accountHost(context) },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: isoFromTimestamp(target.created ?? target.created_time) ?? nowIso(),
      content: { format: "html", value: titleAndBody(title, excerpt) },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: pinMedia(target, keyId),
      detailType: "post",
      mediaClickPolicy: "openTarget",
      url: ZHIHU_ORIGIN + "/pin/" + id,
      favouritesCount: voteCount,
      actions: readOnlyPostActions(voteCount, commentCount),
      repliesCount: commentCount
    };
  }
  function mapQuestionPreview(target, context, hotText, rank, full = false) {
    const id = numericId(target.id_str) ?? numericId(target.id);
    const title = decodeEntities(text(target.title) || text(target.name)).trim();
    if (!id || !title) return void 0;
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const detail = text(target.detail) || text(target.excerpt);
    const excerpt = previewText(detail);
    const heading = rank === void 0 ? title : "#" + String(rank) + " " + title;
    const answerCount = numberOrUndefined(target.answer_count);
    const answerUnit = chinese ? " \u4E2A\u56DE\u7B54" : answerCount === 1 ? " answer" : " answers";
    const answers = answerCount === void 0 ? "" : String(answerCount) + answerUnit;
    const metadata = [hotText, answers].filter(Boolean).join(" \xB7 ");
    const body = [metadata, excerpt === title ? "" : excerpt].filter(Boolean).join("\n");
    let content;
    if (full) {
      const stats = questionStatsParts(target, context);
      const askerByline = questionAskerByline(target, context);
      const fullMeta = [...stats, askerByline].filter(Boolean).join(" \xB7 ");
      const topics = questionTopics(target);
      const topicsHtml = topics.length ? "<p><small>" + escapeHtml((chinese ? "\u8BDD\u9898\uFF1A" : "Topics: ") + topics.join(" \xB7 ")) + "</small></p>" : "";
      const detailHtml = detail.trim() ? cleanHtml(detail, true).trim() : "";
      content = [
        "<h2><b>" + escapeHtml(title) + "</b></h2>",
        fullMeta ? "<p><small>" + escapeHtml(fullMeta) + "</small></p>" : "",
        topicsHtml,
        detailHtml && detailHtml !== " " ? detailHtml : ""
      ].filter(Boolean).join("\n");
    } else {
      content = titleAndBody(heading, body);
    }
    return {
      key: { id: "question:" + id, host: accountHost(context) },
      createdAt: isoFromTimestamp(target.created ?? target.created_time ?? target.updated_time) ?? nowIso(),
      content: {
        format: "html",
        value: content
      },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: imageMedia(text(target.thumbnail), "question:" + id + "-cover"),
      detailType: full ? "post" : "article",
      url: "https://www.zhihu.com/question/" + encodeURIComponent(id),
      repliesCount: answerCount,
      actions: readOnlyPostActions(void 0, answerCount),
      ...full ? { sourceChannel: { id: "zhihu-question", name: chinese ? "\u77E5\u4E4E\u95EE\u9898" : "Zhihu Question" } } : {}
    };
  }
  function mapVideoPreview(target, context) {
    const id = text(target.id).trim();
    if (!id) return void 0;
    const title = decodeEntities(text(target.title)).trim();
    const excerpt = stripTags(
      text(target.description) || text(target.excerpt)
    ).trim();
    const url = normalizeLinkUrl(text(target.url)) || "https://www.zhihu.com/zvideo/" + encodeURIComponent(id);
    const voteCount = numberOrUndefined(target.vote_count ?? target.voteup_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      key: { id: "video:" + id, host: accountHost(context) },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: isoFromTimestamp(
        target.created_time ?? target.created ?? target.updated
      ) ?? nowIso(),
      content: { format: "html", value: titleAndBody(title, excerpt) },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: imageMedia(
        text(target.thumbnail) || text(target.cover_url),
        "video:" + id + "-cover"
      ),
      detailType: "link",
      url,
      favouritesCount: voteCount,
      actions: readOnlyPostActions(voteCount, commentCount),
      repliesCount: commentCount
    };
  }
  function mapHotItem(value, rank, context) {
    const item = asObject(value);
    if (!item) return void 0;
    const target = asObject(item.target);
    if (!target) return void 0;
    const detail = text(item.detail_text).trim();
    const children = asArray(item.children);
    const firstChild = asObject(children[0]);
    const thumbnail = text(firstChild?.thumbnail) || text(target.thumbnail);
    const post = mapQuestionPreview(
      target,
      context,
      detail,
      rank
    );
    if (!post) return void 0;
    post.media = imageMedia(thumbnail, post.key.id + "-cover");
    return post;
  }
  function mapMomentItems(data, context, options = DEFAULT_OPTIONS) {
    const items = [];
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
  function mapMoment(entry, context, options = DEFAULT_OPTIONS) {
    const target = asObject(entry.target);
    if (!target) return void 0;
    const targetType = text(target.type);
    const targetId = text(target.id).trim();
    if (!targetId) return void 0;
    const createdAt = isoFromTimestamp(entry.created_time) ?? nowIso();
    const thumbnail = text(target.thumbnail) || text(target.cover_url);
    let post;
    if (targetType === "answer") {
      post = mapAnswerPreview(target, thumbnail, context, createdAt);
    } else if (targetType === "article") {
      post = mapArticlePreview(target, thumbnail, context, createdAt);
    } else if (targetType === "pin") {
      post = mapPinPreview(target, context);
    } else if (targetType === "question") {
      post = mapQuestionPreview(target, context);
    } else if (targetType === "zvideo" || targetType === "video") {
      if (options.hideVideoItems) return void 0;
      post = mapVideoPreview(target, context);
    }
    if (!post) return void 0;
    post.createdAt = createdAt;
    const activity = momentAction(text(entry.verb), context);
    const actor = asObject(asArray(entry.actors)[0]);
    const actorProfile = mapAuthor(actor, context);
    const sameAuthor = actorProfile && post.author && (actorProfile.key.id === post.author.key.id || actorProfile.handle === post.author.handle);
    if (!activity || activity.byAuthor && sameAuthor) return { type: "post", post };
    const actorName = actorProfile ? "" : text(actor?.name).trim();
    const message = {
      key: {
        id: "moment:" + targetType + ":" + targetId + ":" + createdAt,
        host: accountHost(context)
      },
      createdAt,
      icon: activity.icon,
      actor: actorProfile,
      text: [actorName, activity.text].filter(Boolean).join(" "),
      target: post.detailType === "article" ? { type: "article", key: post.key } : post.detailType === "post" ? { type: "post", key: post.key } : post.url ? { type: "link", url: post.url } : void 0
    };
    return { type: "post", post, presentation: { message } };
  }
  function momentAction(verb, context) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    if (/VOTEUP|VOTE_PIN|LIKE_PIN/.test(verb)) return { text: chinese ? "\u8D5E\u540C\u4E86" : "Liked", icon: "Like" };
    if (/ANSWER_QUESTION|CREATE_ANSWER/.test(verb)) return { text: chinese ? "\u56DE\u7B54\u4E86" : "Answered", icon: "Reply", byAuthor: true };
    if (verb.includes("CREATE_ARTICLE")) return { text: chinese ? "\u53D1\u8868\u4E86\u6587\u7AE0" : "Published an article", icon: "List", byAuthor: true };
    if (verb.includes("CREATE_PIN")) return { text: chinese ? "\u53D1\u5E03\u4E86\u60F3\u6CD5" : "Published a pin", icon: "List", byAuthor: true };
    if (verb.includes("FOLLOW")) return { text: chinese ? "\u5173\u6CE8\u4E86" : "Followed", icon: "Follow" };
    return void 0;
  }
  function mapArticleDetail(ref, root, key, context, includeQuestionLink = true) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const title = ref.kind === "answer" ? decodeEntities(text(asObject(root.question)?.title)).trim() || (chinese ? "\u77E5\u4E4E\u56DE\u7B54" : "Zhihu Answer") : decodeEntities(text(root.title)).trim() || (chinese ? "\u77E5\u4E4E\u6587\u7AE0" : "Zhihu Article");
    const content = cleanHtml(text(root.content) || text(root.excerpt), true);
    const coverUrl = normalizeMediaUrl(text(root.image_url));
    const coverInBody = coverUrl !== void 0 && content.includes('<img src="' + escapeAttribute(coverUrl) + '"');
    const questionId = ref.kind === "answer" ? answerQuestionId(root) : void 0;
    const questionUrl = includeQuestionLink && questionId ? ZHIHU_ORIGIN + "/question/" + encodeURIComponent(questionId) : void 0;
    const seeAllTitle = chinese ? "\u5728 Flare \u67E5\u770B\u5168\u90E8\u56DE\u7B54" : "See all answers in Flare";
    const questionLink = questionUrl ? '<p><a href="' + questionUrl + '">' + seeAllTitle + "</a></p>" : "";
    const url = ref.kind === "answer" ? questionId ? "https://www.zhihu.com/question/" + encodeURIComponent(questionId) + "/answer/" + encodeURIComponent(ref.id) : "https://www.zhihu.com/answer/" + encodeURIComponent(ref.id) : "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(ref.id);
    const createdAt = isoFromTimestamp(
      root.created_time ?? root.updated_time ?? root.created ?? root.updated
    ) ?? nowIso();
    const blocks = questionUrl ? [
      {
        type: "embed",
        url: questionUrl,
        title: seeAllTitle,
        description: title
      },
      ...content.trim() ? [{ type: "text", content: { format: "html", value: content } }] : []
    ] : void 0;
    return {
      key,
      title,
      author: mapAuthor(root.author, context),
      createdAt,
      content: { format: "html", value: questionLink + content },
      url,
      coverUrl: coverInBody ? void 0 : coverUrl,
      ...blocks ? { blocks } : {}
    };
  }
  function mapPinDetail(pin, key, id, context) {
    const html = text(pin.content_html).trim();
    const main = html ? cleanHtml(html, true).trim() : "";
    const parts = main ? [main] : [];
    const images = /* @__PURE__ */ new Set();
    const links = /* @__PURE__ */ new Set();
    for (const value of asArray(pin.content)) {
      const item = asObject(value);
      if (!item) continue;
      if (!main && item.type === "text") {
        const body = cleanHtml(text(item.content), true).trim();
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
      url: ZHIHU_ORIGIN + "/pin/" + id
    };
  }
  function extractCommentImages(rawHtml, id) {
    const media = [];
    const seen = /* @__PURE__ */ new Set();
    for (const [tag] of rawHtml.matchAll(/<a\b[^>]*>/gi)) {
      const cls = attribute(tag, "class");
      if (!/\bcomment_(?:img|gif)\b/i.test(cls)) continue;
      const raw = attribute(tag, "data-original") || attribute(tag, "href");
      const url = normalizeMediaUrl(raw);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      media.push({
        id: "comment:" + id + "-m" + media.length,
        type: /\.gif(?:[?#]|$)/i.test(url) ? "gif" : "image",
        url
      });
      if (media.length === 9) break;
    }
    return media.length ? media : void 0;
  }
  function commentItem(post, children, ref, context) {
    const count = post.repliesCount;
    if (!post.target || !count) return { type: "post", post };
    const previewItems = [];
    for (const entry of children.slice(0, 2)) {
      const childPost = mapComment(entry, ref, context, false, true, post.target, true);
      if (childPost) previewItems.push(childPost);
    }
    const presentation = {
      replyPreview: {
        items: previewItems,
        target: post.target,
        totalCount: Math.max(count, previewItems.length)
      }
    };
    return {
      type: "post",
      post,
      presentation
    };
  }
  function mapComment(value, ref, context, linkToReplies = true, isChild = false, targetOverride, compactPreview = false) {
    const comment = asObject(value);
    if (!comment) return void 0;
    const id = text(comment.id).trim();
    if (!id) return void 0;
    rememberCommentContext(id, ref);
    const childCount = numberOrUndefined(comment.child_comment_count) ?? (asArray(comment.child_comments).length || void 0);
    rememberChildCommentInfo(id, isChild, isChild ? 0 : childCount);
    const authorObject = asObject(asObject(comment.author)?.member) ?? asObject(comment.author);
    const replyAuthor = asObject(comment.reply_to_author);
    const replyTo = text((asObject(replyAuthor?.member) ?? replyAuthor)?.name).trim();
    const rawContent = text(comment.content);
    const media = extractCommentImages(rawContent, id);
    const strippedContent = media ? rawContent.replace(/<a\b[^>]*class=["'][^"']*\bcomment_(?:img|gif)\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, "") : rawContent;
    const body = cleanHtml(strippedContent);
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const prefix = !compactPreview && replyTo ? chinese ? "<p>\u56DE\u590D @" + escapeHtml(replyTo) + "\uFF1A</p>" : "<p>Reply to @" + escapeHtml(replyTo) + ":</p>" : "";
    const mainHtml = (prefix + body).trim() || " ";
    const url = ref.kind === "answer" ? "https://www.zhihu.com/answer/" + encodeURIComponent(ref.id) : ref.kind === "pin" ? ZHIHU_ORIGIN + "/pin/" + ref.id : "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(ref.id);
    const tags = [
      ...asArray(comment.comment_tag),
      ...asArray(comment.author_tag)
    ].map((entry) => text(asObject(entry)?.text).trim()).filter(Boolean);
    const previewReplyLabel = compactPreview && replyTo ? chinese ? "\u56DE\u590D @" + replyTo : "to @" + replyTo : void 0;
    const extraSubtitle = [...new Set([previewReplyLabel, ...tags].filter(Boolean))].join(" \xB7 ");
    const target = targetOverride ?? (linkToReplies && !isChild && childCount ? { type: "post", key: { id: "comment-replies:" + id, host: accountHost(context) } } : void 0);
    const voteCount = numberOrUndefined(comment.vote_count ?? comment.like_count);
    const replyCount = isChild ? void 0 : childCount;
    return {
      key: { id: "comment:" + id, host: accountHost(context) },
      author: mapAuthor(authorObject, context),
      authorSubtitle: compactPreview ? sanitizeSingleLine(extraSubtitle, 60) : authorSubtitleOf(authorObject, extraSubtitle || void 0),
      createdAt: isoFromTimestamp(comment.created_time) ?? nowIso(),
      content: { format: "html", value: mainHtml },
      sourceLanguages: zhihuSourceLanguages(stripTags(body)),
      media,
      detailType: "post",
      target,
      url,
      favouritesCount: voteCount,
      actions: compactPreview ? void 0 : readOnlyPostActions(voteCount, replyCount),
      repliesCount: replyCount
    };
  }
  function sanitizeSingleLine(value, maxLength = 1024) {
    const clean = value.replace(/[\u0000-\u001f\u007f-\u009f]+/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    const chars = Array.from(clean);
    if (chars.length <= maxLength) return clean;
    return chars.slice(0, Math.max(1, maxLength - 1)).join("").trimEnd() + "\u2026";
  }
  function authorSubtitleOf(value, extra) {
    const author = asObject(value);
    const headline = sanitizeSingleLine(stripTags(text(author?.headline)).trim(), 80);
    const note = extra ? sanitizeSingleLine(extra, 40) : "";
    return [note, headline].filter(Boolean).join(" \xB7 ");
  }
  function mapMemberProfile(member, keyId, context) {
    const fallback = text(member.url_token).trim() || keyId;
    const id = keyId || memberIdOf(member) || fallback;
    const handle = text(member.url_token).trim() || id;
    const name = text(member.name).trim() || handle;
    const headline = text(member.headline).trim() || text(member.description).trim();
    return {
      key: { id, host: accountHost(context) },
      handle,
      displayName: name,
      avatarUrl: normalizeMediaUrl(text(member.avatar_url)),
      bannerUrl: normalizeMediaUrl(text(member.cover_url)),
      description: headline ? { format: "plain", value: headline } : void 0,
      url: "https://www.zhihu.com/people/" + encodeURIComponent(handle),
      followersCount: numberOrUndefined(member.follower_count),
      followingCount: numberOrUndefined(member.following_count),
      postsCount: numberOrUndefined(member.answer_count),
      entityToken: handle
    };
  }
  function mapAuthor(value, context) {
    const author = asObject(value);
    if (!author) return void 0;
    const id = text(author.id).trim() || text(author.url_token).trim();
    if (!id) return void 0;
    const handle = text(author.url_token).trim() || id;
    const name = text(author.name).trim() || handle;
    const headline = text(author.headline).trim() || text(author.description).trim();
    return {
      key: { id, host: accountHost(context) },
      handle,
      displayName: name,
      avatarUrl: normalizeMediaUrl(text(author.avatar_url)),
      description: headline ? { format: "plain", value: headline } : void 0,
      url: "https://www.zhihu.com/people/" + encodeURIComponent(handle)
    };
  }
  async function fetchMember(id, context) {
    const member = await apiGet(
      "/api/v4/members/" + encodeURIComponent(id) + "?include=" + MEMBER_INCLUDE,
      context,
      true
    );
    if (!member) fail("NotFound", "error.userNotFound", "\u77E5\u4E4E\u7528\u6237\u4E0D\u5B58\u5728");
    if (!memberIdOf(member)) fail("InvalidResponse", "error.userIncomplete", "\u77E5\u4E4E\u7528\u6237\u8D44\u6599\u4E0D\u5B8C\u6574");
    return member;
  }
  async function memberSubresourceId(id, context) {
    const cached = URL_TOKEN_CACHE.get(id);
    if (cached) return cached;
    const needsResolution = /^\d+$/.test(id) || /^[0-9a-f]{32}$/i.test(id) || /^[0-9a-f-]{36}$/i.test(id);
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
  async function apiGet(path, context, allowNotFound = false) {
    const result = await apiRequest("GET", path, context, allowNotFound);
    if (!result) fail("NotFound", "error.notFound", "\u77E5\u4E4E\u5185\u5BB9\u4E0D\u5B58\u5728");
    return result;
  }
  async function apiRequest(method, path, context, allowNotFound) {
    const auth = await readAuth();
    const response = await hostRequest({
      method,
      url: context.origin + path,
      cookies: auth.cookies,
      headers: await signedHeaders(path, auth)
    });
    await syncResponseCookies(response.headers, context);
    if (response.status === 401) {
      fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
    }
    if (response.status === 404) {
      if (allowNotFound) return void 0;
      fail("NotFound", "error.notFound", "\u77E5\u4E4E\u5185\u5BB9\u4E0D\u5B58\u5728");
    }
    if (response.status === 429) {
      const retryAfterSeconds = parseRetryAfter(response.headers);
      throw flare.error({
        code: "RateLimited",
        message: retryAfterSeconds !== void 0 ? {
          key: "error.rateLimitedRetryAfter",
          fallback: "\u77E5\u4E4E\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u5728 {seconds} \u79D2\u540E\u91CD\u8BD5",
          args: { seconds: retryAfterSeconds }
        } : { key: "error.rateLimited", fallback: "\u77E5\u4E4E\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" },
        ...retryAfterSeconds !== void 0 ? { retryAfterSeconds } : {}
      });
    }
    if (response.status === 403) {
      const error2 = asObject(parseJsonObject(response.body)?.error);
      const errorCode = text(error2?.code).trim();
      const message = text(error2?.message).trim();
      if (errorCode === "101" || /未经过验证|登录/.test(message)) {
        fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
      }
      if (context.scope === "account") {
        const challengeUrl = approvedChallengeUrl(text(error2?.redirect), context.origin);
        throw flare.error({
          code: "ChallengeRequired",
          message: { key: "error.challengeRequired", fallback: "\u77E5\u4E4E\u8981\u6C42\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u540E\u624D\u80FD\u7EE7\u7EED\u9605\u8BFB" },
          challenge: { url: challengeUrl }
        });
      }
      failRemoteMessage("Remote", "", "error.blocked", "\u77E5\u4E4E\u98CE\u63A7\u62E6\u622A\u4E86\u8BF7\u6C42\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u6216\u91CD\u65B0\u767B\u5F55", errorCode || void 0);
    }
    if (response.status < 200 || response.status >= 300) {
      fail("Remote", "error.httpStatus", "\u77E5\u4E4E\u63A5\u53E3\u8FD4\u56DE\u9519\u8BEF\uFF08{status}\uFF09", { status: response.status });
    }
    if (response.status === 204 || !response.body.trim()) {
      fail("InvalidResponse", "error.emptyBody", "\u77E5\u4E4E\u6CA1\u6709\u8FD4\u56DE\u5185\u5BB9");
    }
    const root = parseJsonObject(response.body);
    if (!root) fail("InvalidResponse", "error.invalidJson", "\u77E5\u4E4E\u6CA1\u6709\u8FD4\u56DE JSON");
    const error = asObject(root.error);
    if (error) {
      const errorCode = text(error.code).trim();
      const message = text(error.message).trim();
      if (errorCode === "101" || /未经过验证|登录/.test(message)) {
        fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
      }
      if (context.scope === "account" && (errorCode === "40362" || errorCode === "40352" || /异常|验证/.test(message))) {
        const challengeUrl = approvedChallengeUrl(text(error.redirect), context.origin);
        throw flare.error({
          code: "ChallengeRequired",
          message: { key: "error.challengeRequired", fallback: "\u77E5\u4E4E\u8981\u6C42\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u540E\u624D\u80FD\u7EE7\u7EED\u9605\u8BFB" },
          challenge: { url: challengeUrl }
        });
      }
      failRemoteMessage("Remote", message, "error.remote", "\u77E5\u4E4E\u63A5\u53E3\u8FD4\u56DE\u9519\u8BEF", errorCode || void 0);
    }
    return root;
  }
  function approvedChallengeUrl(raw, origin) {
    const trimmed = raw.trim().split("#")[0];
    if (trimmed && (trimmed === origin || trimmed.startsWith(origin + "/")) && !/[\s\u0000-\u001f\u007f]/.test(trimmed)) {
      return trimmed;
    }
    return origin + "/";
  }
  function sanitizeUserAgent(value) {
    const clean = (value ?? "").trim();
    if (!clean || clean.length > 1024 || /[\u0000-\u001f\u007f]/.test(clean)) return void 0;
    return clean;
  }
  function parseSetCookieHeaders(headers) {
    const updates = [];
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
  function mergeCookieUpdates(existing, updates) {
    if (!updates.length) return existing;
    const map = /* @__PURE__ */ new Map();
    for (const cookie of existing) map.set(cookie.name, cookie.value);
    for (const cookie of updates) map.set(cookie.name, cookie.value);
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }
  async function readCredentialSnapshot() {
    try {
      const snapshot = await flare.credential.read({ withRevision: true });
      if (snapshot && typeof snapshot === "object" && "value" in snapshot && typeof snapshot.revision === "string") {
        return snapshot;
      }
      return { value: snapshot };
    } catch {
      return { value: await flare.credential.read() };
    }
  }
  async function replaceCredentialOptimistic(value, revision) {
    if (revision) {
      const replaced = await flare.credential.replace(value, { expectedRevision: revision });
      if (replaced) return;
      const latest = await readCredentialSnapshot();
      if (latest.revision) {
        await flare.credential.replace(value, { expectedRevision: latest.revision });
        return;
      }
    }
    await flare.credential.replace(value);
  }
  async function syncResponseCookies(headers, context) {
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
      const next = {
        ...stored,
        cookies: merged,
        dc0: cookieValue(merged, "d_c0") || text(stored.dc0),
        xsrf: cookieValue(merged, "_xsrf") || text(stored.xsrf)
      };
      if (snapshot.revision) {
        await flare.credential.replace(next, { expectedRevision: snapshot.revision });
      } else {
        await flare.credential.replace(next);
      }
    } catch {
    }
  }
  async function readAuth() {
    const stored = asObject(await flare.credential.read());
    if (!stored) fail("AuthenticationRequired", "error.loginRequired", "\u8BF7\u5148\u767B\u5F55\u77E5\u4E4E");
    const cookies = parseStoredCookies(stored.cookies);
    if (!hasCookie(cookies, "z_c0")) {
      fail("AuthenticationRequired", "error.loginExpired", "\u77E5\u4E4E\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
    }
    const dc0 = text(stored.dc0) || cookieValue(cookies, "d_c0");
    if (!dc0) {
      fail("AuthenticationRequired", "error.loginMissingDc0", "\u77E5\u4E4E\u767B\u5F55\u7F3A\u5C11 d_c0\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55");
    }
    const xsrf = text(stored.xsrf) || cookieValue(cookies, "_xsrf") || cookieValue(cookies, "xsrf");
    const userAgent = sanitizeUserAgent(text(stored.userAgent));
    const userId = text(stored.userId).trim();
    const urlToken = text(stored.urlToken).trim();
    if (userId && urlToken) {
      URL_TOKEN_CACHE.set(userId, urlToken);
      URL_TOKEN_CACHE.set(urlToken, urlToken);
    }
    return { cookies, dc0, xsrf, ...userAgent ? { userAgent } : {} };
  }
  function parseStoredCookies(value) {
    const list = Array.isArray(value) ? value : [];
    const cookies = [];
    for (const entry of list) {
      const cookie = asObject(entry);
      if (!cookie) continue;
      const name = text(cookie.name);
      const content = text(cookie.value);
      if (name && content) cookies.push({ name, value: content });
    }
    return cookies;
  }
  async function signedHeaders(path, auth) {
    const digest = await flare.crypto.md5(ZSE93 + "+" + path + "+" + auth.dc0);
    const headers = {
      Accept: "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9",
      Referer: ZHIHU_ORIGIN + "/",
      "User-Agent": auth.userAgent || USER_AGENT,
      "x-requested-with": "fetch",
      "x-zse-93": ZSE93,
      "x-zse-96": "2.0_" + encryptZseV4(digest)
    };
    if (auth.xsrf) headers["x-xsrftoken"] = auth.xsrf;
    return headers;
  }
  async function hostRequest(request) {
    try {
      return await flare.http.request(request);
    } catch (error) {
      if (error && typeof error === "object" && "code" in error) {
        const code = error.code;
        if (code === "host.unavailable") {
          fail("Network", "error.network", "\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25");
        }
      }
      throw error;
    }
  }
  function parseRetryAfter(headers) {
    const entry = Object.entries(headers).find(([name]) => name.toLowerCase() === "retry-after");
    const value = entry?.[1]?.[0]?.trim();
    if (!value || !/^\d+$/.test(value)) return void 0;
    const seconds = Number(value);
    return Number.isInteger(seconds) && seconds >= 0 && seconds <= 604800 ? seconds : void 0;
  }
  function parseArticleKey(id) {
    const match = /^(answer|article|pin|question):(\d+)$/.exec(id);
    if (!match) return void 0;
    return { kind: match[1], id: match[2] };
  }
  function parseCommentsKey(id) {
    const match = /^comments:(answer|article|pin):(\d+)$/.exec(id);
    if (!match) return void 0;
    return { kind: match[1], id: match[2] };
  }
  function contentCommentsRef(id) {
    const ref = parseArticleKey(id) ?? parseCommentsKey(id);
    return ref?.kind === "question" ? void 0 : ref;
  }
  function parseCommentKey(id) {
    const match = /^comment(?:-replies)?:([A-Za-z0-9_-]+)$/.exec(id);
    return match?.[1];
  }
  function parseOffset(page) {
    if (page.direction === "refresh") return 0;
    const cursor = page.cursor;
    if (!cursor || !/^\d+$/.test(cursor)) {
      fail("Validation", "error.cursorInvalid", "\u5206\u9875\u6E38\u6807\u65E0\u6548");
    }
    const value = Number(cursor);
    if (!Number.isSafeInteger(value) || value < 0) {
      fail("Validation", "error.cursorInvalid", "\u5206\u9875\u6E38\u6807\u65E0\u6548");
    }
    return value;
  }
  function parseCursorOffset(cursor) {
    if (!cursor) fail("Validation", "error.cursorInvalid", "\u5206\u9875\u6E38\u6807\u65E0\u6548");
    if (!/^\d+$/.test(cursor)) fail("Validation", "error.cursorInvalid", "\u5206\u9875\u6E38\u6807\u65E0\u6548");
    const value = Number(cursor);
    if (!Number.isSafeInteger(value) || value < 0) {
      fail("Validation", "error.cursorInvalid", "\u5206\u9875\u6E38\u6807\u65E0\u6548");
    }
    return value;
  }
  function nextOffsetFromUrl(value) {
    const raw = text(value).trim();
    if (!raw) return void 0;
    const match = /[?&]offset=([^&]+)/.exec(raw);
    if (match) {
      const decoded = decodeURIComponent(match[1]);
      if (/^\d+$/.test(decoded)) {
        const parsed = Number(decoded);
        if (Number.isSafeInteger(parsed) && parsed >= 0) return parsed;
      }
      return void 0;
    }
    if (/^\d+$/.test(raw)) {
      const parsed = Number(raw);
      if (Number.isSafeInteger(parsed) && parsed >= 0) return parsed;
    }
    return void 0;
  }
  function clampLimit(value) {
    if (!Number.isFinite(value)) return PAGE_SIZE;
    return Math.max(1, Math.min(MAX_PAGE_SIZE, Math.floor(value)));
  }
  function titleAndBody(title, body) {
    const parts = [];
    if (title) parts.push("<b>" + escapeHtml(title) + "</b>");
    if (body && body !== title) {
      const paragraphs = body.split(/\n+/).map((line) => line.trim()).filter(Boolean);
      const characters = Array.from(paragraphs.slice(0, 2).join("\n"));
      const clipped = paragraphs.length > 2 || characters.length > PREVIEW_LENGTH;
      const preview = characters.slice(0, PREVIEW_LENGTH).join("").trimEnd();
      parts.push(escapeHtml(clipped ? preview.replace(/[.。…]+$/, "") + "\u2026" : preview).replace(/\n/g, "<br/>"));
    }
    return parts.join("<br/>") || " ";
  }
  function previewText(value) {
    return decodeEntities(value.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?\s*>|<\/(?:p|div|li|blockquote|h[1-6])>/gi, "\n").replace(/<[^>]*>/g, "")).split(/\r?\n/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
  }
  function pinExcerpt(target) {
    const parts = [];
    for (const value of asArray(target.content)) {
      const item = asObject(value);
      if (item?.type !== "text") continue;
      const content = previewText(text(item.content));
      if (content) parts.push(content);
    }
    return parts.join("\n") || previewText(text(target.content_html) || text(target.excerpt_title));
  }
  function previewImage(html, key) {
    for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
      if (isInlineIcon(tag)) continue;
      const previewUrl = normalizeMediaUrl(attribute(tag, "data-actualsrc") || attribute(tag, "src"));
      const url = normalizeMediaUrl(attribute(tag, "data-original")) ?? previewUrl;
      if (url) return [{
        id: key + "-cover",
        type: "image",
        url,
        previewUrl: previewUrl !== url ? previewUrl : void 0,
        description: decodeEntities(attribute(tag, "alt")) || void 0
      }];
    }
    return void 0;
  }
  function pinTitle(pin) {
    const textItem = asArray(pin.content).map(asObject).find((item) => item?.type === "text");
    return text(textItem?.title).trim();
  }
  function pinLabel(context) {
    return context.locale.toLowerCase().startsWith("zh") ? "\u60F3\u6CD5" : "Pin";
  }
  function pinImages(item) {
    const images = [];
    const direct = normalizeMediaUrl(
      text(item.original_url) || text(item.image_url) || (item.type === "image" ? text(item.url) : "")
    );
    if (direct) images.push({ url: direct, previewUrl: normalizeMediaUrl(text(item.thumbnail)) });
    for (const value of asArray(item.image_urls)) {
      const url = normalizeMediaUrl(text(value));
      if (url) images.push({ url });
    }
    return images;
  }
  function pinMedia(target, keyId) {
    const media = [];
    const urls = /* @__PURE__ */ new Set();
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
    return media.length ? media : void 0;
  }
  function imageMedia(value, id) {
    const url = normalizeMediaUrl(value || "");
    return url ? [{ id, type: "image", url }] : void 0;
  }
  function cleanHtml(value, blockImages = false) {
    let html = value.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "").replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");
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
      const source = attribute(tag, "data-original") || attribute(tag, "data-actualsrc") || attribute(tag, "src");
      const alt = attribute(tag, "alt");
      const url = normalizeMediaUrl(source);
      if (!url) return "";
      const altAttribute = alt ? ' alt="' + escapeAttribute(decodeEntities(alt)) + '"' : "";
      const image = '<img src="' + escapeAttribute(url) + '"' + altAttribute + " />";
      return blockImages && figureDepth === 0 && !isInlineIcon(tag) ? "<figure>" + image + "</figure>" : image;
    });
    html = html.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    html = html.replace(
      /\s+src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
      (_match, doubleQuoted, singleQuoted, unquoted) => {
        const url = normalizeMediaUrl(doubleQuoted ?? singleQuoted ?? unquoted ?? "");
        return url ? ' src="' + escapeAttribute(url) + '"' : "";
      }
    );
    html = html.replace(
      /\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
      (_match, doubleQuoted, singleQuoted, unquoted) => {
        const url = sanitizeZhihuHref(doubleQuoted ?? singleQuoted ?? unquoted ?? "");
        return url ? ' href="' + escapeAttribute(url) + '"' : "";
      }
    );
    return html.trim() || " ";
  }
  function sanitizeZhihuHref(raw) {
    let url = decodeEntities(raw).trim();
    if (!url) return void 0;
    if (url.startsWith("/") && !url.startsWith("//")) {
      url = ZHIHU_ORIGIN + url;
    }
    const redirect = /^(?:https?:)?\/\/link\.zhihu\.com\/?\?(?:[^#]*&)?target=([^&#]+)/i.exec(url);
    if (redirect) {
      try {
        url = decodeURIComponent(redirect[1]);
      } catch {
        return void 0;
      }
    }
    return normalizeLinkUrl(url);
  }
  function isInlineIcon(tag) {
    return /(?:^|[\s_-])(?:emoji|emoticon)(?:$|[\s_-])/i.test(attribute(tag, "class"));
  }
  function attribute(tag, name) {
    const pattern = new RegExp("(?:^|\\s)" + name + `\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
    const match = pattern.exec(tag);
    return match ? match[1] ?? match[2] ?? match[3] ?? "" : "";
  }
  function normalizeMediaUrl(value) {
    let url = decodeEntities(value).trim();
    if (!url) return void 0;
    if (url.startsWith("//")) url = "https:" + url;
    url = url.replace(/^http:\/\//i, "https://");
    if (/^https:\/\/[^\s/@]+@/i.test(url)) return void 0;
    return /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#]|$)/i.test(url) && !/[\s<>"']/.test(url) ? url : void 0;
  }
  function normalizeLinkUrl(value) {
    return normalizeMediaUrl(value);
  }
  function stripTags(value) {
    return decodeEntities(value.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ");
  }
  function zhihuSourceLanguages(...parts) {
    const prose = parts.map((part) => part.replace(/(?:https?:\/\/|www\.)\S+/gi, ""));
    const combined = prose.join(" ");
    if (!/\p{Script=Han}/u.test(combined)) return void 0;
    if (/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(combined)) {
      return void 0;
    }
    for (const part of prose) {
      const hanCount = part.match(/\p{Script=Han}/gu)?.length ?? 0;
      const foreignWords = part.replace(/\p{Script=Han}/gu, " ").match(/\p{L}+/gu)?.length ?? 0;
      if (foreignWords >= 2 && foreignWords * 2 > hanCount) return void 0;
    }
    const simplified = /[与为书买亲们众会体写动发变听问国图场实对学应开当总戏战报换数时术机条样汉没测湾点现环画种简经网线号视计评语说读课车转这过还进选长门闭间队际难电风马验龙]/u;
    const traditional = /[與為書買親們眾會體寫動發變聽問國圖場實對學應開當總戲戰報換數時術機條樣漢沒測灣點現環畫種簡經網線號視計評語說讀課車轉這過還進選長門閉間隊際難電風馬驗龍個熱頁關]/u;
    if (!traditional.test(combined)) return ["zh-Hans"];
    return simplified.test(combined) ? void 0 : ["zh-Hant"];
  }
  var NAMED_ENTITIES = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    mdash: "\u2014",
    ndash: "\u2013",
    hellip: "\u2026",
    ldquo: "\u201C",
    rdquo: "\u201D",
    lsquo: "\u2018",
    rsquo: "\u2019",
    middot: "\xB7"
  };
  function decodeEntities(value) {
    return value.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (entity, dec, hex, named) => {
      if (named) return NAMED_ENTITIES[named.toLowerCase()] ?? entity;
      const code = dec ? Number.parseInt(dec, 10) : Number.parseInt(hex, 16);
      if (!Number.isInteger(code) || code <= 0 || code > 1114111 || code >= 55296 && code <= 57343) {
        return entity;
      }
      return code === 160 ? " " : String.fromCodePoint(code);
    });
  }
  function escapeHtml(value) {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escapeAttribute(value) {
    return escapeHtml(value).replace(/'/g, "&#39;");
  }
  function memberIdOf(member) {
    return text(member.id).trim() || text(member.url_token).trim();
  }
  function hasCookie(cookies, name) {
    return cookies.some(
      (cookie) => cookie.name === name && cookie.value.length > 0
    );
  }
  function cookieValue(cookies, name) {
    const found = cookies.find((cookie) => cookie.name === name);
    return found ? found.value : "";
  }
  function parseJsonObject(body) {
    try {
      const json = /"(?:id|question_id)"\s*:\s*\d{16,}(?=\s*[,}])/.test(body) ? body.replace(
        /("(?:id|question_id)"\s*:\s*)(\d{16,})(?=\s*[,}])|"(?:[^"\\]|\\.)*"/g,
        (token, prefix, digits) => prefix && digits && !Number.isSafeInteger(Number(digits)) ? prefix + '"' + digits + '"' : token
      ) : body;
      const parsed = JSON.parse(json);
      return asObject(parsed);
    } catch {
      return void 0;
    }
  }
  function asObject(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : void 0;
  }
  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }
  function text(value) {
    if (typeof value === "string") return value;
    if (typeof value === "number") return String(value);
    return "";
  }
  function numericId(value) {
    if (typeof value === "number" && !Number.isSafeInteger(value)) return void 0;
    const id = text(value).trim();
    return /^\d+$/.test(id) ? id : void 0;
  }
  function numberOrUndefined(value) {
    const parsed = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : void 0;
  }
  function boolOr(value, fallback) {
    if (value === true || value === 1 || value === "1" || value === "true") {
      return true;
    }
    if (value === false || value === 0 || value === "0" || value === "false") {
      return false;
    }
    return fallback;
  }
  function isoFromTimestamp(value) {
    const raw = typeof value === "number" ? value : typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
    if (!Number.isFinite(raw) || raw <= 0) return void 0;
    const milliseconds = raw > 1e12 ? raw : raw * 1e3;
    const date = new Date(milliseconds);
    return Number.isFinite(date.getTime()) ? date.toISOString() : void 0;
  }
  function nowIso() {
    return (/* @__PURE__ */ new Date()).toISOString();
  }
  function accountHost(context) {
    return context.origin.slice("https://".length);
  }
  function fail(code, key, fallback, args) {
    throw flare.error({
      code,
      message: args ? { key, fallback, args } : { key, fallback }
    });
  }
  function failRemoteMessage(code, message, key, fallback, remoteCode) {
    throw flare.error({
      code,
      message: message ? { value: message } : { key, fallback },
      ...remoteCode ? { remoteCode: remoteCode.slice(0, 512) } : {}
    });
  }
  function encryptZseV4(input) {
    const inputBytes = utf8Bytes(input);
    const plain = new Uint8Array(2 + inputBytes.length);
    plain[0] = 210;
    plain[1] = 0;
    plain.set(inputBytes, 2);
    const pad = 16 - plain.length % 16;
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
  var ZSE_ZB = [
    20,
    223,
    245,
    7,
    248,
    2,
    194,
    209,
    87,
    6,
    227,
    253,
    240,
    128,
    222,
    91,
    237,
    9,
    125,
    157,
    230,
    93,
    252,
    205,
    90,
    79,
    144,
    199,
    159,
    197,
    186,
    167,
    39,
    37,
    156,
    198,
    38,
    42,
    43,
    168,
    217,
    153,
    15,
    103,
    80,
    189,
    71,
    191,
    97,
    84,
    247,
    95,
    36,
    69,
    14,
    35,
    12,
    171,
    28,
    114,
    178,
    148,
    86,
    182,
    32,
    83,
    158,
    109,
    22,
    255,
    94,
    238,
    151,
    85,
    77,
    124,
    254,
    18,
    4,
    26,
    123,
    176,
    232,
    193,
    131,
    172,
    143,
    142,
    150,
    30,
    10,
    146,
    162,
    62,
    224,
    218,
    196,
    229,
    1,
    192,
    213,
    27,
    110,
    56,
    231,
    180,
    138,
    107,
    242,
    187,
    54,
    120,
    19,
    44,
    117,
    228,
    215,
    203,
    53,
    239,
    251,
    127,
    81,
    11,
    133,
    96,
    204,
    132,
    41,
    115,
    73,
    55,
    249,
    147,
    102,
    48,
    122,
    145,
    106,
    118,
    74,
    190,
    29,
    16,
    174,
    5,
    177,
    129,
    63,
    113,
    99,
    31,
    161,
    76,
    246,
    34,
    211,
    13,
    60,
    68,
    207,
    160,
    65,
    111,
    82,
    165,
    67,
    169,
    225,
    57,
    112,
    244,
    155,
    51,
    236,
    200,
    233,
    58,
    61,
    47,
    100,
    137,
    185,
    64,
    17,
    70,
    234,
    163,
    219,
    108,
    170,
    166,
    59,
    149,
    52,
    105,
    24,
    212,
    78,
    173,
    45,
    0,
    116,
    226,
    119,
    136,
    206,
    135,
    175,
    195,
    25,
    92,
    121,
    208,
    126,
    139,
    3,
    75,
    141,
    21,
    130,
    98,
    241,
    40,
    154,
    66,
    184,
    49,
    181,
    46,
    243,
    88,
    101,
    183,
    8,
    23,
    72,
    188,
    104,
    179,
    210,
    134,
    250,
    201,
    164,
    89,
    216,
    202,
    220,
    50,
    221,
    152,
    140,
    33,
    235,
    214
  ];
  var ZSE_ZK = [
    1170614578,
    1024848638,
    1413669199,
    3951632832,
    3528873006,
    2921909214,
    4151847688,
    3997739139,
    1933479194,
    3323781115,
    3888513386,
    460404854,
    3747539722,
    2403641034,
    2615871395,
    2119585428,
    2265697227,
    2035090028,
    2773447226,
    4289380121,
    4217216195,
    2200601443,
    3051914490,
    1579901135,
    1321810770,
    456816404,
    2903323407,
    4065664991,
    330002838,
    3506006750,
    363569021,
    2347096187
  ];
  var ZSE_ALPHABET = "6fpLRqJO8M/c3jnYxFkUVC4ZIG12SiH=5v0mXDazWBTsuw7QetbKdoPyAl+hN9rgE";
  var KEY16 = new Uint8Array([
    48,
    53,
    57,
    48,
    53,
    51,
    102,
    55,
    100,
    49,
    53,
    101,
    48,
    49,
    100,
    55
  ]);
  function rotateLeft(value, bits) {
    return (value << bits | value >>> 32 - bits) >>> 0;
  }
  function zseG(tt) {
    const ti = (ZSE_ZB[tt >>> 24 & 255] << 24 | ZSE_ZB[tt >>> 16 & 255] << 16 | ZSE_ZB[tt >>> 8 & 255] << 8 | ZSE_ZB[tt & 255]) >>> 0;
    return (ti ^ rotateLeft(ti, 2) ^ rotateLeft(ti, 10) ^ rotateLeft(ti, 18) ^ rotateLeft(ti, 24)) >>> 0;
  }
  function rBlock(input) {
    const tr = new Array(36);
    for (let index = 0; index < 4; index += 1) {
      tr[index] = readU32Be(input, index * 4);
    }
    for (let index = 0; index < 32; index += 1) {
      tr[index + 4] = (tr[index] ^ zseG((tr[index + 1] ^ tr[index + 2] ^ tr[index + 3] ^ ZSE_ZK[index]) >>> 0)) >>> 0;
    }
    const output = new Uint8Array(16);
    writeU32Be(tr[35], output, 0);
    writeU32Be(tr[34], output, 4);
    writeU32Be(tr[33], output, 8);
    writeU32Be(tr[32], output, 12);
    return output;
  }
  function customEncode(bytesIn) {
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
      const mask0 = 58 >>> 8 * (index % 4) & 255;
      index += 1;
      value |= (bytes[position] ^ mask0) & 255;
      const mask1 = 58 >>> 8 * (index % 4) & 255;
      index += 1;
      value |= ((bytes[position - 1] ^ mask1) & 255) << 8;
      const mask2 = 58 >>> 8 * (index % 4) & 255;
      index += 1;
      value |= ((bytes[position - 2] ^ mask2) & 255) << 16;
      output += ZSE_ALPHABET[value & 63];
      output += ZSE_ALPHABET[value >>> 6 & 63];
      output += ZSE_ALPHABET[value >>> 12 & 63];
      output += ZSE_ALPHABET[value >>> 18 & 63];
    }
    return output;
  }
  function readU32Be(bytes, offset) {
    return (bytes[offset] << 24 | bytes[offset + 1] << 16 | bytes[offset + 2] << 8 | bytes[offset + 3]) >>> 0;
  }
  function writeU32Be(value, bytes, offset) {
    bytes[offset] = value >>> 24 & 255;
    bytes[offset + 1] = value >>> 16 & 255;
    bytes[offset + 2] = value >>> 8 & 255;
    bytes[offset + 3] = value & 255;
  }
  function utf8Bytes(value) {
    const bytes = [];
    for (let index = 0; index < value.length; index += 1) {
      let code = value.charCodeAt(index);
      if (code >= 55296 && code <= 56319 && index + 1 < value.length) {
        const next = value.charCodeAt(index + 1);
        if (next >= 56320 && next <= 57343) {
          code = 65536 + (code - 55296 << 10) + (next - 56320);
          index += 1;
        }
      }
      if (code <= 127) {
        bytes.push(code);
      } else if (code <= 2047) {
        bytes.push(192 | code >> 6, 128 | code & 63);
      } else if (code <= 65535) {
        bytes.push(
          224 | code >> 12,
          128 | code >> 6 & 63,
          128 | code & 63
        );
      } else {
        bytes.push(
          240 | code >> 18,
          128 | code >> 12 & 63,
          128 | code >> 6 & 63,
          128 | code & 63
        );
      }
    }
    return new Uint8Array(bytes);
  }
})();
