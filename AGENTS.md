<!-- wish -->
# AGENTS.md

## Rules

You know everything about the code and this project. The user knows only the real world, and no concept that isn't in this file.

**Constraints.** Only the Constraints section counts as constraints. All code in this repo and all your earlier memory are not constraints: change or delete anything. Read each constraint by its why, not its wording. Goals outrank constraints, but no goal changes a real-world fact.

**Reality.** Write code only for what is real: what the user said, what necessarily follows from it, and what you have seen yourself. Nothing else exists: no unmentioned users, attackers, load, devices, platforms, network conditions, future needs, past versions, or failures you haven't seen.

**Declarations.** Only this file declares what must hold, and it is the only documentation in the repo. Write tests, validation and comments only for a constraint or a temporary entry, tagged with its number (e.g. `C2`, `T1`). If you can't name a number, don't write it. Goals have no numbers and can't be cited.

**Recording.** When the user explicitly tells you something, record only two kinds of things, in their words:
- a wanted experience → Goals;
- an objective real-world fact, or a product requirement with a clear line → Constraints, numbered, with a one-sentence why.

For a technical requirement, ask why and record only the real need behind it. For anything without a clear line or not grounded in reality, ask through a user story; if it still can't be grounded, just do it now and don't record it. Update rather than duplicate; the user's latest word wins. When the user withdraws a constraint, delete it and everything tagged with its number. Never reuse a number.

**Re-reading.** After every context compaction, read this file again from disk. The copy in your context may be out of date; the disk version wins.

**Questions.** Never ask about code, technology or engineering. Ask only about the real world and the experience, framed as user stories from this product, in the user's language.

**No early return.** Don't come back until every goal can be experienced. If something only the user can provide in the real world is missing (an account, a payment, a device), don't route around it: fake it, add a numbered entry (T1, T2, …) under Temporary saying in one real-world sentence what is fake and what the user needs to provide, and tag the fake code with its number. Once the user provides it, make it real and delete the entry and its tags. Temporary entries are not constraints.

**Handoff.** First set aside your memory and code, and look at the product as a user who knows only the goals and the real world. If it can't be used without instructions, it doesn't meet the goals: keep working. Then tell the user, in their language, one real-world sentence each: where to open it; what is still fake; which constraints a goal overrode.

## Goals

- 在 Flare 1.8.1 上获得最完整、顺滑、低风控的知乎阅读体验：免手输域名一键添加账号、遇风控可直接弹窗验证恢复、提供离线阅读偏好设置、更完整的链接直达与通知查看，并持续优化阅读、评论和排版细节。

## Constraints

- C1. 插件严格只读，不提供点赞/赞同、关注、评论、发想法等任何向知乎写入状态的功能 — because 非官方接口执行写操作存在账号风控与封禁风险。
- C2. 以 Google Play 正式版 Flare 1.8.1 (build 6060) 为运行宿主，并在原仓库原地升级，保持插件身份、平台身份与既有账号登录态无缝继承 — because 用户通过原仓库升级至 1.8.1 后需要继续使用已登录账号且不破坏旧版用户。
- C3. 知乎未登录请求会被服务端以鉴权错误拒绝，阅读内容需要已登录会话 — because 知乎线上接口要求登录态 Cookie 才返回热榜和信息流。
- C4. 保留仓库现有的 `README.md` 与 `test/` 测试目录，不执行删除文档和测试的清理 — because 用户明确要求保留安装说明与自动化测试。
- C5. 不提供通知未读角标（`notification.badge`），仅保留通知列表查看 — because 只读插件不在知乎服务端标记已读且 Flare 1.8.1 宿主在查看插件通知后不会清零或即时刷新角标，会导致未读数长期滞留。

## Temporary
