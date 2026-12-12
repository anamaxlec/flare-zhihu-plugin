"use strict";
(() => {
  // src/zhihu-emojis.ts
  var ZHIHU_EMOJIS = {
    "[\u611F\u8C22]": "https://pic1.zhimg.com/v2-694cac2ec9f3c63f774e723f77d8c840.png",
    "[\u54C7]": "https://picx.zhimg.com/v2-6a766571a6d6d3a4d8d16f433e5b284c.png",
    "[\u6253\u62DB\u547C]": "https://picx.zhimg.com/v2-95c560d0c9c0491f6ef404cc010878fc.png",
    "[\u63E1\u624B]": "https://pic2.zhimg.com/v2-f5aa165e86b5c9ed3b7bee821da59365.png",
    "[\u653E\u5E73\u5FC3\u6001]": "https://picx.zhimg.com/v2-43971c41eb303aae4bf1ea2b42411125.png",
    "[\u77E5\u4E4E\u76CA\u8702]": "https://pica.zhimg.com/v2-11d9b8b6edaae71e992f95007c777446.png",
    "[\u767E\u5206\u767E\u8D5E]": "https://picx.zhimg.com/v2-27521d5ba23dfc1ea58fd9ebb220e304.png",
    "[\u4E3A\u7231\u53D1\u4E4E]": "https://pic1.zhimg.com/v2-609b1f168acfa22d59fa09d3cb0846ee.png",
    "[\u8111\u7206]": "https://pica.zhimg.com/v2-b6f53e9726998343e7713f564a422575.png",
    "[\u8DEA\u4E86]": "https://picx.zhimg.com/v2-5f98ae37d404af62333f0d94a278903c.png",
    "[\u6697\u4E2D\u5B66\u4E60]": "https://pica.zhimg.com/v2-5dc88b4f8cbc58d7597e2134a384e392.png",
    "[\u533F\u4E86]": "https://pic1.zhimg.com/v2-c1e799b8357888525ec45793e8270306.png",
    "[\u8C22\u9080]": "https://pic2.zhimg.com/v2-6fe2283baa639ae1d7c024487f1d68c7.png",
    "[\u8D5E\u540C]": "https://pic2.zhimg.com/v2-419a1a3ed02b7cfadc20af558aabc897.png",
    "[\u8E72]": "https://pic4.zhimg.com/v2-66e5de3da039ac969d3b9d4dc5ef3536.png",
    "[\u7231]": "https://pic1.zhimg.com/v2-0942128ebfe78f000e84339fbb745611.png",
    "[\u8036]": "https://pic2.zhimg.com/v2-f3b3b8756af8b42bd3cb534cbfdbe741.png",
    "[\u60CA\u559C]": "https://pic1.zhimg.com/v2-5c9b7521eb16507c9d2f747f3a32a813.png",
    "[\u601D\u8003]": "https://pic4.zhimg.com/v2-bffb2bf11422c5ef7d8949788114c2ab.png",
    "[\u9177]": "https://pic4.zhimg.com/v2-c96dd18b15beb196b2daba95d26d9b1c.png",
    "[\u4E1E\u76F8]": "https://picx.zhimg.com/v2-486e80773877135b29a25470a197b55d.png",
    "[\u5927\u7B11]": "https://pic1.zhimg.com/v2-3ac403672728e5e91f5b2d3c095e415a.png",
    "[\u5FAE\u7B11]": "https://pic1.zhimg.com/v2-3700cc07f14a49c6db94a82e989d4548.png",
    "[\u6342\u8138]": "https://pic1.zhimg.com/v2-b62e608e405aeb33cd52830218f561ea.png",
    "[\u6342\u5634]": "https://pic4.zhimg.com/v2-0e26b4bbbd86a0b74543d7898fab9f6a.png",
    "[\u98D9\u6CEA\u7B11]": "https://pic4.zhimg.com/v2-3bb879be3497db9051c1953cdf98def6.png",
    "[\u5BB3\u7F9E]": "https://pic4.zhimg.com/v2-52f8c87376792e927b6cf0896b726f06.png",
    "[\u53EF\u601C]": "https://pic1.zhimg.com/v2-aa15ce4a2bfe1ca54c8bb6cc3ea6627b.png",
    "[\u6211\u5417]": "https://picx.zhimg.com/v2-f1390e8bd832c821e1b88da4d163f7f3.png",
    "[\u597D\u5947]": "https://pic2.zhimg.com/v2-72b9696632f66e05faaca12f1f1e614b.png",
    "[\u6D41\u6CEA]": "https://pic4.zhimg.com/v2-dd613c7c81599bcc3085fc855c752950.png",
    "[\u5927\u54ED]": "https://pic1.zhimg.com/v2-41f74f3795489083630fa29fde6c1c4d.png",
    "[\u751F\u6C14]": "https://pic4.zhimg.com/v2-6a976b21fd50b9535ab3e5b17c17adc7.png",
    "[\u60CA\u8BB6]": "https://pic4.zhimg.com/v2-0d9811a7961c96d84ee6946692a37469.png",
    "[\u8C03\u76AE]": "https://pic1.zhimg.com/v2-76c864a7fd5ddc110965657078812811.png",
    "[\u8870]": "https://pic1.zhimg.com/v2-d6d4d1689c2ce59e710aa40ab81c8f10.png",
    "[\u53D1\u5446]": "https://pic2.zhimg.com/v2-7f09d05d34f03eab99e820014c393070.png",
    "[\u673A\u667A]": "https://pic1.zhimg.com/v2-4e025a75f219cf79f6d1fda7726e297f.png",
    "[\u5618]": "https://pic4.zhimg.com/v2-f80e1dc872d68d4f0b9ac76e8525d402.png",
    "[\u5C34\u5C2C]": "https://pic3.zhimg.com/v2-b779f7eb3eac05cce39cc33e12774890.png",
    "[\u9F20\u4E86]": "https://pic1.zhimg.com/v2-a33882dedf8a9ce493b9fc430bc011a0.png",
    "[\u5C0F\u60C5\u7EEA]": "https://pic1.zhimg.com/v2-c65aaaa25730c59f5097aca04e606d88.png",
    "[\u4E3A\u96BE]": "https://pic1.zhimg.com/v2-132ab52908934f6c3cd9166e51b99f47.png",
    "[\u5403\u74DC]": "https://pic4.zhimg.com/v2-74ecc4b114fce67b6b42b7f602c3b1d6.png",
    "[\u8BED\u585E]": "https://pic2.zhimg.com/v2-58e3ec448b58054fde642914ebb850f9.png",
    "[\u770B\u770B\u4F60]": "https://pic3.zhimg.com/v2-4e4870fc6e57bb76e7e5924375cb20b6.png",
    "[\u6487\u5634]": "https://pic2.zhimg.com/v2-1043b00a7b5776e2e6e1b0af2ab7445d.png",
    "[\u9B54\u6027\u7B11]": "https://pic2.zhimg.com/v2-e6270881e74c90fc01994e8cd072bd3a.png",
    "[\u6F5C\u6C34]": "https://pic1.zhimg.com/v2-99bb6a605b136b95e442f5b69efa2ccc.png",
    "[\u53E3\u7F69]": "https://pic4.zhimg.com/v2-6551348276afd1eaf836551b93a94636.png",
    "[\u5F00\u5FC3]": "https://pic2.zhimg.com/v2-c99cdc3629ff004f83ff44a952e5b716.png",
    "[\u6ED1\u7A3D]": "https://pic4.zhimg.com/v2-8a8f1403a93ddd0a458bed730bebe19b.png",
    "[\u7B11\u54ED]": "https://pic4.zhimg.com/v2-ca0015e8ed8462cfce839fba518df585.png",
    "[\u767D\u773C]": "https://pic2.zhimg.com/v2-d4f78d92922632516769d3f2ce055324.png",
    "[\u7EA2\u5FC3]": "https://pic2.zhimg.com/v2-9ab384e3947547851cb45765e6fc1ea8.png",
    "[\u67E0\u6AAC]": "https://pic4.zhimg.com/v2-a8f46a21217d58d2b4cdabc4568fde15.png",
    "[\u62DC\u6258]": "https://pic2.zhimg.com/v2-3e36d546a9454c8964fbc218f0db1ff8.png",
    "[\u8D5E]": "https://pic1.zhimg.com/v2-c71427010ca7866f9b08c37ec20672e0.png",
    "[\u53D1\u706B]": "https://pic1.zhimg.com/v2-d5c0ed511a09bf5ceb633387178e0d30.png",
    "[\u4E0D\u62AC\u6760]": "https://pic4.zhimg.com/v2-395d272d5635143119b1dbc0b51e05e4.png",
    "[\u79CD\u8349]": "https://pic2.zhimg.com/v2-cb191a92f1296e33308b2aa16f61bfb9.png",
    "[\u62B1\u62B1]": "https://pic2.zhimg.com/v2-b2e3fa9e0b6f431bd18d4a9d5d3c6596.png",
    "[doge]": "https://pic4.zhimg.com/v2-501ff2e1fb7cf3f9326ec5348dc8d84f.png",
    "[666]": "https://pic3.zhimg.com/v2-35808905e85664eda2125a334fc7dff8.png",
    "[\u95ED\u5634]": "https://pic1.zhimg.com/v2-1b6c8a81fe19f2ceda77241733aadf8b.png",
    "[\u5403\u74DC\u4E2D]": "https://pic1.zhimg.com/v2-36ee7432e619319d858b202015a80d3f.png",
    "[\u6253\u8138]": "https://pic4.zhimg.com/v2-bb0c68fefe47605ebc91c55b7f0a167d.png",
    "[\u54C8\u58EB\u5947]": "https://pic1.zhimg.com/v2-ffb16dd9ff04470d4efc37130ec82542.png",
    "[\u52A0\u6CB9]": "https://pic1.zhimg.com/v2-13d3fcb823a2d323704cd74e48260627.png",
    "[\u7EA0\u7ED3]": "https://pic1.zhimg.com/v2-57502a494dceb07009c68de3f98f7c73.png",
    "[\u54ED]": "https://pic2.zhimg.com/v2-5507bf46889ec156eb781f60859ae415.png",
    "[\u6D41\u53E3\u6C34]": "https://pic2.zhimg.com/v2-43496a438dbde374d53c3e09dafde6c8.png",
    "[\u793E\u4F1A\u4EBA]": "https://pic2.zhimg.com/v2-43496a438dbde374d53c3e09dafde6c8.png",
    "[\u751F\u6C14\u4E86]": "https://pic2.zhimg.com/v2-76230e3ed1edcc8d3cb7047a5b78ba0e.png",
    "[\u601D\u8003\u4E2D]": "https://pic1.zhimg.com/v2-9de57d1821502441814913e963f502c7.png",
    "[\u9178\u4E86]": "https://pic1.zhimg.com/v2-d53a13cbc6dac54eb406b47652fc66b8.png",
    "[\u5077\u770B]": "https://pic1.zhimg.com/v2-a31cd513ddc2b487587805d17629d570.png",
    "[\u5934\u79C3]": "https://pic2.zhimg.com/v2-0e52bbdc84106d8a64edd043b53e8775.png",
    "[\u5410\u8840]": "https://pic1.zhimg.com/v2-e9df774ecb65c03f359eadff6872ce02.png",
    "[\u65FA\u67F4]": "https://pic4.zhimg.com/v2-56873671e39c80904f745a895d93d0b8.png",
    "[\u5B66\u5230\u4E86]": "https://pic4.zhimg.com/v2-0b0cabfad4695a46347ea494034b2c9c.png",
    "[\u7591\u95EE]": "https://pic4.zhimg.com/v2-57d961f9da6b0601c0f48686cbc848aa.png",
    "[\u6655]": "https://pic4.zhimg.com/v2-34af8e9abc783c171bb47496a7773e89.png",
    "[\u88C2\u5F00]": "https://pic1.zhimg.com/v2-5533319c4f5740bd45897429c1ad3553.png"
  };
  var ZHIHU_EMOJI_MAP = new Map(Object.entries(ZHIHU_EMOJIS));
  var SHORTCODE_PATTERN = /\[[^\[\]\s]{1,12}\]/g;
  function replaceZhihuEmojiShortcodes(html) {
    if (!html.includes("[")) return html;
    let output = "";
    let index = 0;
    let codeDepth = 0;
    const tagPattern = /<[^>]*>/g;
    for (const match of html.matchAll(tagPattern)) {
      const start = match.index ?? 0;
      if (start > index) {
        const chunk = html.slice(index, start);
        output += codeDepth === 0 ? replaceShortcodesInText(chunk) : chunk;
      }
      const tag = match[0];
      if (/^<(?:code|pre)\b/i.test(tag) && !/\/>$/.test(tag)) {
        codeDepth += 1;
      } else if (/^<\/(?:code|pre)\b/i.test(tag)) {
        codeDepth = Math.max(0, codeDepth - 1);
      }
      output += tag;
      index = start + tag.length;
    }
    if (index < html.length) {
      const tail = html.slice(index);
      output += codeDepth === 0 ? replaceShortcodesInText(tail) : tail;
    }
    return output;
  }
  function replaceShortcodesInText(text2) {
    if (!text2.includes("[")) return text2;
    return text2.replace(SHORTCODE_PATTERN, (token) => {
      const url = ZHIHU_EMOJI_MAP.get(token);
      return url ? `<emoji target="${url}" alt="${token}" />` : token;
    });
  }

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
    [NOTIFICATION_CAPABILITY]: ["page"],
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
  var RECOMMEND_PATH = "/api/v3/feed/topstory/recommend";
  var PAGE_SIZE = 20;
  var UNKNOWN_DATE = "-100001-12-31T23:59:59.999999999Z";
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
    fetchCommentPreviews: true,
    filterSearch: true,
    collectionQuery: "",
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
          if (collection) {
            const options = await readOptions();
            return options.collectionQuery ? searchCollection(collection[1], options.collectionQuery, request.page, context, options) : loadCollection(collection[1], request.page, context, options);
          }
          fail("Unsupported", "error.timelineUnknown", "\u672A\u77E5\u7684\u77E5\u4E4E\u65F6\u95F4\u7EBF\uFF1A{id}", { id: request.timelineId });
        }
      },
      tabCatalog: {
        page: loadCollectionTabs
      },
      notification: {
        async page(request, context) {
          return loadNotifications(request.page, context);
        }
      },
      search: {
        async posts(request, context) {
          const collection = /^收藏[:：](\d+)\s+(.+)$/.exec(request.query.trim());
          if (collection) return searchCollection(collection[1], collection[2], request.page, context);
          const saved = await readOptions();
          const options = saved.filterSearch ? saved : DEFAULT_OPTIONS;
          return loadSearch(request, "general", context, (result) => {
            if (options.hidePaidContent && isPaidTarget(void 0, result)) return void 0;
            const post = mapFeedTarget(result, context, void 0, options);
            if (post && isKeywordBlocked(post, options.blockedKeywords)) return void 0;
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
            const post = await loadContentPreview(commentsRef, context);
            return {
              post: {
                ...post,
                key: request.key,
                media: void 0,
                target: post.target ?? { type: "article", key: post.key }
              }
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
          const commentsRef = contentCommentsRef(request.key.id) ?? await resolvedContentRef(request.key.id, context);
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
          const ref = contentCommentsRef(request.key.id) ?? await resolvedContentRef(request.key.id, context);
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
                  createdAt: UNKNOWN_DATE,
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
          const options = await readOptions();
          const items = [];
          for (const value of asArray(root.data)) {
            const obj = asObject(value);
            if (!obj || options.hidePaidContent && isPaidTarget(void 0, obj)) continue;
            const post = tabId === "answers" ? mapAnswerPreview(obj, void 0, context) : tabId === "articles" ? mapArticlePreview(obj, void 0, context) : mapPinPreview(obj, context);
            if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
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
  async function loadContentPostDetail(ref, context, key, resolved) {
    const root = { ...resolved ?? await loadContent(ref, context), id: ref.id };
    const post = ref.kind === "pin" ? mapPinPreview(root, context) : ref.kind === "answer" ? mapAnswerPreview(root, void 0, context) : mapArticlePreview(root, void 0, context);
    if (!post) fail("InvalidResponse", "error.contentIncomplete", "\u77E5\u4E4E\u5185\u5BB9\u8D44\u6599\u4E0D\u5B8C\u6574");
    const article = ref.kind === "pin" ? mapPinDetail(root, post.key, ref.id, context) : mapArticleDetail(ref, root, post.key, context, false);
    const title = ref.kind === "pin" ? pinTitle(root) : article.title;
    const answerCount = numberOrUndefined(asObject(root.question)?.answer_count);
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const questionLink = (chinese ? "\u67E5\u770B\u95EE\u9898" : "View question") + (answerCount === void 0 ? "" : " \xB7 " + answerCount + (chinese ? " \u4E2A\u56DE\u7B54" : answerCount === 1 ? " answer" : " answers")) + " \u203A";
    const bodyHtml = article.content.value;
    const content = (title ? "<h2><b>" + escapeHtml(title) + "</b></h2>" : "") + bodyHtml;
    const questionId = ref.kind === "answer" ? answerQuestionId(root) : void 0;
    return {
      post: {
        ...post,
        target: void 0,
        key: key ?? post.key,
        content: { format: "html", value: content },
        sourceLanguages: zhihuSourceLanguages(title, stripTags(bodyHtml)),
        media: imageMedia(article.coverUrl ?? "", (key ?? post.key).id + "-cover"),
        mediaClickPolicy: "openMedia"
      },
      ...questionId ? {
        presentation: {
          message: {
            key: { ...post.key, id: "question-jump:" + ref.id },
            createdAt: post.createdAt,
            icon: "List",
            text: questionLink,
            target: { type: "post", key: { id: questionId, host: post.key.host } }
          }
        }
      } : {}
    };
  }
  async function loadCachedAnswerPost(ref, keyId, context) {
    const post = await loadContentPreview(ref, context, keyId.startsWith("answer:"));
    return {
      post,
      presentation: {
        message: {
          key: { ...post.key, id: "read-answer:" + ref.id },
          createdAt: post.createdAt,
          text: context.locale.toLowerCase().startsWith("zh") ? "\u9605\u8BFB\u5168\u6587 \u203A" : "Read full answer \u203A",
          target: post.target
        }
      }
    };
  }
  async function loadContentPreview(ref, context, showQuestionTitle = true) {
    const root = { ...await loadContent(ref, context), id: ref.id };
    const post = ref.kind === "pin" ? mapPinPreview(root, context) : ref.kind === "answer" ? mapAnswerPreview(root, void 0, context, void 0, showQuestionTitle) : mapArticlePreview(root, void 0, context);
    if (!post) fail("InvalidResponse", "error.contentIncomplete", "\u77E5\u4E4E\u5185\u5BB9\u8D44\u6599\u4E0D\u5B8C\u6574");
    return post;
  }
  function readOnlyPostActions(voteCount, replyCount) {
    const actions = [];
    if (replyCount !== void 0) actions.push({ action: "Reply", enabled: false, count: replyCount });
    if (voteCount !== void 0) actions.push({ action: "Favourite", enabled: false, count: voteCount });
    return actions.length ? actions : void 0;
  }
  var resolving = /* @__PURE__ */ new Map();
  var pendingDetail;
  function resolutionKey(id, context) {
    return JSON.stringify([context.origin, context.accountId, id]);
  }
  async function resolvedContentRef(id, context) {
    if (!/^\d+$/.test(id)) return void 0;
    const ref = RESOLVED_BARE_IDS.get(resolutionKey(id, context)) ?? (await resolveLink(id, context)).ref;
    return ref.kind === "question" ? void 0 : ref;
  }
  async function resolveLink(id, context) {
    const key = resolutionKey(id, context);
    if (pendingDetail?.key === key && pendingDetail.expires > Date.now()) return pendingDetail.result;
    const pending = resolving.get(key);
    if (pending) return pending;
    const query = async () => {
      const known = RESOLVED_BARE_IDS.get(key);
      const kinds = known ? [known.kind] : ["question", "answer", "pin"];
      for (const kind of kinds) {
        const ref = { kind, id };
        const include = kind === "question" ? QUESTION_DETAIL_INCLUDE : kind === "pin" ? "topics" : ANSWER_DETAIL_INCLUDE + ",reaction,relationship.voting";
        const body = await apiRequest("GET", contentEndpoint(ref) + "?include=" + include, context, true);
        if (!body || body.is_deleted === true) continue;
        rememberResolvedBareId(key, ref);
        const result = { ref, body };
        pendingDetail = { key, expires: Date.now() + 15e3, result };
        return result;
      }
      fail("NotFound", "error.contentNotFound", "\u8FD9\u6761\u77E5\u4E4E\u5185\u5BB9\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664");
    };
    resolving.set(key, query());
    try {
      return await resolving.get(key);
    } finally {
      resolving.delete(key);
    }
  }
  async function loadBareDeepLinkDetail(id, context) {
    const { ref, body } = await resolveLink(id, context);
    if (pendingDetail?.result.body === body) pendingDetail = void 0;
    if (ref.kind !== "question") return loadContentPostDetail(ref, context, { id, host: accountHost(context) }, body);
    const post = mapQuestionPreview({ ...body, id }, context, void 0, void 0, true);
    if (!post) fail("InvalidResponse", "error.questionIncomplete", "\u77E5\u4E4E\u95EE\u9898\u8D44\u6599\u4E0D\u5B8C\u6574");
    return { post: { ...post, key: { ...post.key, id } } };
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
    const verifiedId = text(root.id).trim();
    if (verifiedId !== context.accountId || baseObj.userId && verifiedId !== baseObj.userId) {
      fail("AuthenticationRequired", "error.accountMismatch", "\u8BF7\u4F7F\u7528\u539F\u77E5\u4E4E\u8D26\u53F7\u5B8C\u6210\u9A8C\u8BC1");
    }
    const finalCookies = mergeCookieUpdates(mergedCookies, parseSetCookieHeaders(response.headers));
    const nextCredential = {
      ...baseObj,
      cookies: finalCookies,
      dc0: cookieValue(finalCookies, "d_c0") || dc0,
      xsrf: cookieValue(finalCookies, "_xsrf") || xsrf,
      ...userAgent ? { userAgent } : {}
    };
    if (!stored.revision || !await flare.credential.replace(nextCredential, { expectedRevision: stored.revision })) {
      return { type: "pending" };
    }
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
        filterSearch: values.filterSearch !== false,
        collectionQuery: text(values.collectionQuery).trim(),
        fetchCommentPreviews: values.previewMode !== "light" && values.previewMode !== "off",
        showCommentPreviews: values.previewMode !== "off" && values.showCommentPreviews !== false,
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
    const detailHtml = detailRaw.trim() ? cleanHtml(detailRaw, true, { chinese }).trim() : "";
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
    const options = await readOptions();
    const items = root ? [{ type: "post", post: root }] : [];
    for (const value of asArray(response.data)) {
      const entry = asObject(value);
      const answer = asObject(entry?.target);
      if (!answer || answer.type !== "answer" || options.hidePaidContent && isPaidTarget(entry, answer)) continue;
      const question = asObject(answer.question);
      const post = mapAnswerPreview({ ...answer, question: { ...question, id } }, void 0, context, void 0, false);
      if (post && !isKeywordBlocked(post, options.blockedKeywords)) items.push({ type: "post", post });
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
    const previews = /* @__PURE__ */ new Map();
    if (resolvedOptions.showCommentPreviews) {
      const missing = /* @__PURE__ */ new Map();
      for (const comment of comments) {
        const id = text(comment.id).trim();
        if (!id) continue;
        const children = asArray(comment.child_comments).filter((child) => text(asObject(child)?.id).trim());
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
            if (asObject(error)?.code !== "NotFound") stop = true;
          }
        }));
      }
    }
    const items = comments.flatMap((comment) => {
      const post = mapComment(comment, ref, context);
      if (!post) return [];
      const children = previews.get(text(comment.id).trim()) ?? [];
      return [resolvedOptions.showCommentPreviews ? commentItem(post, children, ref, context) : { type: "post", post }];
    });
    if (includeSortBanner && page.direction === "refresh" && page.limit > 1 && items.length > 0) {
      const chinese = context.locale.toLowerCase().startsWith("zh");
      items.unshift({
        type: "message",
        message: {
          key: { id: "comments-entry:" + ref.kind + ":" + ref.id, host: accountHost(context) },
          createdAt: UNKNOWN_DATE,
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
  async function searchCollection(id, query, page, context, options) {
    const word = query.trim().toLowerCase();
    const preferences = options ?? await readOptions();
    for (let batch = 0; ; batch++) {
      const result = await loadCollection(id, page, context, preferences);
      const items = (result.items ?? []).filter((item) => item.type === "post" && stripTags(item.post.content.value).toLowerCase().includes(word));
      if (items.length || !result.olderCursor || batch >= 2) return { ...result, items };
      page = { ...page, direction: "older", cursor: result.olderCursor };
    }
  }
  async function loadCollection(id, page, context, options) {
    if (page.direction === "newer") fail("Unsupported", "error.collectionNewerUnsupported", "\u77E5\u4E4E\u6536\u85CF\u5939\u4E0D\u652F\u6301\u66F4\u65B0\u65B9\u5411\u7684\u5206\u9875");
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
      const entry = asObject(data[index]);
      if (options.hidePaidContent && isPaidTarget(entry, asObject(entry?.target))) continue;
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
  function answerDetailTarget(id, host) {
    return { type: "post", key: { id: "answer-detail:" + id, host } };
  }
  function mapAnswerPreview(target, thumbnail, context, createdAtOverride, showQuestionTitle = true) {
    const id = text(target.id).trim();
    if (!/^\d+$/.test(id)) return void 0;
    const question = asObject(target.question);
    const questionId = answerQuestionId(target);
    const title = showQuestionTitle ? decodeEntities(text(question?.title)).trim() : "";
    const body = text(target.content);
    const excerpt = previewText(body) || previewText(text(target.excerpt));
    const host = accountHost(context);
    const keyId = (showQuestionTitle ? "answer:" : "question-answer:") + id;
    const voteCount = numberOrUndefined(target.voteup_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      key: { id: keyId, host },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: createdAtOverride ?? isoFromTimestamp(target.created_time ?? target.updated_time) ?? UNKNOWN_DATE,
      content: {
        format: "html",
        value: titleAndBody(title, excerpt)
      },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: imageMedia(thumbnail || text(target.thumbnail) || text(target.cover_url), keyId + "-cover") ?? previewImage(body, keyId),
      detailType: "post",
      target: answerDetailTarget(id, host),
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
    const keyId = "article-preview:" + id;
    const voteCount = numberOrUndefined(target.voteup_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      target: { type: "post", key: { id: "article:" + id, host: accountHost(context) } },
      key: { id: keyId, host: accountHost(context) },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: createdAtOverride ?? isoFromTimestamp(
        target.created_time ?? target.created ?? target.updated_time
      ) ?? UNKNOWN_DATE,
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
    const keyId = "pin-preview:" + id;
    const voteCount = numberOrUndefined(target.like_count ?? target.reaction_count);
    const commentCount = numberOrUndefined(target.comment_count);
    return {
      target: { type: "post", key: { id: "pin:" + id, host: accountHost(context) } },
      key: { id: keyId, host: accountHost(context) },
      author: mapAuthor(target.author, context),
      authorSubtitle: authorSubtitleOf(target.author),
      createdAt: isoFromTimestamp(target.created ?? target.created_time) ?? UNKNOWN_DATE,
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
      const detailHtml = detail.trim() ? cleanHtml(detail, true, { chinese }).trim() : "";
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
      createdAt: isoFromTimestamp(target.created ?? target.created_time ?? target.updated_time) ?? UNKNOWN_DATE,
      content: {
        format: "html",
        value: content
      },
      sourceLanguages: zhihuSourceLanguages(title, excerpt),
      media: imageMedia(text(target.thumbnail), "question:" + id + "-cover"),
      detailType: full ? "post" : "article",
      url: "https://www.zhihu.com/question/" + encodeURIComponent(id),
      repliesCount: answerCount,
      actions: readOnlyPostActions(void 0, answerCount)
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
      ) ?? UNKNOWN_DATE,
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
    const createdAt = isoFromTimestamp(entry.created_time ?? target.created_time ?? target.created) ?? UNKNOWN_DATE;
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
      target: post.target ?? (post.detailType === "article" ? { type: "article", key: post.key } : post.detailType === "post" ? { type: "post", key: post.key } : post.url ? { type: "link", url: post.url } : void 0)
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
    const content = cleanHtml(text(root.content) || text(root.excerpt), true, { chinese });
    const coverUrl = normalizeMediaUrl(text(root.image_url));
    const coverInBody = coverUrl !== void 0 && content.includes('<img src="' + escapeAttribute(coverUrl) + '"');
    const questionId = ref.kind === "answer" ? answerQuestionId(root) : void 0;
    const questionUrl = includeQuestionLink && questionId ? ZHIHU_ORIGIN + "/question/" + encodeURIComponent(questionId) : void 0;
    const answerCount = numberOrUndefined(asObject(root.question)?.answer_count);
    const questionLabel = chinese ? "\u67E5\u770B\u95EE\u9898" : "View question";
    const answerTotal = answerCount === void 0 ? "" : " \xB7 " + answerCount + (chinese ? " \u4E2A\u56DE\u7B54" : answerCount === 1 ? " answer" : " answers");
    const questionLink = questionUrl ? '<p><small><a href="' + questionUrl + '">' + questionLabel + "</a>" + answerTotal + "</small></p>" : "";
    const url = ref.kind === "answer" ? questionId ? "https://www.zhihu.com/question/" + encodeURIComponent(questionId) + "/answer/" + encodeURIComponent(ref.id) : "https://www.zhihu.com/answer/" + encodeURIComponent(ref.id) : "https://zhuanlan.zhihu.com/p/" + encodeURIComponent(ref.id);
    const createdAt = isoFromTimestamp(
      root.created_time ?? root.updated_time ?? root.created ?? root.updated
    ) ?? UNKNOWN_DATE;
    return {
      key,
      title,
      author: mapAuthor(root.author, context),
      createdAt,
      content: { format: "html", value: questionLink + content },
      url,
      coverUrl: coverInBody ? void 0 : coverUrl
    };
  }
  function mapPinDetail(pin, key, id, context) {
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const html = text(pin.content_html).trim();
    const main = html ? cleanHtml(html, true, { chinese }).trim() : "";
    const parts = main ? [main] : [];
    const images = /* @__PURE__ */ new Set();
    const links = /* @__PURE__ */ new Set();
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
      url: ZHIHU_ORIGIN + "/pin/" + id
    };
  }
  function extractCommentImages(rawHtml, id) {
    const media = [];
    const seen = /* @__PURE__ */ new Set();
    for (const [tag] of rawHtml.matchAll(/<(?:a|img)\b[^>]*>/gi)) {
      const cls = attribute(tag, "class");
      const isAnchorMedia = /^<a\b/i.test(tag) && /\bcomment_(?:img|gif|sticker)\b/i.test(cls);
      const isStickerImg = /^<img\b/i.test(tag) && /\bcomment_sticker\b/i.test(cls);
      if (!isAnchorMedia && !isStickerImg) continue;
      const raw = isAnchorMedia ? attribute(tag, "data-original") || attribute(tag, "href") : attribute(tag, "data-original") || attribute(tag, "data-actualsrc") || attribute(tag, "src");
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
    const strippedContent = media ? rawContent.replace(/<a\b[^>]*class=["'][^"']*\bcomment_(?:img|gif|sticker)\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, "").replace(/<img\b[^>]*class=["'][^"']*\bcomment_sticker\b[^"']*["'][^>]*>/gi, "") : rawContent;
    const chinese = context.locale.toLowerCase().startsWith("zh");
    const body = cleanHtml(strippedContent, false, { chinese });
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
      createdAt: isoFromTimestamp(comment.created_time) ?? UNKNOWN_DATE,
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
    const match = /^(answer(?:-detail)?|question-answer|article(?:-preview)?|pin(?:-preview)?|question):(\d+)$/.exec(id);
    if (!match) return void 0;
    const kind = match[1].replace(/-preview$/, "");
    return { kind: kind === "question-answer" || kind === "answer-detail" ? "answer" : kind, id: match[2] };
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
    if (title) parts.push("<b>" + replaceZhihuEmojiShortcodes(escapeHtml(title)) + "</b>");
    if (body && body !== title) {
      const paragraphs = body.split(/\n+/).map((line) => line.trim()).filter(Boolean);
      const characters = Array.from(paragraphs.slice(0, 2).join("\n"));
      const clipped = paragraphs.length > 2 || characters.length > PREVIEW_LENGTH;
      const preview = characters.slice(0, PREVIEW_LENGTH).join("").trimEnd();
      parts.push(replaceZhihuEmojiShortcodes(
        escapeHtml(clipped ? preview.replace(/[.。…]+$/, "") + "\u2026" : preview).replace(/\n/g, "<br/>")
      ));
    }
    return parts.join("<br/>") || " ";
  }
  function previewText(value) {
    return decodeEntities(value.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<img\b[^>]*>/gi, (tag) => {
      if (!isInlineIcon(tag)) return "";
      const alt = attribute(tag, "alt").trim();
      return alt ? escapeHtml(decodeEntities(alt)) : "";
    }).replace(/<br\s*\/?\s*>|<\/(?:p|div|li|blockquote|h[1-6]|tr)>/gi, "\n").replace(/<[^>]*>/g, "")).split(/\r?\n/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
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
  var SUPERSCRIPT_MAP = {
    "0": "\u2070",
    "1": "\xB9",
    "2": "\xB2",
    "3": "\xB3",
    "4": "\u2074",
    "5": "\u2075",
    "6": "\u2076",
    "7": "\u2077",
    "8": "\u2078",
    "9": "\u2079",
    "+": "\u207A",
    "-": "\u207B",
    "(": "\u207D",
    ")": "\u207E"
  };
  var SUBSCRIPT_MAP = {
    "0": "\u2080",
    "1": "\u2081",
    "2": "\u2082",
    "3": "\u2083",
    "4": "\u2084",
    "5": "\u2085",
    "6": "\u2086",
    "7": "\u2087",
    "8": "\u2088",
    "9": "\u2089",
    "+": "\u208A",
    "-": "\u208B",
    "(": "\u208D",
    ")": "\u208E"
  };
  function mapUnicodeScript(raw, table) {
    const textValue = decodeEntities(raw).trim();
    if (!textValue) return void 0;
    let result = "";
    for (const ch of textValue) {
      const mapped = table[ch];
      if (!mapped) return void 0;
      result += mapped;
    }
    return result;
  }
  function extractMathTex(tag, fallback = "") {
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
      }
    }
    return stripTags(fallback).trim();
  }
  function formatCodeBlock(innerHtml) {
    const plain = decodeEntities(
      innerHtml.replace(/<br\s*\/?\s*>/gi, "\n").replace(/<[^>]*>/g, "")
    ).replace(/\r\n?/g, "\n").replace(/^\n/, "").replace(/\n$/, "");
    if (!plain.trim()) return "";
    const formatted = plain.split("\n").map((line) => escapeHtml(line.replace(/\t/g, "  ")).replace(/^ +/, (spaces) => "&nbsp;".repeat(spaces.length))).join("<br/>");
    return "<blockquote><code>" + formatted + "</code></blockquote>";
  }
  function convertOrderedLists(html) {
    const innerOl = /<ol\b([^>]*)>((?:(?!<ol\b|<\/ol>)[\s\S])*)<\/ol>/gi;
    let current = html;
    for (let pass = 0; pass < 16; pass += 1) {
      let changed = false;
      current = current.replace(innerOl, (_match, attrs, body) => {
        changed = true;
        const startAttr = Number.parseInt(attribute(attrs, "start"), 10);
        let index = Number.isInteger(startAttr) && startAttr > 0 ? startAttr : 1;
        const isReferenceList = /\bReferenceList\b/i.test(attribute(attrs, "class"));
        const items = [];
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
  function convertTables(html) {
    return html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_match, tableBody) => {
      const rows = [];
      for (const rowMatch of tableBody.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
        const cells = [];
        for (const cellMatch of rowMatch[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
          const content = cellMatch[2].replace(/<\/(?:p|div)>/gi, " ").replace(/<(?:p|div)\b[^>]*>/gi, "").replace(/\s+/g, " ").trim();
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
  function cleanHtml(value, blockImages = false, options = {}) {
    const chinese = options.chinese ?? true;
    let html = value.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "").replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");
    const protectedBlocks = [];
    const stashProtected = (markup) => {
      const token = "\0ZHIHU_PROTECTED_" + protectedBlocks.length + "\0";
      protectedBlocks.push(markup);
      return token;
    };
    html = html.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_match, inner) => {
      const formatted = formatCodeBlock(inner);
      return formatted ? stashProtected(formatted) : "";
    });
    html = html.replace(
      /<span\b([^>]*\bclass\s*=\s*(?:"[^"]*\bztext-math\b[^"]*"|'[^']*\bztext-math\b[^']*')[^>]*)>([\s\S]*?)<\/span>/gi,
      (_match, attrs, inner) => {
        const tex = extractMathTex("<span " + attrs + ">", inner);
        if (!tex) return "";
        const isBlock = attribute(attrs, "data-eeimg") === "2";
        const markup = isBlock ? "<blockquote><code>" + escapeHtml(tex) + "</code></blockquote>" : "<code>" + escapeHtml(tex) + "</code>";
        return stashProtected(markup);
      }
    );
    html = html.replace(/<img\b[^>]*\beeimg\s*=\s*(?:"(\w+)"|'(\w+)'|(\w+))[^>]*>/gi, (tag, d, s, u) => {
      const tex = extractMathTex(tag);
      if (!tex) return "";
      const isBlock = (d ?? s ?? u) === "2";
      const markup = isBlock ? "<blockquote><code>" + escapeHtml(tex) + "</code></blockquote>" : "<code>" + escapeHtml(tex) + "</code>";
      return stashProtected(markup);
    });
    const references = [];
    const seenReferences = /* @__PURE__ */ new Set();
    const hasNativeReferenceList = /\bReferenceList\b/i.test(html);
    html = html.replace(/<sup\b([^>]*)>([\s\S]*?)<\/sup>/gi, (_match, attrs, inner) => {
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
        return url ? '<small><a href="' + escapeAttribute(url) + '">' + badge + "</a></small>" : "<small>" + badge + "</small>";
      }
      if (!/<[^>]*>/.test(inner)) {
        const unicode = mapUnicodeScript(inner, SUPERSCRIPT_MAP);
        if (unicode) return unicode;
      }
      const trimmed = inner.trim();
      return trimmed ? "<small>" + trimmed + "</small>" : "";
    });
    html = html.replace(/<sub\b[^>]*>([\s\S]*?)<\/sub>/gi, (_match, inner) => {
      if (!/<[^>]*>/.test(inner)) {
        const unicode = mapUnicodeScript(inner, SUBSCRIPT_MAP);
        if (unicode) return unicode;
      }
      const trimmed = inner.trim();
      return trimmed ? "<small>" + trimmed + "</small>" : "";
    });
    html = html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (original, attrs, inner) => {
      const isLinkCard = attribute(attrs, "data-draft-type").toLowerCase() === "link-card" || /\blink-card\b/i.test(attribute(attrs, "class"));
      if (!isLinkCard) return original;
      const url = sanitizeZhihuHref(attribute(attrs, "href"));
      const label = stripTags(inner).trim() || decodeEntities(attribute(attrs, "data-text")).trim() || url || "";
      if (!url) return label ? escapeHtml(label) : "";
      const anchor = '<a href="' + escapeAttribute(url) + '">' + escapeHtml(label || url) + "</a>";
      return blockImages ? "<blockquote><p>" + anchor + "</p></blockquote>" : anchor;
    });
    html = convertOrderedLists(html);
    html = convertTables(html);
    html = html.replace(/<hr\b[^>]*\/?>/gi, "<center><small>\u2014\u2014\u2014</small></center>");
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
    html = replaceZhihuEmojiShortcodes(html);
    if (blockImages && references.length > 0 && !hasNativeReferenceList) {
      const heading = chinese ? "\u53C2\u8003" : "References";
      const refLines = references.map((item) => {
        const prefix = escapeHtml(item.numero) + ". ";
        if (item.url && item.text) {
          return "<p><small>" + prefix + '<a href="' + escapeAttribute(item.url) + '">' + escapeHtml(item.text) + "</a></small></p>";
        }
        if (item.url) {
          return "<p><small>" + prefix + '<a href="' + escapeAttribute(item.url) + '">' + escapeHtml(item.url) + "</a></small></p>";
        }
        return "<p><small>" + prefix + escapeHtml(item.text) + "</small></p>";
      });
      html += "<center><small>\u2014\u2014\u2014</small></center><p><b>" + heading + "</b></p><blockquote>" + refLines.join("") + "</blockquote>";
    }
    for (let index = 0; index < protectedBlocks.length; index += 1) {
      html = html.replace("\0ZHIHU_PROTECTED_" + index + "\0", () => protectedBlocks[index]);
    }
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
    return /(?:^|[\s_-])(?:emoji|emoticon|sticker)(?:$|[\s_-])/i.test(attribute(tag, "class")) || Boolean(attribute(tag, "eeimg"));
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
    return decodeEntities(
      value.replace(/<emoji\b[^>]*>/gi, (tag) => {
        const alt = attribute(tag, "alt").trim();
        return alt ? " " + alt + " " : " ";
      }).replace(/<img\b[^>]*>/gi, (tag) => {
        if (!isInlineIcon(tag)) return " ";
        const alt = attribute(tag, "alt").trim();
        return alt ? " " + alt + " " : " ";
      }).replace(/<[^>]*>/g, " ")
    ).replace(/\s+/g, " ");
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
