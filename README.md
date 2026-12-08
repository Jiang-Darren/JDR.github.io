# JDR — FIELD ATLAS

一个以实时地形为入口的中文个人数字世界。访客可以旋转、缩放地图，寻找四处信标，并通过信标进入创作、程序化世界、数据地图与研究档案。

## 设计与技术

- **艺术方向**：数字地层档案。以苔绿、矿物赭色和氧化铜为主色，将地形等高线与空间信标组合成一张持续生成的地图。
- **实时场景**：Three.js `0.180.0`、WebGL 2、GLSL 高度场、程序化等高线、动态地形、空间信标与粒子。
- **交互**：拖动旋转、滚轮缩放、WASD / 方向键微调视角；点击信标打开内容面板。记录四处信标后解锁隐藏坐标。
- **内容**：所有个人介绍和栏目文案集中在 `src/content.js`，可直接编辑。
- **部署**：纯静态文件，不需要 Node.js 构建步骤或独立后端。Three.js 通过固定版本的 jsDelivr ESM CDN 加载。

## 本地预览

不要直接双击 `index.html`，请通过本地 HTTP 服务打开：

```bash
# Python
python -m http.server 8000

# 或 Node.js
npx serve .
```

浏览器访问 `http://localhost:8000`。

## 操作方式

| 操作 | 功能 |
| --- | --- |
| 鼠标拖动 / 触屏拖动 | 旋转地图视角 |
| 鼠标滚轮 / 触屏缩放 | 调整观察距离 |
| 点击信标 | 打开对应内容区域并记录发现 |
| WASD / 方向键 | 微调视角 |
| R | 重置视角 |
| Esc | 关闭内容面板 |
| 画质按钮 | 在高画质与省电模式间切换 |

## GitHub Pages

仓库内提供了 `.github/workflows/pages.yml`。该工作流只响应手动触发，不会因普通提交自动发布。

首次发布前，需要仓库维护者自行完成：

1. 打开 GitHub 仓库 **Settings → Pages**。
2. 将 **Build and deployment → Source** 设为 **GitHub Actions**。
3. 打开 **Actions → Deploy static site to GitHub Pages**，手动运行工作流。

本次任务没有修改 GitHub Pages 设置，也没有触发发布。

## 参考研究与采用边界

- [Messenger / Abeto](https://messenger.abeto.co/)：研究其任务驱动的探索节奏与有限资产的整体风格；没有复制原作模型、贴图、音乐或代码。
- [Bruno Simon](https://bruno-simon.com/)：参考其把个人内容放入可操作世界的方式；官方页面说明其使用 Three.js，并公开了部分技术与制作信息。
- [Lusion](https://lusion.co/)：参考实时图形、程序化建模与艺术指导的整体方法。
- [Glowin/messager](https://github.com/Glowin/messager)：公开的非官方学习复刻，README 标注 MIT；本项目没有复用其代码。
- [arafays/messenger-copy](https://github.com/arafays/messenger-copy)：非官方学习重建，仓库代码采用 MIT，但其 README 明确指出参考资源仍属于原作者，不应未经许可再分发；本项目未使用其资源。
- [nemoaigc/threejs](https://github.com/nemoaigc/threejs)：检查时 GitHub 返回 404，未能核实仓库内容与许可证，因此没有采用。

本项目实际引入的第三方运行时只有 [Three.js](https://github.com/mrdoob/three.js)，通过固定版本 CDN 加载；其许可证为 MIT。未引入 Rapier、three-mesh-bvh 或后处理库，因为当前交互原型不需要额外物理、空间查询或后处理依赖。

## 目录结构

```text
.
├── index.html
├── .nojekyll
├── styles.css
├── src/
│   ├── content.js
│   ├── main.js
│   └── world.js
├── .github/
│   └── workflows/
│       └── pages.yml
└── README.md
```

## 后续可补充

- 真实作品的封面、演示链接、完成状态与项目说明。
- 个人简介中希望公开的身份描述和联系方式。
- 真实项目的源代码、制作记录、视频或在线体验入口。
- 若希望完全离线运行，可将 Three.js 固定版本改为仓库内的本地依赖。

## 许可与第三方资源

页面代码为本项目原创实现。Three.js 通过 jsDelivr CDN 引入，遵循其各自项目许可证；页面未复制 Messenger、Bruno Simon 或 Lusion 的模型、贴图、音乐或源代码。