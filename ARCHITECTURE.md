# V0.6 增量

- game/camera.js 共享地面锚点、正交投影和俯角。游戏按同一组参数执行 Canvas 投影、WebGL 顶点变换、地台拾取与小地图定位。game/viewport.js 管理提示和原有特效。
- game/combat.js 用 WeakMap 记录攻击与受击，死亡快照独立于战斗实体。步进只结算一次，表现时钟在暂停和展台期间冻结，新波次清理旧动作。游戏速度只推进模拟时钟，命中动画按显示时间播放。
- tools/sculpts.mjs、tools/creatures.mjs 与 tools/actors.mjs 导出 73 个形态及 469 个具名部件，重复的 bufferView 按哈希共享。GLB 自带行走轨道，攻击、受击、倒地与消散由 game/diorama.js 和着色器驱动。game/gallery.js 使用相同 GLB 和绘制接口。game/landscape.js 提供城堡和墨山环境，game/chambers.js 保留树洞和玩具房。game/realms.js 构建另外六个世界。固定网格按关卡、玩法、旧路网标记重建。列车、飞艇、齿轮、水母和星环卫星通过单独的模型变换播放，切场景释放相关缓冲。
- 存档 version 仍为 4，新布局标识为 7。layout 6 的 01、03、04、06 与 layout 5 的 03、06 仍用疏排地台，其余旧布局沿用原密排地台。缓存版本 dreamkeepers-v06c。十关默认开启 WebGL2，手动切换或缺少 WebGL2 时使用原 Canvas 投影。

---

# V0.5 决策记录 · 两关试用 WebGL2

在第 03、06 关试用原生 WebGL2，未引入运行库。Canvas 的优点是旧容器可用、原有操作和 80 卡完整。它依赖多边形排序，角色部件容易穿插。WebGL2 提供深度测试、可编程光照和材质，代价是模型加载、显存以及新旧图层之间的遮挡问题。现阶段保留两个后端，可用 `?view=classic` 启动经典画面。其余八关继续使用原渲染。全工程引擎方案待设备数据与体验评审。

- `geometry.js` 的超椭球与曲线扫掠供场景和导出器复用。`chambers.js` 在切换关卡或模式时生成房间和棋盘网格。背景房间跟随观察方向，棋盘独立旋转。桥段高度参与敌人和弹道的显示，战斗距离按棋盘平面计算。
- `tools/actors.mjs` 构建一个包含 20 组角色的 glTF 2.0 文件。每组有身体、头部和分腿节点及步行动画轨道。每顶点 40 字节，含坐标、法线、颜色、自定义表面类别。导入工具时可按组拆分。`diorama.js` 仅能读这个导出格式。运行时用战斗时钟驱动节点，材质纹理由着色器计算。旧 290 个 GLB 保留在 assets，未装入运行包。
- `app.js` 保留经济与战斗循环。`expedition.js` 提供分支路线、机关、下一轮异变、存档校验及可注入的随机数。开发测试可设置 seed，日常游戏使用 Math.random。`viewport.js` 管理镜头手势、小地图、粒子与画面开关。Canvas 叠加图标、剩余职业与非重点世界角色，混合图层之间没有共享深度。
- 存档键与 version 4 保持不变，新增 layout、offers 和 preview。缺少 layout 的存档使用旧路径，重开后使用新路径。刷新页面自动恢复有效备战局，战斗中重载回到开战前。V0.5 新布局存档没有在旧客户端反向验证。PWA 缓存名为 dreamkeepers-v05，静态清单和打包清单共用。小红书目录和旧压缩包独立保留。

下文描述 V0.4。

---

# ARCHITECTURE — 技术架构与迁移边界

