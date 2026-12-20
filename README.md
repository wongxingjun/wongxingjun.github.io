# 行思录 · Xing'Log

[中文站](https://wongxingjun.github.io/) · [English](https://wongxingjun.github.io/en/) · [部署记录](https://github.com/wongxingjun/wongxingjun.github.io/actions/workflows/pages.yml)

日常发文只需维护一份 Markdown 和配图。保存后在本地预览，确认无误后推送到 `master`。GitHub Actions 会构建并发布中英文站点，同时更新首页、分类、标签、归档、RSS 和搜索索引。

## 第一次使用

以下命令均在仓库根目录执行。安装 Git 和 [Hugo 0.147.9](https://github.com/gohugoio/hugo/releases/tag/v0.147.9)，与发布环境保持一致。macOS 可下载 `hugo_0.147.9_darwin-universal.tar.gz`，将解压后的 `hugo` 放到 `PATH` 中。PaperMod v8.0 已随仓库提供。

```bash
hugo version
git status --short --branch
```

首次部署时，在 [仓库 Pages 设置](https://github.com/wongxingjun/wongxingjun.github.io/settings/pages) 的 **Build and deployment → Source** 选择 **GitHub Actions**。首次提交迁移时需包含整个 Hugo 项目、旧站文件的移除以及 `.github/workflows/pages.yml`。先检查 `git status`，确认所有变更都属于迁移后再用 `git add -A` 暂存。日常发文只暂存本次修改的文件。

## 写一篇新文章

在 `content/posts/` 下创建文件，例如 `kafka-architecture.md`。建议使用简短、稳定的英文文件名，文章标题可以用中文。复制下面的模板，将日期改为实际发布时间。

```markdown
---
title: "深入理解 Kafka 架构"
date: 2026-01-01T10:00:00+08:00
categories: ["分布式"]
tags: ["Kafka", "消息队列"]
draft: true
---

这里写首页显示的摘要。

<!--more-->

## 整体架构

这里开始写正文。
```

- **草稿和时间**。写作时保留 `draft: true`，发布前改为 `false`。站点使用上海时区。未来日期的文章要等到该时间之后重新构建才会上线，当前工作流没有定时触发器。
- **更新旧文**。直接编辑原文件。保留已有的 `url`、标题锚点和 `<a id="more"></a>`，避免旧链接失效。希望保留原有排序时，不改 `date`。
- **文章地址**。上例默认生成 `/posts/kafka-architecture/` 和 `/en/posts/kafka-architecture/`。自定义 `url` 时省略开头的斜杠和语言前缀，例如 `url: "notes/kafka/"`，让 Hugo 为英文站添加 `/en/`。

### 插入图片

建议按文章建目录，将图片保存为 `static/figures/kafka-architecture/overview.png`。在直接位于 `content/posts/` 下的 Markdown 文件中这样引用：

```markdown
![Kafka 整体架构](../../static/figures/kafka-architecture/overview.png)
```

相对路径便于编辑器和 GitHub 直接预览。[图片渲染模板](layouts/_default/_markup/render-image.html) 会把 `../../static/figures/` 转成网站上的 `/figures/`。文件名大小写要完全一致。删除共享图片前，可用 `git grep -n --untracked -F 'overview.png' -- content layouts assets static hugo.toml` 检查引用。

### 中英文维护

当前两种语言共用 `content/posts/*.md`，切换语言时文章标题和正文保持原文。**不要直接在当前配置下添加同名的 `.zh.md` 和 `.en.md`**，重复挂载会导致构建报错。若将来要为文章分别写译文，需要先调整 [hugo.toml](hugo.toml) 的文章挂载规则。

| 要修改的内容 | 文件 |
| --- | --- |
| 中文、英文个人介绍 | [about.md](content/about.md)、[about.en.md](content/about.en.md) |
| 站名、首页介绍、导航、社交链接 | [hugo.toml](hugo.toml) 中的默认配置和 `languages.en` 配置 |
| 分类、标签的英文名称 | `content/categories/分类名/_index.en.md`、`content/tags/标签名/_index.en.md`，参考[源码标签](content/tags/源码/_index.en.md) |
| 归档、搜索页面 | `content/archives.md`、`content/search.md` 及对应的 `.en.md` 文件 |

文章中的分类、标签使用统一名称。例如文章写 `tags: ["源码"]`，英文标签页通过对应文件的 `title: Source Code` 显示译名。新增普通标签无需手动创建列表页。

## 本地预览与检查

```bash
hugo server -D --renderToMemory --disableFastRender
```

打开 [中文首页](http://localhost:1313/) 或 [英文首页](http://localhost:1313/en/)。保存后页面自动刷新。预览未来日期的文章时加 `-F`。按 `Ctrl+C` 停止服务。

发布前将目标文章改为 `draft: false`，执行与线上一致的构建检查：

```bash
hugo --panicOnWarning
```

检查首页摘要、文章配图、代码块和语言切换。可在[本地搜索页](http://localhost:1313/search/)输入文章标题测试检索。使用 `-D` 时搜索也会包含草稿，核对正式展示效果时可去掉 `-D` 和 `-F` 重启预览。

## 发布与核验

在 `master` 分支上执行。下面以新文章和配图为例，按实际文件名替换路径。没有配图时省略图片目录。若已暂存首次迁移的全部文件，可跳过示例中的 `git add`。

```bash
git status --short --branch
git add -- content/posts/kafka-architecture.md static/figures/kafka-architecture/
git diff --cached --stat
git commit -m "发布 Kafka 架构分析"
git push origin master
```

1. 在 [Publish Hugo blog](https://github.com/wongxingjun/wongxingjun.github.io/actions/workflows/pages.yml) 查看本次提交的构建和部署结果。也可以选择 **Run workflow** 手动重新发布已推送的版本。
2. 部署成功后打开[正式站](https://wongxingjun.github.io/)，检查文章、图片和[搜索结果](https://wongxingjun.github.io/search/)。
3. 发现内容错误时，修正文稿并重新提交、推送。需要撤下文章时将 `draft` 改回 `true` 后重新发布。已提交的源文件仍保留在 Git 历史中。

## 维护与排查

| 现象或任务 | 检查位置 |
| --- | --- |
| 找不到 `hugo` 命令 | 执行 `command -v hugo` 和 `hugo version`，确认已安装到命令搜索路径 |
| 本地能看到，线上没有 | 检查 `draft`、发布时间、当前分支、是否已推送，以及 [Actions 日志](https://github.com/wongxingjun/wongxingjun.github.io/actions) |
| 图片无法显示 | 检查相对路径、大小写、配图是否已提交，以及网页中的 `/figures/…` 能否直接访问 |
| 搜索结果异常 | 查看本地 `/index.json` 和 `/en/index.json`，检查[索引模板](layouts/_default/index.json)。新增模板后若预览未更新，重启 Hugo |
| 修改宽度、字号和固定站名 | [自定义样式](assets/css/extended/blog.css) |
| 修改构建版本或发布分支 | [Pages 工作流](.github/workflows/pages.yml)，同时更新本地 Hugo 版本和本文档 |

`public/` 是构建产物，已由 Git 忽略，无需手工维护或提交。升级 PaperMod 前请保留项目的 `layouts/` 和 `assets/`，并核对 `themes/PaperMod/` 中对模板路径、社交配置、站点图标、语言切换和标签译名的调整。

### 迁移记录

最初迁移的 42 篇文章中，39 篇来自 [Hexo 存档](https://github.com/wongxingjun/blog/tree/69797da4258cdfa03e4febcec183556c3a77a03f/source)，其余 3 篇及关于页由已发布的 HTML 转换而来。旧年月归档和分页通过 [archives.md](content/archives.md) 的 `aliases` 跳转到完整归档。独立纪念页位于 `static/love/`，仍依赖 `static/lib/jquery/`。
