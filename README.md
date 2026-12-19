# About M1ku_a12

M1ku_a12 的个人主页，使用 Material Design 3 风格与 Material Web 组件，包含首页、项目展示、碎碎念和联系我四个选项卡。

## 发布到 GitHub Pages

在仓库的 Settings → Pages 中选择“Deploy from a branch”，分支选择 `main`、目录选择根目录（`/`）。保存后即可通过 <https://m1ku-a12.github.io/m1ku-a12-web/> 访问。

发布后可以直接在 GitHub 上编辑 `talk.txt` 并提交；等 Pages 发布完成并刷新页面即可看到新的碎碎念内容，不需要运行本地同步脚本（Pages 的发布与缓存可能带来短暂延迟）。`talk-snapshot.js` 仅用于在本地直接双击打开 HTML 时作为后备。

## 本地预览

### 本地服务器（推荐）

在项目目录运行：

```bash
python3 -m http.server 8000
```

然后打开 <http://127.0.0.1:8000/>。HTTP 模式下，页面每次加载都会重新读取 `talk.txt`，改完刷新即可。

### 直接打开 HTML

也可以直接双击打开 `index.html`。此时浏览器不允许页面读取同目录的 `talk.txt`，页面会使用 `talk-snapshot.js` 里的内置快照。修改 `talk.txt` 后运行：

```bash
node scripts/sync-talk.mjs
```

再刷新页面即可。HTTP 模式下也会自动读取实时 `talk.txt`，不依赖快照。

## 功能说明

- 四个选项卡：`首页`、`项目展示`、`碎碎念`、`联系我`，可用链接锚点 `#home`、`#projects`、`#talk`、`#contact` 直接打开对应页面。
- 主题色包含完整亮色与暗色调色板，跟随系统；点击右上角按钮手动切换后会记住选择。
- 背景音乐为 `bgm.m4s`，循环播放、音量为 50%，每次打开页面都会尝试自动播放；若浏览器拦截自动播放，页面不会报错，左下角按钮仍可手动播放或暂停。背景音乐的播放状态不会被记住。
- 页面只会在浏览器 `localStorage` 中保存主题选择：`m1ku-a12-theme`。
- 碎碎念格式：`talk.txt` 第一行为标题，第二行起为正文；正文为空时不显示正文区域。

## 修改内容

- 头像：`touxiang.jpg`
- 网页图标：`favicon.jpg`
- 背景音乐：替换 `bgm.m4s`
- 右下角装饰图：`youxiajiao.png`
- 碎碎念文本：`talk.txt`
- 项目链接、联系方式与页脚邮箱：在 `index.html` 中修改
- 配色：`styles.css` 中的 `--md-sys-color-*` 变量
- 字体：`assets/fonts/` 下的字体文件，以及 `styles.css` 顶部的 `@font-face`

修改碎碎念后，如果还要保留“直接双击打开”的支持，记得重新生成快照：

```bash
node scripts/sync-talk.mjs
```

## 文件结构

- `index.html`：页面结构、文案、内联图标 sprite
- `styles.css`：MD3 配色 token、字体、布局与响应式样式
- `app.js`：选项卡、主题、背景音乐、碎碎念与链接安全属性逻辑
- `talk.txt`：碎碎念文本来源
- `talk-snapshot.js`：`talk.txt` 的内置快照，由 `scripts/sync-talk.mjs` 生成
- `scripts/sync-talk.mjs`：生成快照的小脚本
- `assets/material.bundle.js`：本地打包的 Material Web 组件
- `assets/fonts/`：页面使用的 Google Sans 与 Noto Sans SC 字体
- `assets/licenses/`：第三方组件的许可文件
- `favicon.jpg`、`touxiang.jpg`、`youxiajiao.png`、`bgm.m4s`：页面媒体素材
- `网页MD3配色.txt`：配色参考
- `.nojekyll`：让 GitHub Pages 按静态文件直接发布

## 依赖与许可

页面使用本地打包的 [@material/web](https://github.com/material-components/material-web)（2.5.0）以及 Lit 相关依赖；依赖的许可文件位于 [`assets/licenses/`](assets/licenses/)。字体为 Google Sans 与 Noto Sans SC，使用 SIL Open Font License 1.1，许可文本同样收录在 [`assets/licenses/`](assets/licenses/)。内联图标来自 Material Symbols（Apache-2.0）与 Simple Icons（CC0-1.0），品牌标识归各自权利人所有。

页面中图片与音频的版权归原权利人所有，相关声明见页面页脚。
