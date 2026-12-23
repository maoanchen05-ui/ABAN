# AI风向标

[打开手机资讯页](https://maoanchen05-ui.github.io/ABAN/) · [自动更新记录](https://github.com/maoanchen05-ui/ABAN/actions/workflows/weekly.yml)

每天北京时间 08:00 计划启动，GitHub 排队可能延迟。每日检索最近七天，优先选新消息，排除过去两周已经收录的原文。每日目标 10 到 20 条，每类至多 4 条，新闻不足时允许少选。日报前三条显示头条标签，按各类推荐顺序交替编排，同一轮优先近期消息。首页用最近七天的已收录消息补充缺少的类别和不足十条的版面，标为回顾。文章中的日期按原文发布日期显示。

周一汇编上周一至周日的报道，按原始日期过滤、去重，最多 15 条。任务延迟时可补齐上周周刊，不额外请求模型。没有合格新稿时保留最近一期日报。周刊、日报与创刊号都保留独立链接。

## 运行和费用

仓库使用 Actions 密钥 DEEPSEEK_API_KEY 和可选变量 NEWS_MODEL，默认 deepseek-flash。仅通过 GitHub 仓库设置保存密钥。每天至多 10 次 DeepSeek 搜索及 5 次文字采编请求，空响应或临时错误可能重试。按 DeepSeek 账户计费。使用已有 22 张主题插图，不请求付费绘图。内容由模型生成，建议定期抽查。

- publish 从存档重建、发布网页，不请求 DeepSeek。
- check 付费试跑，不发布或写入存档。
- update 与定时任务相同，已有当日日报时跳过重复采编。

每期由 issues 目录下的 JSON 生成。保留创刊号与 illustrations.json 供图库使用。网站只部署静态文件，无需应用服务器。发现页从 GitHub 提取近期高星项目，接口不可用时展示固定精选。榜单为本站七天内原文数量统计，另有第三方模型评测入口。浏览器本地保存收藏、阅读记录与偏好。

## 本地验证

Python 3.12 和 Node.js 22，无需额外依赖。

```
python -m unittest -v test_weekly
node build.cjs
node verify.cjs
```
