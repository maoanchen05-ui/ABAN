# AI风向标

[阅读本周刊](https://maoanchen05-ui.github.io/ABAN/) · [运行记录](https://github.com/maoanchen05-ui/ABAN/actions/workflows/weekly.yml)

手机竖屏周刊。创刊号为 2026.12.17 至 12.23，共 10 条。首页与每期均为独立静态 HTML，文内配图内嵌。公开站点只部署 public 中的 HTML。收藏仅保存在读者当前浏览器，按期区分。

## 每周更新

每周一北京时间 08:00 计划启动，统计上周一到周日。使用仓库密钥 OPENAI_API_KEY。定时任务会产生 API 费用，调度可能延迟。

## 手动运行与费用

- publish 只重建并发布现有内容，不请求 OpenAI。
- check 搜索并核验最近完整自然周，调用付费文字模型和网页搜索，不配图、不归档、不发布。
- update 等同周一任务。正常一期最多发出 5 次搜索请求、5 次编辑请求和 25 次配图请求，搜索请求可多次调用搜索工具。限流和部分服务错误最多再试两次。已归档同一期时直接重建，不会重复采编。未归档的失败重跑可能再次产生费用。
- 默认模型 gpt-5.4-mini 和 gpt-image-2.6-flare。在 Actions 的 Variables 中可配置 NEWS_MODEL 和 IMAGE_MODEL，需分别支持 Responses 网页搜索及结构化输出、Images API 的 WebP 横图。更换模型会影响费用。

## 内容规则

从列出的机构站、论文库、媒体站搜索，交叉检查搜索来源、最终页面、可读正文和日期。无明确时间的文章按来源所标日期处理。仅收录有 HTTPS 原文的内容，拒绝未核验和被访问限制的文章。对近四期的原文链接去重。模型根据原文撰写中文摘要并判断是否重复，仍可能有误，建议定期抽查。

每类目标 3 至 5 条，可少收。任何一类缺失、图片或构建失败时，不部署不完整周刊。运行失败会尝试创建 GitHub Issue，可在 Actions 查看日志。若已提交当期数据但发布失败，请重跑 publish。若需要修订，修改对应 issues/YYYY-MM-DD.json 后提交。日期为期末日期。每期主图与正文以单文件方式归档，配图占用的仓库空间会随时间增加。

## 本地验证

使用 Python 3.12 与 Node.js 22。无需额外安装依赖，也不需要密钥。

```
python -m unittest -v test_weekly
node build.cjs
node verify.cjs
```

用浏览器打开 public/index.html。正式发布时只上传 public 目录。首次上线后，检查五个分类、搜索、收藏和原文跳转，下一期发布后检查往期选择。
