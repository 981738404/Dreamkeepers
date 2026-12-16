# 素材索引

全部文件保留原名；概念稿中的中英文名称、世界序号与正式数据可能不一致。概念稿是视觉提案，不是渲染引擎可直接导入的网格，不代表用户验收。优先参考用户提供的两张原始截图。

## 原始参考
`references/` 有两张用户上传的 WebP，内容分别是《双人成行》巨树内部暖色煤油灯/紫红空间/荧光壁画、黄橙软垫室内/动物图案按钮。截图保留平台UI供溯源，不作为商业游戏贴图。见 PRD 两个高优先级世界。

## 原始人物与地图设定板（concepts/）
| 文件 | 内容 |
|---|---|
| 发条圣骑士角色设定集.png | 守方，正侧背与动作，盾、齿轮、布料、黄铜 |
| 墨韵风暴术士角色设定图.png | 守方，墨笔、玉石、符咒、正侧背和动作 |
| 绽放工程师角色设定集.png | 守方辅助，花瓣、药剂背包、种子无人机 |
| 沼角巨兽角色模型图鉴.png | 攻方重甲，苔藓、根角、琥珀晶体 |
| 霓虹蛾袭击者角色模型图鉴.png | 攻方飞行，紫青翅膀与能量刃 |
| 城堡城墙穿越环境模型图.png | 城堡沙盘、俯视路线、吊桥、模块 |
| 墨山庭院防御地图模型表.png | 东方庭院、山石、瀑布、桥梁、部署点 |

## 多世界与迭代概念图（concepts/）
| 文件 | 内容 |
|---|---|
| a_richly_detailed_colorful_3d_game_concept_key_ar.png | 云顶王国全景、兵种与三级塔 |
| a_highly_detailed_cinematic_3d_game_concept_promo.png | 萤火林海、八职业三级形态、攻方/BOSS |
| a_highly_detailed_colorful_stylized_3d_game_conce.png | 晨光城堡、八类防御、攻方阵容 |
| a_highly_detailed_3d_game_concept_art_ui_poster.png | 霓虹之城、八类塔升级、机甲敌人 |
| a_high_detail_game_concept_promotional_poster_ui.png | 樱色学园、六种角色三级升级、敌方AI |
| a_detailed_cinematic_game_concept_art_marketing_b.png | 墨山问道水墨版、四种角色三级、场景模块 |
| a_highly_detailed_panoramic_game_design_concept_a.png | 十世界总览、守卫进化、敌人及UI示意 |
| a_highly_detailed_colorful_cinematic_game_asset.png | 十大世界总览、攻守模型、机关与资源 |
| a_highly_detailed_infographic_game_art_presentatio.png | 十世界、各3种守卫3星及敌方/BOSS总览 |
| a_detailed_vibrant_3d_stylized_game_illustration.png | 樱花和风战场、角色转面、鬼王 |
| a_highly_detailed_colorful_3d_stylized_game_asset.png | 魔法森林战场、精灵德鲁伊与腐化树人 |
| a_highly_detailed_cinematic_3d_game_art_scene_in.png | 赛博朋克湿润街道、枪手/盾卫、机甲 |
| a_highly_detailed_3d_stylized_game_asset_scene_for.png | 中世纪立体石堡、守卫、兽人与巨魔 |
| a_high_detail_colorful_3d_stylized_game_cinematic.png | 云端岛屿、转面、场景资源、云巨人 |
| a_highly_detailed_cinematic_3d_game_concept_asset.png | 水墨山水、剑士、符咒师、墨龙与模块 |
| a_detailed_cinematic_3d_stylized_diorama_scene_of.png | 手作布艺塔防全景（巨树/玩具尝试，未达指定参考） |
| a_highly_detailed_cinematic_colorful_3d_handcra.png | 手工毛毡与木材战场全景 |
| a_highly_detailed_cinematic_colorful_3d_game_con.png | 森林沙盘、射手三级升级 |
| a_richly_detailed_high_quality_3d_stylized_dioram.png | 布艺沙盘、射手进化与敌方 |
| a_detailed_high_quality_3d_stylized_game_concept.png | 室内手工玩具沙盘、发条敌人、弩塔升级 |
| a_high_detail_3d_diorama_style_game_concept_poster.png | 织物木材、木怪转面与弓塔升级 |

后六张为用户提出两种《双人成行》风格后的迭代尝试；多仍偏传统童话，不应把它们作为用户已确认最终方案。深海、蒸汽、冰雪、星空部分只在总览图中展示，缺少独立高精度完整设定板，需补做。

## 品牌（branding/）
- 毛绒三勇者对决多元晶堡.png：最后一次用户明确尺寸约束后生成，1254×1254、约2.60 MB（十进制），PNG，符合用户给出的格式/大小/1:1要求；仍需实际上传验收。推荐当前正式候选。
- 毛绒多元宇宙防御战.png：早期方形图标候选，1254×1254，约2.36 MB。
- 异界守卫_万界大乱斗.png：横版带中文标题和口号的宣传图，1448×1086，不作方形上传图标。
- imagegen.png：会话通用输出文件，保留作为溯源，可能重复；不作为正式命名入口。

## 可用 3D 资产（models/）
`manifest.json` 是准确路径与统计的权威来源。defenders/world-01..10/unit-1..8-star-1..3.glb (240)；attackers/world-01..10/{normal,fast,tank,boss}.glb (40)；maps/ 内10张地图。模型采用 glTF 2.0、Y向上、顶点色、静态网格，无骨骼、UV纹理/动画。地图条目带路网、部署点。可导入支持 glTF 的工具；当前运行时仍为JS程序生成模型，非GLB加载。原始导出脚本未取得。后续要建立可复现导出工作流。

## 运行截图与历史资源
`history/screenshots/` 保留V0.3塔防/乱斗/手机、V0.4战斗/乱斗/图鉴/手机及V0.1地图总览。历史V0.1、V0.2目录和ZIP中也有早期截图及说明。V0.4主工程 `game/critical/world-0..9.jpg` 为概念图缩略图，仅用于世界入口/图鉴，不能冒充实际战场截图。