## 1. 实际工程结构
```
AGENTS.md / PRD.md / ARCHITECTURE.md / PROGRESS.md / TODO.md
 game/                       # Web 主工程（V0.4 PWA 包原样展开）
   index.html                # 中文 DOM UI、Canvas、弹窗、控制器
   app.js                    # 所有游戏逻辑、投影渲染、UI、存档
   style.css                 # 自适应布局
   critical/                 # 10张世界概念缩略图、图标
   manifest.webmanifest      # PWA 配置
   pwa.js / sw.js            # HTTPS 注册、静态缓存
 platforms/xiaohongshu/      # V0.4 平台离线候选包展开
   platform.js               # window.DK_PLATFORM='xhs'
   index.html / app.js / style.css / critical/
 assets/models/              # 290 GLB + manifest.json + README.txt
 assets/concepts/            # 原始生成概念图（非3D网格）
 assets/references/          # 用户提供的2张参考截图
 assets/branding/            # 图标及宣传图
 history/releases/           # 原始 V0.1–V0.4 压缩包、源码、试玩 HTML
 history/screenshots/        # 运行截图、早期版本图
 history/notes/              # 旧交付说明与本次静态校验日志
 tools/verify.py             # 本次增加的只读静态验证工具
 tools/smoke_browser.py      # 可选浏览器冒烟脚本（本次导航被拦截，待复验）
```
两份 V0.4 app.js 完全相同。未找到原始 GLB 导出脚本、浏览器测试脚本、依赖锁文件、引擎工程或 Git 元数据；不应假定存在。`game/` 只有静态 HTML/CSS/JS，无 npm 安装，无网络 API 或账户后台。`history/releases/dreamkeepers-v4/index.html` 是当时遗留的拆分版入口，不是独立可运行主目录。

## 2. 当前实现导航（game/app.js）
159行长行 JS，混合职责，注意同名旧函数可能被末尾覆盖（例如 model/monster/cardHTML）。以运行时最后定义为准。
| 范围/函数 | 职责 |
|---|---|
| themes, baseD, names, D, odds, xpNeed | 十主题、8职业、80名称与数据、概率和经验 |
| variant/mode, level, coins/life/wave/rank/xp, shop/bench/board, enemies, spawnQueue | 全局游戏状态，variant为6个模式，mode仅td/arena |
| route(), at(), pathset, slots | 16×16格，按世界镜像/翻转/转置路点，扩展正交格路径、生成邻路部署点；arena为己方后场区域 |
| drawShop(), init(), buy(), deploy(), merge(), gainXP() | 招募、经济、合成、部署、开局重置 |
| render(), renderInfo(), figurePortrait(), showArchive() | DOM UI、角色投影缩略图缓存、图鉴 |
| beginDrag(), hitSlot(), pointermove/up/cancel | Pointer Events、克隆卡片 ghost、屏幕到格点命中；鼠标右键平移、按钮缩放/旋转 |
| start.onclick, spawn(), step(), hurt(), moveToward(), endWave(), finish() | 战斗状态机、索敌、伤害、结束与奖励 |
| augments, offer(), randomEvent(), worldRules, synergy() | 强化、事件、世界效果与羁绊 |
| proj(), face(), drawFaces(), mesh(), prism(), ellipsoid(), gem(), figure(), model(), monster(), decor() | 三维坐标几何、深度排序、Canvas2D多边形绘制、灯光近似 |
| background(), scene(), frame() | 静态背景缓存、角色/弹道/血条绘制、rAF循环；dt上限0.06，倍速循环step |
| store(), read(), loadNative(), readVersion(), savePrep(), restore(), boot() | 浏览器/小红书存储、恢复、启动 |

模型坐标 x/z 地面、y向上，正交斜视角投影；地图背景按场景与相机参数缓存；不是 WebGL、没有深度缓冲、PBR纹理或骨骼绑定。独立 GLB 是几何导出资产，运行时不加载 GLB；场景在 JS 中生成。运行场景和概念图必须区分。当前模型不是真正80套独立雕刻，复用角色骨架式几何部件、色彩及装备；敌人同样复用类型模型。

