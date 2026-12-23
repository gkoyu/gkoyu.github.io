# Yujia Yu · 学术主页

基于 [Haizhou Xu 的 haizhou-academic](https://github.com/Haizhou-Xu/haizhou-academic) 定制。主页由 Astro 生成，目标地址为 https://gkoyu.github.io/ 。

## 预览和维护

使用 Node.js 22 或 24。在本目录执行 `npm ci` 安装依赖，运行 `npm run dev` 本地预览。运行 `npm run build` 生成静态网站，运行 `npm run preview` 检查构建结果。

- 在 `content/site.yaml` 修改姓名、所在学校、研究兴趣、链接、颜色和栏目顺序。
- 在 `content/about.md` 更新简介和导师链接。动态、教育、荣誉分别在 `news.yaml`、`experience.yaml`、`honors.yaml`。
- 在 `content/papers.bib` 添加论文。摘要、配图和 PDF 分别填在 abstract、image 和 pdf 字段。引用按钮自动排除这些展示字段。
- 简历放在 `public/files/CV.pdf`，论文放在 `public/images/`。原站肺癌论文 PDF 使用了不同的手稿标题，网页另附正式 DOI。
- 头像、论文配图和水彩横幅在 `content/images/`。维港日夜插画由 AI 生成。字体及许可证在 `src/fonts/`。
- 访客地图在 `src/components/Visitors.astro`，仅在 gkoyu.github.io 加载原有 ClustrMaps 统计。离线和服务不可用时，使用 Natural Earth 陆地数据生成的本地地图，单点表示香港所在地。

## GitHub Pages

本站从 main 分支根目录直接发布。请保留根目录的 `.nojekyll` 文件，以便 GitHub Pages 发布 `_astro` 资源。

在 `_homepage` 中修改内容并构建后，将 `dist/` 下的文件与目录合并到仓库根目录。保留原有文件和 `_homepage` 源码目录。检查改动并提交源码和构建结果，推送到 main 后 GitHub Pages 会自动更新。
