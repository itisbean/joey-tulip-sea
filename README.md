# 郁金香灯海 · Tulip Light Sea

非官方粉丝作品。给容祖儿 AURA 演唱会（启德主场馆，2027年1月18–24日）在手机上挥动的郁金香灯海。与容祖儿及其经纪公司无关。

Unofficial fan-made page. A phone “light sea” of glowing tulips to wave at Joey Yung’s AURA concerts at Kai Tak Stadium, 18–24 January 2027. Not affiliated with Joey Yung or her label.

画面、图标和动画都由代码绘制，没有使用官方照片、标志或音频。

The tulips, icon, and animation are drawn in code. No official photos, logos, or audio.

## 怎么打开 · How to run

这是纯静态页面，没有后端、账号或追踪。

This is a static page. No backend, accounts, or tracking.

在本目录启动任意静态服务器，例如：

```sh
python3 -m http.server 8000
```

然后用手机或电脑打开 `http://127.0.0.1:8000/`。

Then open `http://127.0.0.1:8000/` on a phone or computer.

也可以把这些文件放到 GitHub Pages：仓库根目录就是网站。若使用本仓库的 Actions，请在 GitHub 的 Settings → Pages 里把来源设为 GitHub Actions。

The site files sit at the repo root, so GitHub Pages can serve them directly. If you use the included Actions workflow, set Pages source to GitHub Actions.

## 用法 · How to use

- 点画面换颜色 · Tap the sea to change colour
- 色盘 · Palettes: ANOTHER SIDE（橙色 / orange）、粉红、白色、彩虹、金色
- 灯棒模式 · Lightstick mode: the whole screen becomes one bright pulsing colour
- 保持亮屏 · Keep the screen awake, where the browser allows it
- 全屏 · Fullscreen
- iPhone 请先点「开启摇一摇」，再摇动手机换颜色。若浏览器不支持动作感应，点按仍然可用。
- On iPhone, tap “开启摇一摇” first, then shake to change colour. If motion sensors are unavailable, tapping still works.

## 文件 · Files

- `index.html` `style.css` `app.js` — 页面
- `sw.js` — 可选的离线缓存
- `favicon.svg` — 代码绘制的小图标
- `.github/workflows/pages.yml` — GitHub Pages 部署
