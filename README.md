# 知乎 Flare 插件

给 [Flare](https://github.com/flaresocialapp/Flare) 1.8.1+ 用的知乎只读适配器，基于 Host Plugin API v2（`flare-plugin-sdk@0.1.0-beta.13`）。

> **安全说明**：本插件为**严格只读**版本，不包含赞同、关注、评论、发布想法等任何向知乎写入状态的操作，以降低非官方接口触发账号风控或封禁的风险。

## 功能

| Flare 能力 | 实现 |
| --- | --- |
| 单站一键选择 | `recommendedOrigins` + `allowCustomOrigin: false`，添加账号直接点选知乎，无需手输域名 |
| `session-challenge` | 遇到知乎 403 / 风控验证拦截时弹出内置 WebView 完成验证并自动恢复会话 |
| `settings` + `storage` | 原生离线设置页（更多 → 设置）：隐藏盐选/付费内容、隐藏视频卡片、关键词屏蔽、默认排序、楼中楼预览开关 |
| `timeline` | 推荐、热榜、关注动态、个人收藏夹内容流 |
| `tab-catalog` | 在「添加标签页」选择自己的知乎收藏夹并浏览 |
| `article` / `post` | 原生阅读回答、专栏文章、想法和问题详情；支持问题回答与评论/楼中楼排序切换（`contextTabs` / `contextPage`）；支持知乎内置表情短代码、评论贴纸、引用角标与文末参考资料、有序列表、代码块、表格、公式和分割线排版 |
| `notification` | 查看近期通知（`page`），已知目标可站内直达 |
| `search` | 综合搜索、找人、热搜词、发现页热榜与作者 |
| `profile` | 用户资料、回答/文章/想法、关注与粉丝列表 |
| Deep Links | 站内直达 `/people/{handle}`、`/question/{id}`、`/question/{qid}/answer/{aid}`、`/answer/{id}`、`/pin/{id}` |

登录使用 `WebCookie`：在 Flare 内置浏览器打开知乎并登录，Host 收集 `z_c0`、`d_c0` 等 Cookie 并同步真实 WebView `User-Agent`，随后调用 `/api/v4/me` 校验身份。运行期间自动回写服务端响应刷新的会话 Cookie。

## 阅读与查找

评论预览默认自动补全，每页最多补取 4 组，优先补齐只有一条回复的评论。轻量预览只使用随主评论返回的回复，关闭预览仍能展开讨论。已有预览开关会沿用原选择。搜索结果默认应用屏蔽关键词、付费和视频过滤，可在设置中关闭搜索过滤。

在设置的「收藏夹内查找」填入关键词后刷新收藏夹，清空恢复全部。也可以在帖子搜索中输入 `收藏:456 关键词`，其中 456 为收藏夹 ID。按已加载条目的标题和摘要匹配，每次最多连续检查三批。

## 安装

### 从 GitHub 安装（Flare 1.8.1+）

在 Flare 的插件管理里填入本仓库地址并点击 **Install**，确认权限后进入添加账号页，直接选择「知乎」走浏览器登录即可。

- 仍停留在 **Flare 1.8.0** 的已安装用户：检查更新时会自动保留现有 v1 插件不受影响；升级到 1.8.1+ 后原地更新即可无缝保留已登录账号。
- 仍停留在 **Flare 1.8.0** 的新安装用户：请从 GitHub Releases 下载最后一个 v1 归档 `.fpp` 手动导入。

插件需要 `mediaNetwork` 权限，用于加载知乎头像、封面和正文图片（`pic*.zhimg.com` 等 CDN）。

### 本地开发

Flare Desktop：设置 → 插件 → 右上角菜单 → **Plugin development**，选择本目录（含 `manifest.json`、`plugin.js`、`assets/`、`locales/`、`settings/`）。

```sh
npm install
npm run dev      # 监听 src/plugin.ts，重建根目录 plugin.js
npm run check    # TypeScript 类型检查
npm run build    # 类型检查 + 构建
npm test         # mock Host 的接口/映射测试
npm run package  # 生成 plugin.fpp
```

## 实现说明

- 所有请求均走 `https://www.zhihu.com` 的只读 GET 接口，不发送任何写操作请求。
- 知乎 Web 接口需要 `x-zse-93` 和 `x-zse-96` 签名；签名使用 Flare 原生 `flare.crypto.md5` + SM4-like 加密，输入为 `101_3_3.0 + 请求路径（含查询串）+ d_c0`。
- 请求优先沿用登录/验证时的真实 WebView `User-Agent`，并通过 `Set-Cookie` 响应头乐观锁同步更新会话 Cookie。
- 离线设置页位于 `settings/`，不依赖任何外部脚本或网络资源，通过 `flare.storage`（`options` 命名空间）持久化偏好。
- 已知限制：知乎 Web 接口属于非官方适配，未登录态会被服务端拒绝；风控策略或签名算法变更可能导致请求失败。
