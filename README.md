# B站匿名投稿读取实测

仅核验公开 UP 主「新雨_Paul」（UID `450057491`）的投稿列表，不使用 Cookie、账号密钥或 NAS。

在 Actions 中手动运行 **Anonymous Bilibili probe** 可比较 APP 投稿、匿名 WBI 和 gRPC 视频动态。gRPC 最多读取三页，并核对最多十二个视频的作者与精确发布日期；没有自动重试。

使用公开仓库的标准免费 runner，无第三方依赖，不上传 Actions artifacts。现有 Cloudflare 配置不受影响。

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

2026-12-09，标准 macOS runner 的完整匿名 gRPC 链路通过：读取公开投稿，并通过独立视频详情核对 UID、BV 号和精确发布日期。[成功运行](https://github.com/FenLynn/tv-bilibili-probe/actions/runs/48219168823)

## TV 数据同步

**Collect public uploads** 每天北京时间 08:23、20:23 采集一次公开元数据，使用同样的标准免费 macOS runner。空响应最多恢复一次，之后仍失败则保留原数据。已核验记录按 BV 号合并、按实际发布日期排序，最多保留六十条。

快照位于 `data/450057491.json`。采集不读取 B站 Cookie；发布步骤单独使用 GitHub 自动提供的本仓库临时令牌，不需要填写密钥。最多读取八页动态、核验三十个视频的公开元数据，并从同一作者的公开合集补全目录；每个合集最多加入十项，避免一个系列挤掉其他近期视频。充电专属视频保留公开标题与日期并标识类型，不读取其视频流；个别详情无法核验时跳过，已有记录保留。
