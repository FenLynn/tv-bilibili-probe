# B站匿名投稿读取实测

仅核验公开 UP 主「新雨_Paul」（UID `450057491`）的投稿列表，不使用 Cookie、账号密钥或 NAS。

在 Actions 中手动运行 **Anonymous Bilibili probe**。当前比较 APP 投稿、匿名 WBI 和 gRPC 视频动态三条路线，每条只尝试一次，最多七次协议调用；复用相同视频的详情核验，不自动重试。结果在运行摘要和日志中显示。

使用公开仓库的标准 Ubuntu runner，无第三方依赖，不上传 Actions artifacts，也不配置定时任务。现有 TV 和 Cloudflare 配置不受影响。

本地只检查校验逻辑：

```sh
node --test test/*.test.mjs
```

只有云端投稿列表和视频详情都核验通过，才考虑后续接入。

## 实测结果

2026-12-09，标准 Ubuntu runner 的校验测试通过；匿名投稿请求返回 **HTTP 412**，脚本立即停止，未请求视频详情，也未自动重试。此次未满足接入 TV 的条件。

[查看本次真实运行记录](https://github.com/FenLynn/tv-bilibili-probe/actions/runs/48194944689)

此结果只说明本次匿名投稿接口在该 runner 上受到限制，不代表所有匿名接口或所有云端出口均不可用。

协议定义参考 [BAC](https://incredibleworld.github.io/bilibili-API-collect/docs/user/space.html) 和 [RSSWorker](https://github.com/yllhwa/RSSWorker)。gRPC 测试使用 Node 原生 HTTP/2 和标准证书校验，不读取账号、Cookie 或 APP access key。

视频动态可能包含直播回放，与普通投稿列表分别记录，不将两者混为同一数据源。
