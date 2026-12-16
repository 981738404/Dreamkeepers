# Dreamkeepers

## V0.6 万界近景

克隆后在项目根目录执行 `python3 -m http.server 8080 --bind 127.0.0.1`，访问 [本地游戏](http://127.0.0.1:8080/game/)。下方离线文件及录屏链接需按本文步骤在本地生成。

[打开离线游戏](dist/Dreamkeepers-V0.6.html) · [Web ZIP](dist/Dreamkeepers-V0.6-Web.zip) · [设定与运行画面对照](dist/Dreamkeepers-V0.6-Review.html) · [近景录像](artifacts/v06/closeup.webm)

十关均支持 WebGL2。新局从石堡余晖开始。拖动商店守卫到亮起的加号，点击开始。镜头自动跟拍，使用滚轮、双指或加减按钮调整到 0.8–6 倍，拖动空地平移，双击定位。点击倍率或小地图回全景。「大屏」收起商店等面板，按 Esc 或点「退出大屏」恢复。顶部「模型展台」暂停推进战斗，支持拖动旋转、动作预览和守卫升星展示。共有 19 个守卫造型和 16 个敌人造型。十关的首位速射守卫和普通敌人均已区分，部分其他职业共用模型。

当前版本按以下顺序重建。离线 HTML 已包含模型，Web 版请通过 HTTP/HTTPS 访问。测试使用本地 Chrome，另可指定 CHROME_PATH，录屏需要 Playwright FFmpeg。截图和 WebM 在 artifacts/v06，构建产物在 dist，均未纳入 Git。

```sh
node tools/actors.mjs
/usr/bin/python3 tools/verify.py
/usr/bin/python3 tools/build.py
npm ci --ignore-scripts
node tools/closeup.mjs --video
npm test -- --video
/usr/bin/python3 tools/showcase.py
```

下方为历史版本记录。

---

# 异界守卫 · 双境远征 V0.5 试玩版

先打开 [离线试玩](dist/Dreamkeepers-V0.5.html)。全新存档默认进入第 06 关，点击顶部的「软包玩具乐园」可切到第 03 关。拖动商店中的卡到加号地台，点击开始。出怪后可点灯或弹飞，每波各有一次地图技能和一次核心战技。双指平移或缩放，点击小地图复位。支持 WebGL2 的浏览器可在两种画面间切换。

[实机与参考对照](dist/Dreamkeepers-V0.5-Review.html) · [Web 包](dist/Dreamkeepers-V0.5-Web.zip) · [回归记录](history/notes/local-v05.txt) · [实测范围和限制](PROGRESS.md)

生成文件保存在当前工作区的 dist 和 artifacts，未纳入 Git。从新检出目录重建时，先在根目录执行以下命令。本机默认 Python 3.7 进程退出，以下采用系统 Python 3.9。其他系统可将 /usr/bin/python3 换为可用的 Python 3。

```sh
node tools/actors.mjs
/usr/bin/python3 tools/verify.py
/usr/bin/python3 tools/build.py
npm ci --ignore-scripts
npm test
/usr/bin/python3 tools/showcase.py
```

只有测试需要 Node 20+ 和 Playwright Core。脚本默认寻找 macOS Google Chrome，其他路径可以设置 CHROME_PATH，或使用 Playwright 的 Chromium。录屏另需 Playwright 的 FFmpeg，运行 `npm test -- --video` 会生成 artifacts/web 下的两个 WebM。原 Python 冒烟脚本留作 V0.4 参考。测试时不要并行运行两次，报告路径是固定的。

浏览器开发预览可执行 `/usr/bin/python3 -m http.server 8080 --bind 127.0.0.1 --directory game`，访问 http://127.0.0.1:8080/ 。直接打开 game/index.html 会回退到经典画面。离线 HTML 已内嵌模型与图片。历史交接清单 FILE_MANIFEST.tsv 仅对应提交 f8dcaf8。下文为原交接记录。

---

# 异界守卫：万界大乱斗 — Codex 项目交接包

这是截至 2026-12-16 的 V0.4 项目交接快照，包含实际可运行 Web 工程、平台候选包、可编辑静态GLB、概念稿与完整的需求/决策整理。未升级游戏功能，未部署、登录或上传。**请不要把整个交接ZIP上传小红书。**

## 快速接手
1. 解压 ZIP 到本地项目目录，用 Codex 打开解压后的项目根目录（`AGENTS.md` 所在目录）。
2. 先读 AGENTS.md、PRD.md、ARCHITECTURE.md、PROGRESS.md、TODO.md；`assets/ASSET_INDEX.md` 是素材入口。
3. 运行 `python3 tools/verify.py`，确认静态基线；在项目根目录执行 `python3 -m http.server 8080 --bind 127.0.0.1`，打开 http://127.0.0.1:8080/game/ 即可试玩。无需 npm 安装。
4. 推荐以 Git 保存 baseline，先补齐可复现测试，再做两张重点地图的高质量可玩纵切，最后扩展其它世界和平台。若需要安装小红书 Skills，按 AGENTS.md 的授权和安全要求处理。

## 目录导航
| 路径 | 说明 |
|---|---|
| game/ | V0.4 Web/PWA 主工程，可直接继续开发 |
| platforms/xiaohongshu/ | V0.4 小红书预检快照 |
| assets/models/ | 290个真实静态GLB + manifest |
| assets/concepts/ | 28张概念图原图 |
| assets/references/ | 2张用户截图 |
| assets/branding/ | 图标和宣传图原始文件 |
| history/releases/ | V0.1–V0.4 原始ZIP、源码及单文件试玩 |
| history/screenshots/ | 历史运行图 |
| history/notes/ | 历史交付说明及本次校验记录 |
| tools/verify.py | 本次新增静态验证脚本（另有 tools/smoke_browser.py 浏览器冒烟测试） |
| FILE_MANIFEST.tsv | 文件大小与SHA256（不含清单自身） |

## 给 Codex 的首条指令（可复制）
> 读取本仓库 AGENTS.md、PRD.md、ARCHITECTURE.md、PROGRESS.md、TODO.md 与 assets/ASSET_INDEX.md。以 game/ 的 V0.4 为基线，先运行静态检查并启动本地服务器，建立可复现的功能回归测试，保留历史发行包。按照 TODO 的 P0/P1 继续开发，优先把巨树荧光洞穴与软包玩具乐园做成真正可玩的高质量3D纵切，保留六模式、五档品质、拖卡和三合一。先核对实际能力与需求差距，不要把概念图当作模型或运行画面，不要未经授权部署、登录、上传或送审。每次完成后更新进度与测试证据。

## 限制
历史原始Skill包、官方CLI、原始GLB生成脚本和浏览器自动测试脚本未取得；旧测试结果仅有交付说明记载。本次浏览器冒烟测试因 localhost 导航被拦截而未跑通，已保留原始失败日志；请在本地 Codex 重跑 `python3 tools/smoke_browser.py`（需 Python Playwright 与 Chromium，脚本自身也需复验）。真实平台验收仍待完成。详见 PROGRESS.md。不是逐字会话导出，但保留本项目当前会话的关键需求、详细决策、候选方案、限制及原始可访问文件。
