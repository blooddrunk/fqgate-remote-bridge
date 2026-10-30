# FQGate 2.0.6 原生永久升级交接

日期：2026-10-30（Asia/Taipei）。用户明确授权「同意，并可以永久升级」。
本交接只记录原生安装/启动恢复；Bridge 2.0.6 兼容、账号连接及多账号隔离没有
借此获得资格。**LIVE_MULTI_ACCOUNT_ISOLATION_NOT_QUALIFIED**。

## 结果

已将永久安装 current 切换为精确官方 2.0.6 的 9 文件，原 2.0.5 完整目录保留
在 previous-2.0.5-20261030，原 previous 的 1.0.5 不变。新版已从 current 重新启动，
PID 29224、原生创建时间 2026-10-30T03:45:35.4335430Z；这些是本次历史观察，
未来不得用作停止/采纳其他进程的授权。版本 GET=2.0.6，health=ready，UI 进程
Responding=true。操作者已确认通过托盘正常退出候选进程，切换发生在无 FQGate
和关联 WebView 进程时。没有强行终止原生程序。

| 项目                             | 实测结果                                                                          |
| -------------------------------- | --------------------------------------------------------------------------------- |
| ZIP SHA-256                      | cebbcd42eda73f518080af7457783f4647f69c1c32451409854ff070fd81453f                  |
| EXE SHA-256                      | f69ab04f75c6b2b20e1776aad3cec51c0b4df4658aaf46fd05367f4ec857e8eb                  |
| EXE 大小                         | 58,236,416 字节                                                                   |
| 完整 payload tree                | e98a9ce676a3f149cd0abee6de3b9248d3f4b601621a282819a466079120fd42                  |
| Windows Authenticode             | NotSigned；已说明并由用户接受该精确候选的手动升级，未改变信任门禁                 |
| state / process record           | 实际 2.0.6 artifact；当前启动 PID、路径、七位小数创建时间记录一致，无虚构操作资格 |
| 私有配置 / 映射                  | 原字节保持一致                                                                    |
| 浏览器数据目录                   | 位于 payload 外；当前程序目录未重新出现 FQGate.exe.WebView2                       |
| 实例状态                         | 最后一次 GET 看到实例 1、2 均 disconnected，worker ready；没有重新登录            |
| Windows Listen                   | 未证实。按端口可观测到核验 PID 的 127.0.0.1 端点，不能当作完整 Listen 观测通过    |
| Bridge / real account acceptance | BLOCKED / NOT_EXECUTED，不将原生启动当作查询/扫码/多账号验收                      |

ZIP 精确摘要：cebbcd42eda73f518080af7457783f4647f69c1c32451409854ff070fd81453f。

## 契约调查与保留边界

固定 GET 调查得 124 schemas；不保存原始 OpenAPI/账号响应。查询作用域指纹
617ac95aa71962842c9b552682e70459f00a5cd61147bb10557b95c7b9092ec6，
QR 作用域指纹 7523bf89456396cdb6be5456692bf945c799dff8c7de434ab080843de1131cb7，
均不同于原 2.0.5。没有仅修改常量来启用新版，没有扩大原生或 Bridge 权限。
全局 supportedRange、validatedVersions 及 MP-1 的生产未接入状态保持原样。

调查候选时曾看到三个实例（含 guest），正式重启后看到两个实例；本轮没有发送
Source CRUD。不能据此声称全部 Source/账号/worker 连续性稳定，或推断身份/epoch。
旧 Saved Login 的实际恢复、供应商登录/L2/存储隔离均未验证，程序自身启动可能
更新其内部数据；零计数仅覆盖助手主动发出的认证/修改请求。

## 准备和验证

- 复用 481db65 Bridge 的 44 文件清单并逐文件核验，未覆盖既有 served output。
- 两份 UI 数据分别备份并逐文件核验：376 文件 / 77,734,550 字节，
  317 文件 / 37,902,264 字节。升级前可见 LocalAppData FQGate 数据另备份
  31 文件 / 125,998,738 字节。不能宣称这覆盖所有未知原生存储或供应商会话。
- 候选和正式目录分别核验完整 9 文件，使用单独 stage 并同卷重命名切换，
  未覆盖旧目录。文件切换前明确检查已解析目标属于配置的 fqgate 根目录。
- 原生进程路径/文件摘要/创建时间双采样一致；比较固定身份字段，不把短暂
  已建立连接数量或 PowerShell Hashtable 枚举顺序作为进程身份。
- PowerShell 7 ConvertFrom-Json 自动把 ISO 时间变成 DateTime，最终证据先
  规范化回 UTC 七位小数再比较；原始 record 时间字节没有因此重写。
- 三个人工入口经实际 Windows PowerShell 5.1 ParseFile 检查，正式 2.0.6
  CheckOnly 预检 PASS。早期 UTF-8 无 BOM 错误已修复。
- prototype/diagnostic import audit PASS；文档 format 与 diff 检查 PASS。
  未改生产适配代码，本轮没有把旧 MP-5 的全矩阵/CI 结果当作 2.0.6 资格。
- 自动审批曾拒绝生成含覆盖写入旧进程记录的启动脚本，只有 blocked by policy
  原因；该脚本未生成/执行。最终入口收窄为启动和只读核验。本次实际记录是
  对已启动、已验证进程新建的文件（wx），没有覆盖旧记录。

## 持久启动与下一步

桌面 FQGate 2.0.6 快捷方式指向应用根 start-fqgate-2.0.6.ps1。
恢复目录的 02-start-fqgate.cmd 也指向该入口。只为原生进程设置外部 WebView
目录，不创建系统环境变量、服务或自动启动。入口不会自动覆盖已有进程记录，
未来重启后的 Bridge 记录生命周期应在兼容任务中受控完善。

下一步是精确 2.0.6 的既有只读查询兼容任务：审查新作用域 schema/语义变化，
保留单 connected Source guard、四 caller 权限矩阵和旧版回归。扫码/手机操作、
主动恢复登录、第二账号、Source CRUD、L2 和任何金融状态改变仍需独立授权。

机器收据及脚本在 D:\code\research\fqgate-recovery-20261030；敏感数据仅存在应用
保护备份目录，不提交 Git。permanent-206-installed.json、permanent-206-verification.json、
permanent-206-final-preservation.json 及 native206-contract-census.json 绑定本次结果。
文件回退不代表原生账本、数据格式或供应商会话能够回退；不能绕过反回放检查。
