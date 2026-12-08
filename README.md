# 八股学习笔记

VLA、模仿学习与机器人强化学习的个人学习笔记，持续更新。

**在线阅读：[jhchampagne.github.io/bagu-notes](https://jhchampagne.github.io/bagu-notes/)**

## 日常更新

1. 编辑并保存根目录的 **[八股回答.md](八股回答.md)**，文件编码使用 UTF-8。
2. 双击 **`更新笔记.cmd`**。脚本会先拉取远程更新，再提交并推送正文的修改。
3. 等待 GitHub Pages 发布完成，然后刷新网页。通常需要几分钟。

脚本只提交 `八股回答.md`，不会自动上传目录里的其他新文件。脚本报错时请先查看提示，尤其是登录失效、网络故障或合并冲突；本地笔记不会因此丢失。若之前在 GitHub 网页上修改过同一段正文，拉取时可能需要手动解决冲突。

也可以在这个目录打开终端，手动执行：

```powershell
git pull --rebase --autostash origin main
git add -- 八股回答.md
git commit -m "更新学习笔记"
git push origin main
```

在其他设备上也可以直接 [在 GitHub 编辑正文](https://github.com/JHChampagne/bagu-notes/edit/main/%E5%85%AB%E8%82%A1%E5%9B%9E%E7%AD%94.md)，提交后网页会更新。回到本机后先运行 `git pull --rebase --autostash` 获取远程修改，再继续编辑。

## 正文格式

- `#`：笔记主题。
- `##`：章节或知识分类。
- `###`：每一道面试问题。网页会自动把它加入目录和搜索。
- 支持 Markdown 表格、列表、代码块、图片，以及 `$...$` 行内公式、`$$...$$` 独立公式。
- 搜索覆盖问题标题和答案；多个关键词用空格分隔。按 `/` 聚焦搜索，`Esc` 清空搜索。
- 支持手机阅读、深浅色模式、章节链接和阅读进度。

问题链接由标题生成；修改问题标题后，对应的章节链接也会变化。

若需要图片，请放入 `assets/images/`，使用相对路径引用，并手动提交图片文件。

## 本地预览

网页直接读取同目录的 `八股回答.md`，不需要构建。不要通过双击 `index.html` 的 `file://` 方式预览，因为浏览器会限制文件读取。

安装了 Python 时，在仓库目录运行：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

然后访问 <http://127.0.0.1:8000>。保存正文后刷新浏览器即可。

## 发布与维护

GitHub Pages 使用 `main` 分支的根目录作为发布源；`.nojekyll` 使页面按静态文件发布。每次推送后，GitHub 会自动发布。发布状态可以在仓库的 **Actions** 或 **Settings → Pages** 查看。

正文仍以原 Markdown 为准，网站不会自动补全或改写知识内容。仓库和网站都是公开的，请在提交前检查正文。

`assets/vendor/` 包含本地保存的 Markdown 与公式渲染库，阅读网页无需请求第三方 CDN。正常写笔记无需安装 Node.js，也无需运行 npm。

只有更新渲染库时才需要：

```powershell
npm ci
npm run vendor
npm run check
```

第三方组件： [markdown-it](https://github.com/markdown-it/markdown-it)、[KaTeX](https://github.com/KaTeX/KaTeX)、[markdown-it-texmath](https://github.com/goessner/markdown-it-texmath)。许可证位于 `assets/vendor/LICENSE-*.txt`。
