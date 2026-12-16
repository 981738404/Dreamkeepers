"""Collect local browser evidence and write a portable comparison page."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'artifacts/v06'
dest = root / 'dist'
def url(p):
    return 'data:image/'+p.suffix[1:]+';base64,'+b64encode(p.read_bytes()).decode('ascii')
html = """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>万界近景 · 从设定到实机</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:4vw;max-width:1500px;background:#101522;color:#f6eddf;font:16px/1.65 system-ui,sans-serif}
h1,h2,p{margin:0 0 .5em}small{color:#f4c16d;letter-spacing:.12em}
p,figcaption{color:#b8c3d1}section{margin:38px 0}
article{display:grid;grid-template-columns:1fr 1.4fr;gap:20px}figure{margin:0}article.pair{grid-template-columns:1fr 1fr}
img{display:block;width:100%;border-radius:10px}figcaption{font-size:.86rem;margin:7px 0}
.ref{aspect-ratio:1.54;object-fit:cover;object-position:center 45%}
details{padding:12px 0;color:#ffd38a}summary{cursor:pointer}details img{margin:15px auto;max-width:1050px}
@media(max-width:750px){article,article.pair{grid-template-columns:1fr}}
</style>
<small>DREAMKEEPERS / 0.6</small><h1>万界近景 · 从设定到实机</h1>
<p>前七组为原设定稿与 Chrome 运行截图。战场与展台读取同一组角色网格，切换星级可查看装备变化。</p>"""
html+=f"""<section><h2>石堡余晖 · 攻击与阵亡</h2>
<img src="{url(out/'combat.png')}"><details open><summary>查看击败瞬间</summary><img src="{url(out/'death.png')}"></details></section>"""
for title,ref,key in [
    ('发条圣骑士','发条圣骑士角色设定集','model-0'),
    ('墨韵风暴术士','墨韵风暴术士角色设定图','model-1'),
    ('绽放工程师','绽放工程师角色设定集','model-2'),
    ('沼角巨兽','沼角巨兽角色模型图鉴','model-3'),
    ('霓虹蛾袭击者','霓虹蛾袭击者角色模型图鉴','model-4'),
    ('石堡余晖','城堡城墙穿越环境模型图','castle'),
    ('墨山问道','墨山庭院防御地图模型表','ink')]:
    html+=f"""<section><h2>{title}</h2><article>
    <figure><img loading="lazy" src="{url(root/'assets/concepts'/(ref+'.png'))}"><figcaption>交接包 · 原始美术设定</figcaption></figure>
    <figure><img loading="lazy" src="{url(out/(key+'.png'))}"><figcaption>V0.6 · {"模型展台" if key.startswith('model') else "战场"}截图</figcaption></figure>
    </article></section>"""
for title,ref,key,desc in [
    ('06　巨树荧光洞穴','2423c19bef7ff484f3a49e318b53343d','cave','树根围合战场，壁画以荧光蛾为中心。点灯后暖光覆盖木桥，敌人减速，守卫增伤。'),
    ('03　软包玩具乐园','dcf2a6482817f14582f2e8d08c9110f7','toy','动物按钮嵌在软垫墙上，玫红色布带标出路线。启动机关可弹回敌人，踩到弹垫还会再弹一次。')]:
    html+=f"""<section><h2>{title}</h2><p>{desc}</p><article>
    <figure><img class="ref" src="{url(root/'assets/references'/(ref+'.webp'))}"><figcaption>交接包中的用户参考图</figcaption></figure>
    <figure><img src="{url(out/(key+'-battle.png'))}"><figcaption>V0.6 战斗视图 · 自动化操作截图</figcaption></figure></article>
    <details><summary>查看完整画面和英雄图鉴</summary><img src="{url(out/(key+'.png'))}"><img src="{url(out/(key+'-heroes.png'))}"></details></section>"""
html+="""<section><h2>新增六关 · 开局阵容与战斗近景</h2>
<p>上排是开局布阵和实战跟拍，下排是同一关的速射守卫和普通敌人。截图来自本地 Chrome，守卫与怪物的其余职业仍有网格复用。</p></section>"""
for n,title,hero,monster in [
    (2,'樱色学园',17,9),(5,'霓虹边城',19,11),(7,'齿轮工坊',20,12),
    (8,'深海遗迹',21,13),(9,'霜雪奇旅',22,14),(10,'星辰终章',23,15)]:
    name=f'world-{n:02d}'
    html+=f'<section><h2>{n:02d}　{title}</h2><article class="pair">'
    for src,alt in [(name,'开局布阵'),(name+'-battle','战斗近景'),(f'cast-{hero}','速射守卫'),(f'cast-{monster}','普通敌人')]:
        html+=f'<figure><img loading="lazy" src="{url(out/(src+".png"))}" alt="{title} · {alt}"><figcaption>{alt}</figcaption></figure>'
    html+='</article></section>'
html+=f"""<details><summary>查看模拟触摸屏布局 · 390 × 844</summary><img style="max-width:390px" src="{url(out/'mobile.png')}" alt="模拟触屏战场"><img style="max-width:390px" src="{url(out/'mobile-gallery.png')}" alt="模拟触屏模型展台"></details></html>"""
(dest/'Dreamkeepers-V0.6-Review.html').write_text(html)
print('Wrote comparison page')
