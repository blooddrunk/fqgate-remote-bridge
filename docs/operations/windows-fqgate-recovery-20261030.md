# FQGate 2.0.6 使用与升级说明

更新日期：2026-10-30。原生程序已永久升级到 2.0.6，并从正式安装路径启动。

后续兼容维护：精确 2.0.6 适配代码与独立构建已完成，但未替换 Bridge；当前
进程与监听门禁、账号连接仍阻塞。下述升级时的 PID 核验是历史观察，不能用于
本次重启。请优先使用 [最新兼容性操作说明](windows-fqgate206-compatibility.md)
中的 **05-check-compatibility.cmd** 管理员只读复核。

版本接口返回 2.0.6，健康状态 ready，精确程序文件和原生 PID/创建时间均已核验。
**Bridge 的查询/扫码功能尚未恢复**：现有适配绑定 2.0.5，新版契约有变化，不能
仅替换版本号或摘要解除门禁。真实多账号隔离仍未合格。

## 这个项目是做什么的

FQGate 是本机行情/账号程序，端口为 127.0.0.1:17281；Bridge 是它前面的网页和
访问控制层，端口为 127.0.0.1:17282。既有 Cloudflare 远程入口没有改动。
此前 MP-1 到 MP-5 完成原型和诊断工程，不代表多账号、真实登录或新版已经验收。

## 以后怎么打开

1. 双击桌面 **FQGate 2.0.6**。不需要重新安装，也不需要管理员权限。
2. 也可以打开桌面「FQGate恢复说明-20261030」，双击 **02-start-fqgate.cmd**；
   它现在同样指向正式安装的新入口，不再启动旧版。
3. 保持原生程序运行。关闭主窗口可能只是隐藏到托盘；完全退出应使用托盘菜单
   「退出 FQGate」。启动窗口可按提示关闭，避免重复双击创建第二个实例。

专用入口只为本次 FQGate 进程设置外部 WebView 目录，避免把浏览器数据写回
程序目录；没有修改系统环境变量、安装 Windows 服务或创建开机启动任务。
入口的 Windows PowerShell 5.1 解析与无启动 CheckOnly 检查均通过。

恢复文件夹的 03-read-only-check.cmd 已改为当前 2.0.6 的版本、健康及实例状态
只读检查，避免把旧 MP-5 精确 2.0.5 诊断的拒绝误读为新版安装故障。
它不会启动程序、写入进程记录或执行认证请求。

当前观测到的两个实例均为 disconnected。先不要为验证而扫码、切换账号、添加
实例或清除 Saved Login。恢复原账号连接及 Bridge 的 2.0.6 兼容是后续独立步骤，
无需反复启动或重装。

## 已完成的永久升级

- 官方 2.0.6 ZIP：31,185,651 字节，校验值与官方附件一致。
- 正式程序：58,236,416 字节，完整安装目录 9 文件，摘要已记录。
- 正式路径：C:\Users\xieyh\AppData\Local\FQGateRemoteBridge\fqgate\current。
- 旧 2.0.5 完整目录保留在同级 previous-2.0.5-20261030，原有 v1 previous 目录也保留。
- 应用配置及私有实例映射文件保持原字节；state 仅更新实际安装版本/文件信息，
  没有新增操作资格或放宽全局版本范围。当前进程记录绑定实际启动的新进程和
  原生七位小数创建时间，没有采纳旧 PID。
- 外部 WebView 目录为应用目录下 fqgate-v206-webview-profile，初始数据由既有
  UI 数据复制并核验。两份旧 UI 数据和升级前可见原生应用数据均保有独立私有备份。

Windows Authenticode 状态仍是 **NotSigned**。用户在了解签名未验证、共享数据
可能迁移及旧 EXE 不保证会话回滚后，明确授权受控验证及永久升级。
摘要匹配只证明文件完整性，不等于签名或完整 v2 发行/反回放资格。

## 仍待完成的部分

1. Bridge 的 2.0.6 兼容：实际 OpenAPI 的查询和 QR 作用域指纹都与 2.0.5 不同。
   现有 Bridge 保持拒绝，未增加路由、远程权限或交易能力。不要在旧 Bridge 上
   使用更新/回退功能来尝试解决此差异。
2. 原账号连接：当前是未连接，不宣称行情、手机登录、Saved Login 恢复或 L2 成功。
   本轮未主动调用 QR begin/poll、恢复登录或账号切换接口。
3. Windows 监听观测：按端口查询可观测到属于已核验原生 PID 的 127.0.0.1 端点，
   但 CIM Listen 状态仍不明确。原有监听门禁没有因此被改成通过。
4. 账号身份、会话 epoch 和多账号隔离仍为 UNPROVEN；保留
   LIVE_MULTI_ACCOUNT_ISOLATION_NOT_QUALIFIED。

## 备份、排查历史和回退边界

恢复目录为 D:\code\research\fqgate-recovery-20261030。
其中 permanent-206-verification.json、permanent-206-final-preservation.json、
permanent-206-installed.json 和各自摘要记录实际结果；native206-contract-census.json
记录脱敏契约调查。没有保存账号显示、Source ID、二维码、令牌或原始账号响应。
私有备份位置在 private-backup-location.txt，不要上传私有备份或 native 数据。

旧版启动后退出码 0 的原因没有被精确证明；没有对应 Windows 崩溃记录，版本
有效期尚未到，独立空白 WebView 目录也会退出。初版人工入口另有 PowerShell
5.1 编码问题，已修复。新版已取得持续运行证据，不再让操作者反复试启旧版。

旧文件被保留不意味着可以直接降级：原生数据格式、防回放账本及供应商会话变化
不保证通过还原 EXE 撤销。任何回退应先停止原生程序和相关 WebView，核对备份
及数据格式，单独评审；不修改安全账本强行回退，也不删除现有数据。

参考：[官方 2.0.6 发行](https://github.com/fqgate/FQGate-releases/releases/tag/fqgate-v2.0.6)，
[官方使用说明](https://github.com/fqgate/FQGate-releases/blob/main/使用说明.md)。
