# B站匿名投稿读取实测

仅核验公开 UP 主「新雨_Paul」（UID `450057491`）的投稿列表，不使用 Cookie、账号密钥或 NAS。

在 Actions 中手动运行 **Anonymous Bilibili probe**。脚本最多请求两次：一次读取投稿，一次核验最新视频的作者和日期；失败立即停止，不自动重试。结果在运行摘要和日志中显示。

使用公开仓库的标准 Ubuntu runner，无第三方依赖，不上传 Actions artifacts，也不配置定时任务。现有 TV 和 Cloudflare 配置不受影响。

本地只检查校验逻辑：

```sh
node --test test/probe.test.mjs
```

只有云端投稿列表和视频详情都核验通过，才考虑后续接入。
