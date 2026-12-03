# srule

个人代理配置库：Shadowrocket / Quantumult X / Egern 三端配置，外加自写规则与脚本。

分流思路一句话：**国内直连，国外走代理**。规则全部来自自建规则库 [QDwbd/rules](https://github.com/QDwbd/rules)（80 个软件，每日维护），本仓库只做配置组装，不再从 blackmatrix7 拉规则。

> ⚠️ 本仓库只提供配置文件，不提供节点。你需要有自己的节点订阅才能使用。

## 目录

- [快速开始](#快速开始)
- [准备工作：节点与证书](#准备工作节点与证书)
- [仓库结构](#仓库结构)
- [分流策略总览](#分流策略总览)
- [Shadowrocket：s.conf 与 rg.conf](#shadowrocketsconf-与-rgconf)
- [Quantumult X：qx/qx.conf](#quantumult-xqxqxconf)
- [Egern：egern.yaml 与 AiMi.yaml](#egernegernyaml-与-aimiyaml)
- [自写规则与脚本](#自写规则与脚本)
- [规则来源与更新](#规则来源与更新)
- [常见问题](#常见问题)
- [致谢与来源](#致谢与来源)
- [免责声明](#免责声明)

## 快速开始

按你用的 App 选一个配置导入。导入后**再添加你自己的节点订阅**，然后在首页选一个节点开启即可。

| 客户端 | 配置文件 | 导入链接 |
| --- | --- | --- |
| Shadowrocket（精简版） | `s.conf` | https://raw.githubusercontent.com/QDwbd/srule/main/s.conf |
| Shadowrocket（完整版） | `rg.conf` | https://raw.githubusercontent.com/QDwbd/srule/main/rg.conf |
| Quantumult X | `qx/qx.conf` | https://raw.githubusercontent.com/QDwbd/srule/main/qx/qx.conf |
| Egern（标准版） | `egern/egern.yaml` | https://raw.githubusercontent.com/QDwbd/srule/main/egern/egern.yaml |
| Egern（AiMi 版） | `egern/AiMi.yaml` | https://raw.githubusercontent.com/QDwbd/srule/main/egern/AiMi.yaml |

### Shadowrocket

1. 打开 Shadowrocket → 下方「配置」→ 右上角 `+` →「从链接下载」。
2. 粘贴上面 `s.conf` 或 `rg.conf` 的链接 → 下载。
3. 回到配置列表，点新配置右侧的 `ⓘ` 确认已选中（或点配置名切换到它）。
4. 回首页 → 添加节点（见下），选一个节点，打开顶部开关。
5. 首次启动会提示安装 VPN 配置文件，点「好」→「允许」。

> `s.conf` 与 `rg.conf` 的区别见 [Shadowrocket 一节](#shadowrocketsconf-与-rgconf)。简单说：`s.conf` 精简无注释，带 Pixiv 分组和漫画广告拦截；`rg.conf` 带完整中文注释，适合想看懂每一行的人。

### Quantumult X

1. 打开 Quantumult X → 右下角「⚙️」→「配置文件」→ 右上角下载图标。
2. 粘贴 `qx/qx.conf` 的链接 → 下载。
3. 回主界面添加节点订阅（右下角「⚙️」→「节点」→ 右上角 `+` →「订阅」），选一个节点开启。

### Egern

1. 打开 Egern → 下方「配置」→ 右上角 `+` →「从 URL 导入」。
2. 粘贴 `egern.yaml` 或 `AiMi.yaml` 的链接 → 导入。
3. 回首页添加节点订阅，选一个节点开启。

> `egern.yaml` 与 `AiMi.yaml` 的区别见 [Egern 一节](#egernegernyaml-与-aimiyaml)。简单说：AiMi 版多了漫画站分流与广告拦截，少了节点信息与解锁检测两个小组件。

## 准备工作：节点与证书

### 添加节点订阅

三个客户端的配置里都没有节点，`[Proxy]` / `server_remote` / `PROXY` 策略组都是空的，必须自己加：

1. 从机场或自建服务拿到订阅链接（以 `http://` 或 `https://` 开头，支持 SS / SSR / V2Ray / Trojan / Hysteria2 等常见协议）。
2. 在客户端里找到「添加订阅」入口粘贴链接，更新后节点列表里会出现节点。
3. 在首页或策略组里选一个延迟低的节点。策略组默认选第一个可用节点（`select=0`）。

订阅更新失败时先看 [常见问题](#常见问题)里的订阅异常一节。

### HTTPS 解密（MITM）证书：去广告、重写、脚本功能的前提

本仓库的去广告与脚本功能（小红书去广告、开屏净化、重写规则等）都需要对 HTTPS 流量解密，没装证书时这些功能**静默不生效**，分流本身不受影响。

**Shadowrocket**

1. 配置 → 点当前配置的 `ⓘ` →「HTTPS 解密」→「证书」→「生成新的 CA 证书」→「安装证书」。
2. 按提示去手机「设置」→「已下载描述文件」安装。
3. 手机「设置」→「通用」→「关于本机」→「证书信任设置」→ 开启对应 Shadowrocket 证书的完全信任。

**Quantumult X**

1. 「设置」→「MITM」→「生成证书」。
2. 按提示安装描述文件，再去「设置」→「通用」→「关于本机」→「证书信任设置」里开启信任。
3. 回到 Quantumult X「设置」→「MITM」，确认开关已开启。本配置里 `skip_validating_cert = true`，证书验证失败也不会阻断连接。

**Egern**

Egern 配置内置了 CA 证书（`ca_p12: egern.p12`，密码 `egern`），导入配置后按 App 内提示安装并信任即可，不需要手动生成。

> ⚠️ 证书只装在你自己的设备上，不要把导出的 `.p12` 文件发给别人。换设备后重新生成/安装。

## 仓库结构

```
srule/
├── README.md                 本文件
├── s.conf                    Shadowrocket 配置（精简版，83 行）
├── rg.conf                   Shadowrocket 配置（完整版，233 行，带中文注释）
├── xhs.module                小红书去广告模块（Surge / Shadowrocket 用）
├── ai.list                   历史遗留的 AI 规则（见下文，不再被任何配置引用）
├── manhua.list               漫画站广告域名（REJECT 用）
├── qx/
│   └── qx.conf               Quantumult X 配置（129 行）
└── egern/
    ├── egern.yaml            Egern 配置（标准版，308 行）
    ├── AiMi.yaml             Egern 配置（AiMi 版，299 行）
    ├── xhs.js                小红书去广告脚本（Egern / Surge / Shadowrocket 通用）
    ├── xhs.sgmodule          小红书去广告模块（Egern 用）
    ├── huilv.js              汇率小组件脚本
    ├── jiedian.js            节点信息小组件脚本
    ├── jiesuo.js             解锁检测小组件脚本
    ├── tc.js                 节日倒计时小组件脚本
    ├── tc.sgmodule           节日倒计时模块（Egern 用）
    ├── pingme.js             PingMe 签到脚本
    ├── wetalk.js             WeTalk 签到脚本
    └── PingMe.sgmodule       PingMe / WeTalk 每日签到模块（Egern 用）
```

## 分流策略总览

三个客户端的分流逻辑是同一套，只是写法不同。核心是：**国内直连，国外走代理**。

### 直连（DIRECT）

| 内容 | 说明 |
| --- | --- |
| ChinaMax 规则集 | 国内网站与服务（`QDwbd/rules` 的 ChinaMax.list + ChinaMax_Domain.list） |
| Apple / AppleID | 苹果服务与 Apple ID 相关域名 |
| SteamCN | Steam 国服相关域名 |
| Lan | 内网主机名（`corp` / `home` / `internal` / `intranet` / `lan` / `local` / `localhost`） |
| 内网 IP 段 | `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`、`127.0.0.0/8` 等 |
| GEOIP CN | 解析出的 IP 归属地为中国 |
| seagm | `DOMAIN-KEYWORD,seagm` 单独直连 |
| 银行与系统域名 | `skip-proxy` 里还强制直连 `*.ccb.com`、`*.abchina.com.cn`、`*.psbc.com`、`captive.apple.com`、`www.baidu.com` 等（Shadowrocket `[General]`） |

### 走代理（PROXY）

| 内容 | 说明 |
| --- | --- |
| AI | ChatGPT / Claude / Gemini / DeepSeek / Grok / Muse 等 AI 服务，走 AI 策略组 |
| Telegram / YouTube / Netflix / Disney+ / HBO / TikTok / Spotify / PayPal / Twitter / Facebook / Amazon / Pixiv | 各自独立的策略组，可单独选节点 |
| 谷歌服务 | Google 全家桶，走「谷歌服务」组 |
| 游戏平台 | Sony / Nintendo / Epic / Game，走「游戏平台」组 |
| 微软服务 | Microsoft 全家桶，走「微软服务」组（**走代理**，不是直连） |
| Steam（国际）/ GitHub / Global | 走 PROXY |
| 其他一切 | `FINAL,PROXY` 兜底，匹配不到任何规则的流量全部走代理 |

### 规则匹配顺序（从上到下，先匹配先生效）

```
seagm（直连）→ AI → 漫画广告拦截（REJECT，仅 s.conf / QX / AiMi）
→ ChinaMax（直连）→ Apple / AppleID（直连）
→ 各服务独立分组（Telegram / Pixiv / YouTube / Netflix / Disney+ / HBO / TikTok / Spotify / PayPal / Twitter / Facebook / Amazon / 谷歌服务 / 游戏平台 / 微软服务）
→ SteamCN（直连）→ Steam / GitHub / Global（代理）
→ Lan（直连）→ 内网 IP（直连）→ GEOIP CN（直连）
→ FINAL,PROXY（兜底）
```

注意两点：

1. **AI 规则放在 ChinaMax 之前。** 部分 AI 服务用了国内能访问的域名（如 bing.com），放后面会被 ChinaMax 抢走而直连失败。
2. **策略组里可以手动改节点。** 每个服务分组默认跟随订阅节点（`select,PROXY`），点分组名可以单独给某个服务换节点，例如给 Netflix 单独选一个解锁好的节点。Spotify / PayPal / Amazon / 游戏平台分组里还备有 DIRECT 选项，不想走代理时可以手动切直连。

## Shadowrocket：s.conf 与 rg.conf

### 两个文件怎么选

| | s.conf（精简版） | rg.conf（完整版） |
| --- | --- | --- |
| 行数 | 83 行 | 233 行 |
| 注释 | 无 | `[Proxy Group]` 与 `[Rule]` 有完整中文注释，适合学习 |
| 策略组 | 16 个（含 Pixiv） | 15 个（**没有 Pixiv**） |
| 规则集 | 28 条 RULE-SET | 27 条 RULE-SET（**没有 Pixiv**） |
| 漫画广告拦截 | 有（`manhua.list` → REJECT，`18comic` 域名走代理） | 没有 |
| URL 重写 | 一条合并正则 | 两条分开的规则 |
| MITM 主机名 | `*.google.cn,*.g.cn` | `*.google.cn` |

> 也就是说 `rg.conf` 并不是 `s.conf` 的超集：它多了注释，少了 Pixiv 分组/规则和漫画拦截。**用 Pixiv 或要拦截漫画广告的选 `s.conf`；想看懂配置、逐行学习规则写法的选 `rg.conf`。**

### [General] 关键设置（两个文件相同）

| 设置 | 值 | 作用 |
| --- | --- | --- |
| `bypass-system` | `true` | 旁路系统流量，避免推送通知延迟等系统问题 |
| `skip-proxy` | 内网段 + `captive.apple.com` + 银行域名 + `www.baidu.com` | 这些域名强制不走代理，由 TUN 直接处理 |
| `tun-excluded-routes` | 保留地址、组播地址等 | TUN 不接管这些路由 |
| `dns-server` | `https://doh.pub/dns-query`、`https://dns.alidns.com/dns-query`、`223.5.5.5`、`119.29.29.29` | DNS 覆写：优先 DoH，兼顾速度与隐私 |
| `fallback-dns-server` | `system` | 覆写 DNS 失败或超时 2 秒后回退系统 DNS |
| `ipv6` / `prefer-ipv6` | `false` | 关闭 IPv6，避免部分节点 IPv6 不通导致的问题 |
| `hijack-dns` | `8.8.8.8:53,8.8.4.4:53` | 劫持发往 Google DNS 的请求，改走上面配置的 DNS |
| `udp-policy-not-supported-behaviour` | `REJECT` | 不支持 UDP 的策略直接拒绝 |
| `icmp-auto-reply` | `true` | 自动回复 ICMP（ping） |

### [Proxy Group] 策略组

16 个组（`rg.conf` 为 15 个，无 Pixiv），全部是 `select` 类型，默认选第一个节点，延迟测试地址为 `http://www.gstatic.com/generate_204`，测试周期 86400 秒（1 天）、超时 5 秒。

| 分组 | 备选策略 | 备注 |
| --- | --- | --- |
| AI | PROXY | ChatGPT / Claude / Gemini 等 |
| Telegram | PROXY | |
| Pixiv（仅 s.conf） | PROXY | |
| YouTube | PROXY | |
| Netflix | PROXY | 解锁情况看 Egern 的解锁检测，或 QX 的流媒体解锁查询 |
| Disney+ | PROXY | |
| HBO | PROXY | |
| TikTok | PROXY | |
| Spotify | PROXY、DIRECT | |
| PayPal | PROXY、DIRECT | |
| Twitter | PROXY | |
| Facebook | PROXY | |
| Amazon | PROXY、DIRECT | |
| 谷歌服务 | PROXY | Google 搜索、Gmail、Drive 等 |
| 游戏平台 | PROXY、DIRECT | Sony / Nintendo / Epic / Game |
| 微软服务 | PROXY、DIRECT | 默认走代理 |

> 策略组名必须和规则里写的完全一致（包括大小写）。例如规则写 `Disney+`，分组就必须叫 `Disney+`，写成 `DISNEY+` 会找不到分组。

### [Rule] 规则

按 [分流策略总览](#分流策略总览)里的顺序排列，全部引用远程规则集（`RULE-SET` / `DOMAIN-SET`，地址见 `QDwbd/rules` 仓库），本地只写了三条：`DOMAIN-KEYWORD,seagm,DIRECT`、`DOMAIN-KEYWORD,18comic,PROXY`（仅 s.conf）、`GEOIP,CN,DIRECT`，最后 `FINAL,PROXY` 兜底。

规则类型说明（`rg.conf` 里有逐条注释，这里只列本配置实际用到的）：

- `DOMAIN`：精确匹配一个域名。
- `DOMAIN-SUFFIX`：匹配域名后缀，如 `DOMAIN-SUFFIX,example.com` 能匹配 `a.example.com`。
- `DOMAIN-KEYWORD`：匹配域名中包含的关键词。
- `RULE-SET`：引用远程规则集文件，文件内容本身带规则类型。
- `DOMAIN-SET`：引用远程域名集文件，文件内容只有域名、没有规则类型。
- `GEOIP`：按解析出的 IP 归属地匹配。
- `FINAL`：前面全都没匹配到时走这条。

### [URL Rewrite] 与 [MITM]

- `g.cn` / `google.cn` → 302 跳转到 `https://www.google.com`（国内版 Google 域名经常被干扰，直接跳国际版）。
- MITM 主机名只写了 `*.google.cn,*.g.cn`（`rg.conf` 只有 `*.google.cn`），即只对这两个域名解密，其他重写/脚本功能由模块提供。
- `rg.conf` 里还有一条被注释掉的全局 QUIC 拦截规则（`AND,((PROTOCOL,UDP),(DST-PORT,443)),REJECT-NO-DROP`），默认不启用。HTTP/3（QUIC）走 UDP，部分网络下 UDP 优先级很低、表现很差，屏蔽后可强制回退到 HTTP/2。需要时去掉行首的 `#` 即可启用。

### 日常操作

- **更新规则集**：配置 → 点配置的 `ⓘ` → 规则 → 右上角更新；或删除配置重新下载。规则集是远程链接，更新配置即拉取最新规则。
- **测速选节点**：首页 → 连通性测试，选延迟低的节点；也可以在策略组里手动指定。
- **延迟测试方法**：设置 → 延迟测试方法 → 选 `CONNECT`（默认的 ICMP 在部分节点上不准）。

## Quantumult X：qx/qx.conf

### [policy] 策略组

15 个静态策略组，全部初始指向 `proxy`（订阅节点）：AI、Telegram、Pixiv、YouTube、Netflix、Disney、HBO、TikTok、Spotify、PayPal、Twitter、Facebook、Amazon、谷歌服务、游戏平台。注意 QX 里 Disney 分组叫 `Disney`（Shadowrocket 里叫 `Disney+`），不要混淆。

### [filter_remote] 远程分流（28 条）

| 分流 | 策略 | 更新周期 |
| --- | --- | --- |
| manhua（本仓库 `manhua.list`） | reject | 2 天 |
| AI | AI 组 | 2 天 |
| ChinaMax | direct | 2 天 |
| Apple / AppleID | direct | 2 天 |
| Telegram / Pixiv / YouTube / Netflix / Disney / HBO / TikTok / Spotify / PayPal / Twitter / Facebook / Amazon | 各自的组 | 2 天 |
| Google | 谷歌服务组 | 2 天 |
| Sony / Nintendo / Epic / Game | 游戏平台组 | 2 天 |
| Microsoft | proxy | 2 天 |
| SteamCN | direct | 2 天 |
| Steam / GitHub / Global | proxy | 2 天 |
| Lan | direct | 2 天 |

全部使用 QX 原生格式（`HOST` / `HOST-SUFFIX` / `HOST-KEYWORD` / `IP-CIDR` / `IP6-CIDR`），由 `QDwbd/rules` 的构建脚本从同一份规则自动生成，与 Shadowrocket 版规则数与顺序一致。

### [filter_local] 本地分流（在远程规则之前生效）

```
host-keyword, seagm, direct
host, ad.12306.cn, direct
host, sdkapp.uve.weibo.com, direct
host-keyword, github, proxy
host-keyword, 18comic, proxy
ip-cidr, 10.0.0.0/8, direct
ip-cidr, 127.0.0.0/8, direct
ip-cidr, 172.16.0.0/12, direct
ip-cidr, 192.168.0.0/16, direct
ip-cidr, 224.0.0.0/24, direct
ip-cidr, 182.254.116.0/24, direct
geoip, cn, direct
final, proxy
```

### [rewrite_remote] 第三方重写（18 条，全部来自 ddgksf2013 等上游）

去广告与功能增强，默认全部开启，更新周期 1 天：

| 名称 | 作用 |
| --- | --- |
| 哔哩广告净化 Lite | Bilibili 去广告 |
| Spotify 音乐 VIP | Spotify 解锁音质（≤高） |
| 墨鱼专属 VIP | 部分 App 的 VIP 功能 |
| 墨鱼去开屏 2.0 | 去开屏广告 |
| 彩云天气净化 | 彩云天气去广告 |
| 知乎净化助手 | 知乎去广告 |
| 油管去广告 | YouTube 去广告 |
| 微博去广告 | 微博去广告 |
| 喜马拉雅去广告 | 需卸载重装 App 后生效 |
| 高德地图净化 | 需卸载重装 App 后生效 |
| 网易云净化 | 网易云音乐去广告 |
| 闲鱼净化 | 需卸载重装 App 后生效 |
| Safari 超级搜索 | Safari 搜索增强 |
| 豆瓣网页观影快捷跳转 | 豆瓣页面跳转 |
| Google 重定向 | Google 搜索重定向 |
| 小红书净化+去水印 | 小红书去广告、去水印（与本仓库的 `xhs.js` 是两套实现，QX 用这套） |
| 百度网盘净化 | 百度网盘去广告 |
| 微信解锁被屏蔽的 URL | 微信内打开被屏蔽的链接 |

> 标注「卸载重装」的几项是因为重写脚本依赖 App 首次启动时下发的配置，旧缓存会盖住脚本效果，重装后才能生效。

### [task_local] 定时任务

| 任务 | 作用 |
| --- | --- |
| 流媒体解锁查询 | 检测当前节点能解锁哪些流媒体（Netflix / Disney+ 等） |
| 节点纯净度详情 | 检测节点 IP 的纯净度（是否被标记为机房/代理 IP） |

点任务可手动运行，结果以通知形式展示。

### [general] 与 [dns]

- `server_check_url`：`http://www.gstatic.com/generate_204`（节点延迟测试地址）。
- `udp_drop_list = 443, STUN, QUIC`：丢弃 443 端口的 UDP 流量（含 QUIC / STUN），强制回退 HTTP/2，解决部分网络下视频卡顿、加载慢的问题。
- `excluded_routes`：排除组播与部分游戏服务器 IP，不走代理。
- `dns_exclusion_list`：`*.10099.com.cn`、`*.cmpassport.com` 等运营商域名不走代理 DNS。
- DNS：`223.5.5.5`、`119.29.29.29`、`114.114.114.114`；`*.icloud.com`、`*.tencent.com`、`*.weixin.com` 强制走 `119.29.29.29`；`no-ipv6` 关闭 IPv6。
- `profile_img_url`：配置文件头像（GitHub 标志）。
- `resource_parser_url`：资源解析器（KOP-XIAO 的 `resource-parser.js`），用于解析订阅与规则。

### [http_backend] 与 [mitm]

- BoxJS 后端默认关闭（`enabled=false`），需要时手动开启。
- MITM：`skip_validating_cert = true`；`hostname` 里是排除列表（`-testflight.apple.com`、`-*.fcbox.com` 等，这些域名不解密）。

## Egern：egern.yaml 与 AiMi.yaml

### 两个文件怎么选

| | egern.yaml（标准版） | AiMi.yaml（AiMi 版） |
| --- | --- | --- |
| 策略组 | 17 个（PROXY + 16 个服务组） | 相同 |
| 规则 | 29 条 rule_set | 多 2 条：`18comic` 关键词走代理 + `manhua.list` 拦截 |
| 小组件 | 汇率、节点信息、解锁检测 | 只有汇率 |
| 模块 | 8 个（含 wloc，已禁用） | 7 个（无 wloc） |
| 适合 | 想看节点信息、解锁检测的人 | 主要看漫画、追求简洁的人 |

### 策略组

`PROXY` 是外部策略组（即你的订阅节点），其余 16 个是 `select` 类型，每组默认只含 `PROXY` 一个选项（即跟随订阅节点），可在界面上手动切换：Telegram、AI、Pixiv、YouTube、Netflix、Disney、HBO、TikTok、Spotify、PayPal、Twitter、Facebook、Amazon、谷歌服务、游戏平台、微软服务。分组图标来自 LovedGM 的 Quantumult X 图标库。

### 规则

与 Shadowrocket 同一套顺序（见 [分流策略总览](#分流策略总览)），用 Egern 的 YAML 写法表达：`rule_set` 引用 `QDwbd/rules` 的 Shadowrocket 格式列表，`domain_keyword`、`ip_cidr`、`geoip`、`default` 对应 Shadowrocket 的同名规则。`default: PROXY` 兜底。

### 小组件（widgets）

在 Egern 首页长按添加小组件，脚本由本仓库提供：

| 小组件 | 脚本 | 作用 |
| --- | --- | --- |
| 汇率 | `egern/huilv.js` | 实时汇率换算（数据来自 Frankfurter 开源汇率接口，支持 USD / CNY / JPY / EUR / GBP / HKD） |
| 节点信息 | `egern/jiedian.js` | 显示当前节点的出口 IP、归属地、运营商（数据来自 ip-api.com） |
| 解锁检测 | `egern/jiesuo.js` | 检测当前节点对 Netflix、Disney+、ChatGPT、Claude、Gemini 的解锁情况 |

> AiMi.yaml 只有汇率小组件，没有节点信息与解锁检测。

### 模块（modules）

| 模块 | 状态 | 作用 |
| --- | --- | --- |
| 小红书去广告 | 启用 | 本仓库 `egern/xhs.sgmodule`，见下文 |
| PingMe / WeTalk 签到 | 启用 | 本仓库 `egern/PingMe.sgmodule`，见下文 |
| PluginHub | 启用 | 第三方插件中心（158212892/QuantumultXMark） |
| Script-Hub | 启用 | 脚本仓库（Script-Hub-Org/Script-Hub） |
| 节日倒计时 | 启用 | 本仓库 `egern/tc.sgmodule`，见下文 |
| Net Speed | 启用 | 网速面板（GetSomeCats） |
| Sub-Store | 启用 | 订阅管理与转换（QingRex/LoonKissSurge） |
| 位置模拟（wloc） | **禁用** | Yu9191 的 wloc，默认关闭；开启后会把定位模拟到东京（经度 139.764720，纬度 35.672013），需要改坐标时在模块参数里改 |

### 内置证书

`mitm` 里已写好 `ca_p12: egern.p12`（密码 `egern`），导入配置后按提示安装并信任即可。

## 自写规则与脚本

### manhua.list：漫画广告拦截

8 条 `DOMAIN-SUFFIX` 广告域名（如 `pubadx.one`、`pubfuture-ad.com` 等），在 `s.conf`、QX、`AiMi.yaml` 里以 `REJECT` 引用。作用是屏蔽漫画站的广告请求，不是漫画站本身的分流（漫画站域名走代理，见 `18comic` 规则）。

### ai.list：历史遗留文件

74 行 AI 相关域名，曾是本仓库自写的 AI 分流列表。**现在已不再被任何配置引用**——AI 规则统一改由 `QDwbd/rules` 的 `AI.list` 提供。文件暂时保留，仅作备份与对照，不要手动引用它。

### 小红书去广告：xhs.js / xhs.module / xhs.sgmodule

- **脚本** `egern/xhs.js`：基于 fmz200/wool_scripts 2026-06-05 版原样同步，过滤首页推荐、视频流、搜索结果里的广告与直播，关图片/视频水印，加视频下载按钮，清开屏广告与搜索横幅/热搜。另有一处本地补充：v4 视频流的广告过滤（上游新版删掉了这段，本仓库加了回来，下次同步上游时注意保留）。
- **Surge / Shadowrocket 模块** `xhs.module`：含 5 条广告域名拦截 + QUIC 拦截、Map Local 与 12 条脚本，MITM 主机名覆盖 `edith` / `rec` / `www` / `so` / `ci` × `xiaohongshu.com` / `rnote.com`。
- **Egern 模块** `egern/xhs.sgmodule`：同样 12 条脚本 + 保留的关注推荐过滤 + response_jq 处理搜索横幅，MITM 主机名 10 个。

使用方法：Shadowrocket 在「配置」→「模块」里添加 `xhs.module` 的链接；Egern 已在 `egern.yaml` / `AiMi.yaml` 的 modules 里默认启用。需要先装好 MITM 证书，否则脚本不生效。

> 注意事项：脚本按上游 2026-06-05 版的接口字段编写，未在真机上逐项验证；若小红书更新后某处失效，以上游更新为准。

### PingMe / WeTalk 每日签到：pingme.js / wetalk.js / PingMe.sgmodule

- **定时任务**：每 2 小时运行一次（`0 */2 * * *`），自动完成 PingMe 与 WeTalk 的每日签到。
- **Token 抓取**：首次使用时打开 PingMe / WeTalk App，脚本通过 `queryBalanceAndBonus` 请求自动抓取并保存 token，之后定时任务用保存的 token 签到。
- **开关**：模块参数里可分别开关 PingMe 任务、WeTalk 任务、token 抓取，以及修改定时时间。

### 节日倒计时：tc.js / tc.sgmodule

桌面小组件，显示下一个节日还有多少天，附一句节日祝福。内置 2026–2027 年的元旦、春节、元宵、清明、劳动节、端午、中秋、国庆日期，更新周期 6 小时。

### 其他 Egern 脚本

| 脚本 | 作用 |
| --- | --- |
| `huilv.js` | 汇率小组件：Frankfurter 接口实时汇率，支持 USD / CNY / JPY / EUR / GBP / HKD |
| `jiedian.js` | 节点信息小组件：出口 IP、国家、城市、运营商（ip-api.com） |
| `jiesuo.js` | 解锁检测小组件：Netflix、Disney+、ChatGPT、Claude、Gemini 的解锁状态与节点 IP 信息 |

## 规则来源与更新

### 规则库 QDwbd/rules

- 地址：https://github.com/QDwbd/rules
- 内容：80 个软件的规则，分 Shadowrocket / Surge / Quantumult X / Clash 四种格式，由构建脚本从同一份规则自动生成。
- 维护：每天约 08:15（Asia/Shanghai）定时检查更新，有改动才汇报。
- 引用方式：三个客户端的配置都直接引用该仓库的 raw 链接（`https://raw.githubusercontent.com/QDwbd/rules/main/rule/<客户端>/<软件>/<软件>.list`），更新配置即更新规则。

### 本仓库的更新

- 配置文件本身（策略组、分流顺序、模块）有改动时，重新下载配置链接即可。
- 规则集是远程引用，不用手动改文件；但 Shadowrocket / QX / Egern 各自有缓存，更新后如果没变化，手动点一次「更新配置」或「更新规则」。

## 常见问题

### 订阅异常（forbidden / not found / service unavailable）

- `forbidden`：订阅被重置或 token 错误，重新获取订阅链接。
- `not found`：路径错误，检查链接是否复制完整。
- `service unavailable`：域名错误或被运营商屏蔽，换个网络或用代理模式添加订阅。
- 通用办法：全局路由切代理后更新订阅；或切换 Wi-Fi / 流量后重试。

### 规则不生效 / 网站还是直连或还是走代理

1. 检查当前用的配置是不是本仓库的（配置列表里确认已选中）。
2. 检查规则顺序：AI 规则在 ChinaMax 之前，服务专属规则在 Global 之前，靠后的规则会被靠前的抢走。
3. Shadowrocket「配置」→「规则」里可以测试某个域名命中哪条规则。
4. 刚更新完规则集可能有缓存，等几分钟或手动更新一次。

### 去广告 / 小红书脚本不生效

1. 先确认 MITM 证书已安装**并信任**（只安装不信任等于没装）。
2. 确认模块已启用：Shadowrocket「配置」→「模块」里 `xhs.module` 是开启状态；Egern「配置」→「模块」里小红书模块是开启状态。
3. 杀掉 App 后台重进一次（部分重写依赖 App 首次启动下发的配置）。
4. QX 的几项标注「卸载重装」的功能需要重装 App。

### 微信转圈 / 银行 App 打不开

- 微信、银行类 App 对代理敏感。本配置已把 `*.ccb.com`、`*.abchina.com.cn`、`*.psbc.com`、`captive.apple.com`、`www.baidu.com` 强制直连（Shadowrocket `skip-proxy`）。
- 若仍有问题，把对应 App 设为直连：Shadowrocket「配置」→「规则」里加 `USER-AGENT` 或 `DOMAIN-SUFFIX` 规则指向 DIRECT；或在首页用「全局路由」临时切直连。

### 节点延迟很高 / 视频卡顿

- 换节点，或在策略组里给对应服务单独指定节点。
- QX 默认丢弃 443 端口 UDP（QUIC），`rg.conf` 里有注释掉的全局 QUIC 拦截规则可按需启用。
- 设置 → 延迟测试方法选 `CONNECT`，ICMP 测试在部分节点上不准。

### VPN 自动断开

- iOS 后台杀进程、网络切换、其他 VPN 冲突都可能导致断开。检查是否同时开了其他 VPN App，重启手机后重连。
- 长期断开可尝试在「设置」→「按需求连接」里配置自动重连规则。

### 模块消失 / 模块失效

- 模块是远程链接，作者删库或改名后会失效，重新下载配置或检查模块链接是否还能打开。
- Shadowrocket 更新 App 后偶有模块缓存问题，删除配置重新导入可解决。

## 致谢与来源

| 内容 | 来源 |
| --- | --- |
| 小红书去广告脚本 | [fmz200/wool_scripts](https://github.com/fmz200/wool_scripts) |
| QX 去广告与功能重写 | [ddgksf2013/Rewrite](https://github.com/ddgksf2013/Rewrite) 等 |
| QX 资源解析器 | [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) |
| 流媒体解锁查询 | [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX)（streaming-ui-check.js） |
| 位置模拟模块 | [Yu9191/wloc](https://github.com/Yu9191/wloc) |
| Script-Hub | [Script-Hub-Org/Script-Hub](https://github.com/Script-Hub-Org/Script-Hub) |
| Sub-Store | [QingRex/LoonKissSurge](https://github.com/QingRex/LoonKissSurge) |
| 网速面板 | [GetSomeCats/GetSomeCats](https://github.com/GetSomeCats/GetSomeCats) |
| 插件中心 | [158212892/QuantumultXMark](https://github.com/158212892/QuantumultXMark) |
| 图标 | [LovedGM/Quantumult-X-TuBiao](https://github.com/LovedGM/Quantumult-X-TuBiao) |

## 免责声明

- 本仓库仅供个人学习与使用，配置与脚本均来自公开来源或自写，版权归原作者所有。
- 去广告与解锁检测类功能依赖第三方服务与 App 接口，App 更新后可能失效。
- 请遵守当地法律法规与各 App 的使用条款，因使用本仓库配置产生的任何问题由使用者自行承担。