## 3. 经济与战斗数据契约
`D[t]` 为卡定义，t=world*8+role；`unit` 实例包含 id,t,star,power,cd，部署后 x,z，混战时 hp/maxHP/ax/az；敌人含 route,p,hp,max,k,s,slow,burn,hit,cd,world，BOSS phase。强化 ID power/gold/free/slow/heart/range。数据目前以数组/对象硬编码，暂无 schema 校验。damage=baseD经过世界倍率后 ×1.8^(star-1) ×(1+0.28*power) ×(1+0.25*power强化数) ×羁绊；战斗再应用祭司光环、世界规则。当前 `Math.random()` 未可复现；建议注入 RNG 和测试时钟。注意 UI 文案与真实实现可能漂移（如射程、连锁数量、阻挡/治疗概念）；以实测调整而非仅修改描述。

混战的所有可用守卫逐步寻敌，敌人近战，75秒超时或全灭即败；战后恢复位置及生命，核心损失2–6。攻守争霸在混战基础上追加临时先锋、敌核心60、获胜按存活守卫扣敌方核心，10轮内归零才胜。此为单机 AI，无服务器联机。

## 4. 存档及平台
Web `localStorage` 键前缀 `dreamkeepers4:`，collection/progress/prep/sound/difficulty；prep.version=4、variant/mode/level/coins/life/wave/rank/xp/shop/bench/board/perks/freeRoll/locked/uid/difficulty/enemyCore/reinforcements。仅备战保存，不保存进行中逐帧战斗；恢复回到上一次备战。切换关卡及模式可能覆盖备战，需要加确认与多存档是候选方案。数据迁移、损坏数据防护、写入异常提示、版本兼容要补测。无云同步。

XHS 通过 platform.js 选择 `window.xhs.miniTool`，读取 launchOptions 或 getLaunchOptions 的 buildVersion，以当前实现折算>=9460才尝试 getStorage/setStorage；串行写入，检查 `setStorage:ok`。版本不明/读失败/写失败不回退浏览器存储，会话仍可运行。此阈值和签名只描述现有实现，不声称仍符合最新规范。真机未验证。

Web PWA 注册只在 HTTPS；manifest id/start_url/scope 相对路径，sw.js 缓存 game 内必要文件，cache `dreamkeepers-v04`。部署在现有站点子目录（建议 /games/dreamkeepers/），HTTPS/MIME、缓存更新、离线重启需实测；不要覆盖用户网站根目录。暂时无域名、部署权限及站点源码。

## 5. 平台发布与构建
| 平台 | 当前 | 计划 |
|---|---|---|
| Web/PWA | 静态源码可直接运行，历史ZIP已打包 | 独立站真实HTTPS测试、性能预算、缓存版本 |
| 小红书 | 15个文件的离线候选包，独立storage适配 | 当期Skill检查、模拟器+真机、上传需授权 |
| 微信小游戏 | 无工程 | DOM/Canvas/输入/存储与平台API适配，不直接上传H5 ZIP |
| 安卓/iOS | 无APK/IPA | 若保留Web可评估Capacitor；若迁移引擎则评估原生导出；账号、签名、隐私、审核待办 |

此前公开文档预检参考限制：根 index.html、独立JS/CSS、ES2017、无外链运行依赖、压缩10 MB/解压30 MB/2000文件以内。不是当前已重新核实的限制，Codex需取得用户指定Skill并复核最新平台规则。官方参考：
- https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/h5-zip
- https://miniapp-sandbox.xiaohongshu.com/minitool/doc
- https://creator.xiaohongshu.com/new/red-app
- https://capacitorjs.com/docs

## 6. 建议后续架构（待确认，尚未建立）
保持 game/ 可运行，逐步拆分 `core/`（纯模拟、经济、随机、事件、路径与状态机），`data/`（卡牌、地图、羁绊、技能、数值），`render/`（Canvas旧实现+可替换3D后端），`ui/`（商店、战斗HUD、图鉴），`platform/`（storage/input/audio/生命周期），`tests/`（确定性单测、集成与浏览器），`assets/`（导出GLB、贴图、音频、动画、LOD）。建议先用两张优先地图做技术纵切，评估 WebGL/Three.js 或其他3D方案的设备兼容与离线体积；不预设引擎是用户确认方案。同步产物应由构建脚本从唯一主源码产生，避免两个app.js长期漂移。禁止未经许可新增云服务、支付、追踪或网络账号。
