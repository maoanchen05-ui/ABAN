# AI风向标

[阅读本周刊](https://maoanchen05-ui.github.io/ABAN/) · [运行记录](https://github.com/maoanchen05-ui/ABAN/actions/workflows/weekly.yml)

手机竖屏周刊。创刊号为 2026.12.17 至 12.23，共 10 条。首页与每期均为独立静态 HTML，文内配图内嵌。公开站点只部署 public 中的 HTML。收藏仅保存在读者当前浏览器，按期区分。

## 每周更新

周一北京时间 08:00 计划启动（UTC 周一 00:00），统计上周一至周日。GitHub 排队可能延迟。使用 GitHub Actions 仓库密钥 DEEPSEEK_API_KEY，适用于 DeepSeek 官方平台。只在仓库设置中填写，切勿提交到代码。无需 OpenAI 密钥。默认模型 deepseek-flash，可用仓库变量 NEWS_MODEL 更换为支持 JSON 输出的 DeepSeek 模型。

## 运行方式

- publish 仅从归档生成并发布静态网页，不调用付费接口。代码或数据更新触发的发布也不采编。
- check 为付费试跑，检索和编辑上一完整自然周，检查内容，不写入归档、不发布。
- update 和周一定时任务相同。已归档时只重建。每类至多两轮 DeepSeek 搜索，一次文字编辑，遇到空响应或异常格式可额外重试一次。临时错误最多再试两次。搜索和文本处理按 DeepSeek 账户计费。
- 每篇从 22 张主题插图中匹配一张，包含 12 张新增插图和创刊号的 10 张。图库可能重复使用，不调用图片生成接口。

## 内容与存档

只接受来源名单内的 HTTPS 原文。核对网页正文、发布日期与最终地址。排除近四期重复链接。每类目标 3 至 5 条，证据不足可少收。没有合格文章的分类会令当期停止发布，保留上期并尝试在 Issues 报告。自动摘要可能出错，请定期抽查。
期末日期对应 issues 目录下的 JSON 文件，修订归档后可重建。保留创刊号以便使用其插图。提交时不应包含密钥或本地配置。

## 本地验证

使用 Python 3.12 和 Node.js 22。不需要密钥。
```
python -m unittest -v test_weekly
node build.cjs
node verify.cjs
```
