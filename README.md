# 追星指南 · Chasing Stars

[访问网站](https://hedgehogdonut.github.io/chasing-stars/) · [部署状态](https://github.com/HedgehogDonut/chasing-stars/actions)

双语流星雨观测工具，默认地点为奥斯汀。可按地点与观测夜比较天文条件、云量和得州中部的暗空区域。点击流星雨名称可以切换目标，日期指当地傍晚开始的夜晚。

## 本地开发

1. 首次在另一台电脑上执行以下命令。已经有项目文件夹的电脑直接进入该文件夹。

   ~~~powershell
   git clone https://github.com/HedgehogDonut/chasing-stars.git
   cd chasing-stars
   ~~~

2. 在项目根目录运行 python serve.py，或在 Windows 双击 Start-local.cmd。打开 http://127.0.0.1:8766/ 。使用 Python 3 标准库，无需安装依赖。如果服务已在运行，改前端文件后刷新页面即可。改 serve.py 后重新启动服务。
3. 如果只测试公开版，在项目根目录运行 python -m http.server 8080 --bind 127.0.0.1 --directory docs，打开 http://127.0.0.1:8080/ 。
4. 只编辑 docs 下的网站文件。index.html 是页面结构，style.css 管理样式，app.js 是交互、星历和地图逻辑，assets 存放图片、地理数据和第三方库。旧版根目录 HTML 是本地存档。

## GitHub Pages 发布

本仓库使用 Settings → Pages → Build and deployment → GitHub Actions。推送到 main 的网站更新会触发 .github/workflows/pages.yml，只发布 docs 目录。也可在 Actions → Publish Chasing Stars → Run workflow 手动发布。网址中的 chasing-stars 来自仓库名。若更换域名，请同时修改 docs/index.html 的 canonical、og:url 和 og:image。

每次开始前先同步远端。修改后预览，然后选择需要提交的文件。

~~~powershell
git pull --ff-only
# 在这里编辑、预览
git status --short
git add docs/app.js docs/style.css docs/index.html
git diff --cached --stat
git commit -m "Update observing guide"
git push origin main
~~~

新增图标或文件时按文件名补充 git add。只提交本次希望公开的内容。若推送被拒绝，先看 git status 和远端更新，避免强制推送。推送后在 Actions 中查看 Pages build and deployment，成功后刷新网站。公开文件会进入 Git 历史，删除提交中的文件并不会将其从历史中清除。

## 本地数据与公开版

- 公开版无预置房源。用户添加的项目保存在当前站点的浏览器本地存储中，换设备或清除浏览器数据后不会自动恢复。JSON 导出仅供个人留存。
- 本地服务可以读取根目录未跟踪的 homes.local.json，并尝试通过公开 Airbnb 房源链接读取概略位置和房型。仅限本机使用。GitHub Pages 不运行 Python，在线版需要手填相关数据。
- 粘贴完整 /rooms/ 链接，按所选夜晚查看一晚的房价，成人数可调整。确认报价后再填入，日期和人数变化时请重新核价。概略坐标不适合导航。
- 天气查询会向 Open-Meteo 发送相应地点坐标。城市反查使用 Photon。Windy 和手动选择的 USGS 影像使用各自的网络服务。不要向公共仓库提交私人房源、导出数据、密钥或浏览器存储。

## 如何读图

- 地球视图金点是辐射点位于当地天顶的位置，虚线对应整晚的变化。流星动画仅为示意。图中星空以北为上，仰视时东在左。回放与预报时间独立，手动选择小时可同步。
- 活动强度以理想峰值为 100%。象限仪座模型以 80 为峰值 ZHR，采用 8.5 小时半高全宽的对称衰减。时率估算乘辐射点高度的正弦、晴空比例及 2.1 的（极限星等减 6.5）次方。按可用 GFS 云量成员等权混合泊松分布，展示第 10 到第 90 百分位。无集合数据时标出单一预报。仅在象限仪座近峰夜显示。默认极限星等 5 是可调假设。月光和城市灯光不自动换算成极限星等。该模型不保证现场实际颗数。
- 天气最多 16 天。云量分层可重叠。观测地与推荐框中心单独查询。区域斜纹由 25 点插值，限北纬 29.7–31°、西经 99.6–97.4°。候选区按总云量百分数加亮度色阶序号乘 6 升序，金框只在总云量低于 60% 时出现。权重为经验选择。
- 2025 年天顶人造光分区覆盖北纬 29–32°、西经 100.5–97°，数字越小越暗，同级 a 比 b 暗。此图不等同于波特尔等级。搜索框仅作选址参考。地图全览是默认视角。
- 6 场流星雨使用 2027 年历，其他年份沿用月日作粗估。每年需复核起止、峰值时刻和流量。应用按观测地时区显示。

## 来源与署名

- [IMO 2027](https://www.imo.net/files/data/calendar/cal2027.pdf) · [Jenniskens, Quadrantids](https://www.cambridge.org/core/books/abs/meteor-showers-and-their-parent-comets/quadrantids/6D5929E833CF00201B92DD41D8815FEA)
- [Open-Meteo](https://open-meteo.com/) · [集合预报](https://open-meteo.com/en/docs/ensemble-api) · [Astronomy Engine](https://github.com/cosinekitty/astronomy) · tz-lookup
- [David Lorenz 2025 Light Pollution Atlas](https://djlorenz.github.io/astronomy/lp/) · [分区含义](https://djlorenz.github.io/astronomy/lp/colors.html)
- [U.S. Census TIGER/Line](https://www.census.gov/cgi-bin/geo/shapefiles/index.php?layergroup=Roads&year=2025) · [USGS The National Map](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer) · Natural Earth / world-atlas · Leaflet · OpenStreetMap / Photon
