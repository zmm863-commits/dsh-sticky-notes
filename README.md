# dsh-sticky-notes 📝

[English](#english) | [中文](#中文)

---

## English

Sticky notes plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). Jot things down right inside DSH — colored labels, pinning, timed reminders, and note-level PINs.

### Screenshots

| Sticky notes panel | Reminder bell |
| --- | --- |
| ![Sticky notes panel](screenshots/panel.png) | ![Reminder bell](screenshots/reminder.png) |

| Unlock dialog | Notes warehouse (Settings) |
| --- | --- |
| ![Unlock dialog](screenshots/unlock.png) | ![Notes warehouse](screenshots/settings.png) |

### Features

- 🎨 **Three color labels** — red **Urgent** (auto-opens a reminder picker after adding), blue **Normal**, yellow **Important** (auto-opens PIN setup after adding).
- ⏰ **Timed reminders** — pick a time in local time. Reminders are stored with the note, survive a DSH restart, and any reminder missed while DSH was offline is delivered on the next start. A white-screen bell dialog with sound fires at the chosen time.
- 🔒 **Per-note 3-digit PIN** — a locked note's content and PIN are never sent by `list`. The PIN is verified on the Host before unlocking, and editing/deleting a locked note requires the unlocked PIN. PINs can be set, changed and removed from the edit form.
- 🏪 **Notes warehouse** — all notes are also available under **Settings → 📝 Sticky notes**, behind a browser-side 3-digit warehouse PIN (stored in `localStorage`).
- 📌 **Pin to top** and delete with a two-step confirmation.
- 🖱️ **Draggable popup** — position is remembered, clamped to the viewport on restore/resize, and touch-dragging works.
- 🌗 **Follows the DSH theme** — surfaces, borders, text and buttons use `--dsw-alias-*` tokens.
- 🌐 **Chinese + English UI** — routed through the DSH Client locale service; switches live with the DSH language setting.

### Install

Requires DSH `^0.4.0-rc.2` (v1.1.1 targets DSH 0.4.0-rc.2; the removed `@deepseek-ai/dsh-client-runtime` is no longer referenced).

```sh
dsh plugin --profile web add dsh-sticky-notes
```

Then refresh the browser page. If you are upgrading from 1.0.x, **restart DSH once**: older releases registered an unauthenticated route that they could not dispose on unload (the new version shadows it with a `410 Gone` exact route until the restart).

### Usage

1. Click the 📝 button in the composer tool row (left side, next to the + button).
2. Type a note and press Enter or click **Add**.
3. Pick a color:
   - 🔴 Red → a reminder-time dialog opens (default: 5 minutes from now).
   - 🟡 Yellow → a 3-digit PIN dialog opens (two-step confirmation). Cancel leaves the note unlocked.
4. Hover a note to pin 📌, edit ✏️ or delete 🗑. In the edit form you can set a reminder time (or clear it) and set/change/remove the PIN.
5. Locked notes show `•••••`; click to enter the PIN. Unlocking lasts for the current page session only.
6. View all notes in **Settings → 📝 Sticky notes** (the account menu → Settings).

### Privacy and limitations

- The 3-digit PIN is a **lightweight privacy gate**, not encryption. The note body is stored as plain text in `$DSH_HOME/paopaocat-notes.json` (file mode `0600`). Do not use it for secrets that matter.
- The warehouse PIN only hides the Settings list in the browser; it is stored in `localStorage` and is not an authentication boundary.
- Since 1.1.0 all data access goes through the DSH authenticated `/api` channel (`api/sticky-notes`), so other devices on the network cannot read notes without a valid DSH browser session. The old unauthenticated endpoint `/api/paopaocat-notes` is retired and answers `410 Gone`.
- Reminder dialogs for PIN-protected notes never show the note's content — only that an encrypted note is due.

### Architecture

- **Host**:
  - `lib/store.js` — data layer: validation, PIN checks, reminder state, legacy-data migration, atomic writes (temp file + rename), corrupt-file preservation. Data file: `$DSH_HOME/paopaocat-notes.json`.
  - `lib/index.js` — wiring: registers the authenticated Fetch route through `ctx.connection.fetch` (`/api/sticky-notes`, `POST`) and a 5-second reminder tick. Resources are owned by `ctx.effect`, so plugin unload/HMR cleans up correctly.
- **Client**: `lib/client.js` — a `__ModuleLoader__` bundle registering `conversation.input.left` (📝 button), `shell.overlay` (popup + reminder bell) and `settings.section` (notes warehouse). It renders only inside slots (no `document.body` appending, no second React root), registers its dictionary with `ctx.locale`, and loads CSS from theme tokens.
- **Data compatibility**: records from 1.0.x load unchanged; new fields (`reminderAcked`, `pinSetAt`) are derived on load. `reminderFired` reminders from old data are treated as already acknowledged to avoid replaying old alerts.

### Development and testing

```sh
npm test    # node:test — store logic + Host HTTP mapping (15 tests)
```

Manual browser verification was done against a running DSH Web profile (Chromium via CDP): create/edit/delete, reminder flow (including an Asia/Hong_Kong local-time regression), PIN set/unlock/wrong-PIN, reminder bell + acknowledgement, and Settings → warehouse gate. The screenshots were taken in the dark theme; the light theme uses the same `--dsw-alias-*` tokens but was not separately screenshot-verified. Screenshots use demo notes only.

### License

MIT

---

## 中文

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的便签插件。随时记录，打开即用。

