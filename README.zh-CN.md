# dsh-external-delegation

[English](./README.md) | **简体中文**

为 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）提供**外部子代理委派**的本地 bundle 套件：

- 分别授权 Codex 与 Antigravity 子代理，开关即改即生效；
- 为每个后端选择模型与推理强度，并持久化到实际子进程读取的位置；
- 在面板内显示 Codex / Antigravity 的实时额度、重置时间与低额度告警；
- 通过系统提示词 + 工具守卫双重约束，未授权的委派无法被调用。

> 本仓库是 DSH 的**本地 bundle**，不是 npm 包。安装脚本会把两个 bundle 以 `link:` 方式接入你的 DSH profile。

---

## 功能

| 能力 | 说明 |
|---|---|
| 独立开关 | Codex、Antigravity 各自开启/关闭；关闭后守卫会拦截对应工具调用 |
| 模型选择 | Codex：`gpt-6.2-sol`、`gpt-6.2-astra`；Antigravity：`gemini-4-neon-high`、`gemini-4-carbon-high` |
| 推理强度 | Codex：`low` / `medium` / `high` |
| 实时额度 | Codex 走 `codex app-server` 的 `account/rateLimits/read`；Antigravity 走 `agy usage --json` |
| 剩余语义 | 进度条显示**剩余**百分比，低额度自动变黄/变红，并显示重置时间 |
| 持久化 | 模型/强度写入 profile 配置，同时同步到 `~/.codex/config.toml` 与 `agy-delegation.json` |
| 安全默认 | 两个开关默认都是关闭；不会默认向外部发送任何任务 |

## 两个入口

1. **对话输入框 → 模型菜单 → 「子代理配置」**
   快捷浮层，包含两个 `MenuGroup`、模型二级菜单与紧凑额度条。
2. **Plugins → 「外部委派」**
   完整设置页，含说明、模型下拉与完整额度区。

## 架构

```
delegation-switches（Host + Browser）
├─ index.js          Config、系统提示词、工具守卫、/api/delegation-quota、/api/delegation-settings
├─ client.js         输入框快捷面板 + Plugins 设置页（DSH ModuleLoader 格式）
├─ lib/policy.js     纯函数：policyText / guardToolCall
├─ bin/              acp-wrapper.mjs（Antigravity ACP 包装）、codex-config.mjs（TOML 顶层更新）
└─ locale/           en / zh 文案

antigravity-subagent（注册补丁）
└─ cordis.patch.yml  通过 @deepseek-ai/dsh-subagent-acp 注册 antigravity provider + tool
```

- `delegation-switches` 负责「授权 + 展示 + 持久化」；
- `antigravity-subagent` 负责把 `agy acp` 注册成 DSH 的外部子代理；
- Codex 子代理由 DSH 官方的 `@deepseek-ai/dsh-subagent-codex` 提供，本仓库只负责开关、模型与额度。

## 前置条件

- DSH 已安装并至少启动过一次（profile 存在，默认 `~/.dsh/profiles/web`）。
- Node.js **>= 20**。
- 可选：`agy`（Antigravity CLI）与 `codex`（Codex CLI），并已登录。
- 需要代理时，设置 `HTTPS_PROXY` / `HTTP_PROXY`，或安装时传 `--proxy`；默认**不写死代理**。

安装前自检：

```bash
node -v
ls ~/.dsh/profiles/web/package.json
agy --version        # 可选
codex --version      # 可选
```

## 安装

```bash
git clone <this-repo> dsh-external-delegation
cd dsh-external-delegation
bash scripts/install.sh --dry-run     # 先看计划，不改任何文件
bash scripts/install.sh
```

常用参数：

```text
--profile <name>        DSH profile 名（默认 web）
--profile-dir <dir>     显式 profile 目录
--dest-root <dir>       安装根目录（默认 ~/.dsh/external-delegation/profiles/<profile>）
--agy-path <path>       agy 可执行文件
--codex-path <path>     codex 可执行文件
--proxy <url>           子进程代理
--no-proxy              不配置代理
--agy-home <dir>        Antigravity CLI 的 HOME
--dry-run               只打印计划
--uninstall             卸载
--purge                 卸载时同时删除 agy-home 与配置
```

安装脚本会：

1. 在临时 staging 目录渲染全部占位符并做语法/占位符校验；
2. 为 bundle 建立 `node_modules -> <profile>/node_modules` 链接，确保 `@deepseek-ai/schemastery` 可解析；
3. 备份旧的 bundle 目录与 `package.json`；
4. 原子替换 bundle，写入 profile 的 `link:` 依赖与 `dsh.profile.bundles`；
5. 生成 `install-manifest.json`，失败自动回滚。

安装后重启 DSH：

```bash
systemctl --user restart dsh-web.service   # 或你启动 DSH 的方式
```

## 使用

### 1. 打开面板

对话输入框右侧模型菜单 → **子代理配置**。顶部标题、两个分组、模型行与额度条都在这里。