### 截图

| 便签面板 | 定时提醒铃铛 |
| --- | --- |
| ![便签面板](screenshots/panel.png) | ![定时提醒](screenshots/reminder.png) |

| 解锁弹窗 | 便签库房（设置页） |
| --- | --- |
| ![解锁弹窗](screenshots/unlock.png) | ![便签库房](screenshots/settings.png) |

### 功能特点

- 🎨 **三种彩色标签** — 红色**急**（添加后自动弹出提醒时间选择器）、蓝色**常**、黄色**重**（添加后自动弹出密码设置）。
- ⏰ **定时提醒** — 按本地时间选择提醒时刻。提醒随便签一起保存，DSH 重启不丢；离线期间错过的提醒会在下次启动后补弹。到点弹出全屏铃铛并播放提示音。
- 🔒 **单条便签三位密码** — 锁定便签的内容和密码不会出现在 `list` 响应里；密码在 Host 端校验通过后才解锁；编辑/删除锁定便签也需要已解锁的密码。编辑表单里可以设置、修改、移除密码。
- 🏪 **便签库房** — **设置 → 📝 泡泡猫的即时便签** 查看全部便签，进入前需要浏览器端的库房三位密码（保存在 `localStorage`）。
- 📌 **置顶**、删除二次确认。
- 🖱️ **可拖拽弹窗** — 记住位置；恢复位置和窗口缩放时自动夹在视口内；支持触屏拖动。
- 🌗 **跟随 DSH 主题** — 面底色、边框、文字、按钮都使用 `--dsw-alias-*` 主题变量。
- 🌐 **中英双语界面** — 走 DSH Client locale 服务，跟随 DSH 语言设置实时切换。

### 安装

需要 DSH `^0.4.0-rc.2`（v1.1.1 适配 DSH 0.4.0-rc.2，不再引用已移除的 `@deepseek-ai/dsh-client-runtime`）。

```sh
dsh plugin --profile web add dsh-sticky-notes
```

安装后刷新浏览器页面即可。**从 1.0.x 升级请重启一次 DSH**：旧版本直接注册了免鉴权接口，且卸载时无法注销；新版本会在重启前用一条精确匹配的 `410 Gone` 路由遮住旧接口。

### 使用方法

1. 点击对话框工具栏左侧的 📝 按钮
2. 输入内容，按回车或点击“添加”
3. 选择颜色：
   - 🔴 红色 → 自动弹出提醒时间选择器（默认 5 分钟后）
   - 🟡 黄色 → 自动弹出三位数字密码设置（两步确认）；取消则这条便签不加锁
4. 鼠标悬停便签可置顶 📌、编辑 ✏️、删除 🗑。编辑表单里可以设置/清除提醒时间，也可以设置/修改/移除密码
5. 锁定便签显示 `•••••`，点击后输入密码解锁；解锁只在当前页面会话内有效
6. 在 **设置 → 📝 泡泡猫的即时便签**（账号菜单 → 设置）查看全部便签

### 隐私与限制

- 三位密码是**轻量隐私遮挡**，不是加密。便签内容以明文保存在 `$DSH_HOME/paopaocat-notes.json`（文件权限 `0600`），不要用来存真正重要的机密。
- 库房密码只在浏览器端隐藏设置页列表，存在 `localStorage` 里，不构成鉴权边界。
- 1.1.0 起所有数据读写都走 DSH 的鉴权 `/api` 通道（`api/sticky-notes`），局域网内其他设备没有有效 DSH 浏览器会话就无法读取便签。旧的免鉴权接口 `/api/paopaocat-notes` 已停用并返回 `410 Gone`。
- 有密码的便签触发提醒时，提醒弹窗不会显示内容，只提示有一条加密便签到点了。

### 技术架构

- **Host 端**：
  - `lib/store.js` — 数据层：输入校验、密码校验、提醒状态、旧数据迁移、原子写（临时文件 + rename）、损坏文件保留。数据文件：`$DSH_HOME/paopaocat-notes.json`。
  - `lib/index.js` — 接线：通过 `ctx.connection.fetch` 注册鉴权 Fetch 路由（`/api/sticky-notes`，`POST`）和 5 秒提醒轮询。资源由 `ctx.effect` 管理，插件卸载/HMR 时能正确清理。
- **Client 端**：`lib/client.js` — `__ModuleLoader__` bundle，注册 `conversation.input.left`（📝 按钮）、`shell.overlay`（弹窗 + 提醒铃铛）和 `settings.section`（便签库房）。只在 slot 内渲染（不向 `document.body` 追加节点、不创建第二个 React root），字典通过 `ctx.locale` 注册，样式使用主题变量。
- **数据兼容**：1.0.x 的数据可直接读取；新增字段（`reminderAcked`、`pinSetAt`）在读取时推导。旧数据里已触发的提醒按“已确认”处理，避免升级后重放旧提醒。

### 开发与测试

```sh
npm test    # node:test — 数据层 + Host HTTP 映射（15 项）
```

已在运行中的 DSH Web profile 上用 Chromium/CDP 做过人工浏览器验证：新建/编辑/删除、提醒流程（含 Asia/Hong_Kong 本地时区回归）、密码设置/解锁/错误密码、提醒铃铛与确认、设置页库房入口。截图在深色主题下拍摄；浅色主题使用同一套 `--dsw-alias-*` 变量，但未单独截图验证。截图全部使用演示便签。

### 许可证

MIT