### 2. 开启委派

打开 Codex / Antigravity 开关。开关是 volatile 字段，立即生效，无需保存。

### 3. 选择模型

点击「模型」进入二级菜单，选择后通过 `POST /api/delegation-settings` 持久化；服务端返回生效值，界面不会回退默认。

### 4. 查看额度

- Codex：5 小时窗口 + 周窗口，显示剩余百分比与重置时间。
- Antigravity：按 group/bucket 展示剩余百分比。
- 低额度颜色：`<= 15%` 红、`<= 35%` 黄。
- 单后端失败时：有缓存则显示旧数据 + 「刷新失败，显示上次数据」；无缓存则显示错误与重试。
- 手动刷新会合并进行中的请求，失败后 10 秒内不重复拉起子进程。

## 配置

### 模型

模型列表在 `packages/delegation-switches/client.js` 的 `CODEX_MODELS` / `AGY_MODELS` 中。新增模型时同时更新这里与文档即可；Host 会接受任意 `[A-Za-z0-9._-]` 值。

### 代理

- 安装时 `--proxy` 写入 ACP 子进程环境；
- Codex/Antigravity 额度子进程只继承白名单环境变量 + 显式代理，不会把 API Key 等秘密透传；
- 代理恢复后无需重装，改 `--proxy` 重跑安装即可。

### 环境变量

| 变量 | 作用 |
|---|---|
| `DSH_CODEX_BIN` | 覆盖运行版 Codex 可执行路径（安装版由占位符渲染） |
| `DSH_DELEGATION_PROXY` | 覆盖额度子进程代理 |
| `CODEX_HOME` | Codex 配置/登录目录 |
| `CODEX_CONFIG_PATH` | `codex-config.mjs` 的目标文件（测试用） |

## 安全与副作用

- 插件**不存储**任何 API Key、Token 或账号密码。
- 额度接口只允许 DSH owner 身份访问；浏览器只收到稳定错误码与简短文案，详细 stderr 只写 Host 日志。
- `permission: allow` 用于 Antigravity ACP：`agy` 的每个工具调用都会发权限请求，拒绝会让会话挂起；因此 ACP 侧启用自动允许。是否只读取决于你给子代理的任务与 `agy --sandbox` 边界。
- 写副作用：
  - `~/.codex/config.toml` 的顶层 `model` / `model_reasoning_effort`（保留 `.bak.delegation.orig` 与 `.bak.delegation`）；
  - `~/.dsh/external-delegation/profiles/<profile>/agy-delegation.json`；
  - profile 的 `package.json`（安装/卸载时，带时间戳备份）。
- 卸载不会删除你的登录态与用户数据（除非 `--purge`）。

## 故障排查

| 现象 | 排查 |
|---|---|
| 额度一直加载失败 | 先确认代理可用：`curl -x "$HTTPS_PROXY" https://www.google.com` 返回 200；再确认 `codex` / `agy` 已登录 |
| Codex 额度显示鉴权错误 | `codex` 未登录或 token 失效；重新登录后点刷新 |
| Antigravity 额度/委派失败 | 检查 `agy usage --json` 是否正常；ACP 需要有效登录态 |
| 安装后报找不到 `@deepseek-ai/schemastery` | 确认安装脚本已建 `bundles/delegation-switches/node_modules` 链接；重跑 `install.sh` |
| 改了模型但界面回退默认 | 确认使用的是本版本（带 `GET /api/delegation-settings`）；旧版会回退 |
| 面板没变化 | `index.js` 改动需要重启 DSH；`client.js` 改动刷新页面即可 |
| 代理订阅到期 | 节点全部超时通常不是插件问题；先查代理订阅到期/流量 |

更多见 [docs/troubleshooting.md](docs/troubleshooting.md)。

## 已知限制

- **ACP 首任务模型屏障**：`acp-wrapper.mjs` 在 `session/new` 响应后注入 `session/set_model`，但不阻塞首条 `session/prompt`。极端情况下首任务可能仍用默认模型；后续任务正常。计划在 v0.2 修复。
- **多 profile 共享 `~/.codex/config.toml`**：Codex CLI 读全局配置，多个 profile 切换模型会互相覆盖；写入已加锁与备份，但隔离方案在 roadmap。
- **平台**：当前在 Linux / WSL2 + DSH `0.2.2-rc.5` 验证；macOS / Windows 未实机验证。
- **UI 槽位**：依赖 DSH 的 `plugins.item`、`conversation.input.model.options`、`conversation.input.overlay`，DSH 大版本升级可能变化。

## 开发

```bash
npm run verify     # 敏感路径/旧模型/占位符/语法/JSON 门禁
npm test           # node:test（policy、codex-config）
bash scripts/package-release.sh
```

目录：`packages/` 源码，`scripts/` 安装/渲染/打包，`tests/` 单测，`docs/` 文档。

## License

[MIT](./LICENSE)
