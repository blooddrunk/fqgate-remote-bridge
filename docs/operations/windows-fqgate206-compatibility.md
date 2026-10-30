# FQGate 2.0.6 兼容性：剩余人工操作

2026-10-30。查询、扫码与状态的精确 2.0.6 适配代码已完成，独立构建已准备。
旧版仍受回归保护。**新版 Bridge 尚未替换本机入口，也未通过真实账号验收。**

FQGate 是本机行情程序；Bridge 是它前面的网页。当前并非需要再次升级：原生
2.0.6 的版本、健康、接口指纹和内置客户端均已通过只读核验。剩余问题是 Windows
监听信息不明确、上次启动的进程记录已经过期，以及账号未连接。

## 现在只需要做的一步

1. 打开桌面「FQGate恢复说明-20261030」。
2. 找到 **05-check-compatibility.cmd**，右键，选择「以管理员身份运行」。
   如果 Windows 显示「是否允许此应用更改你的设备」，核对是 Windows PowerShell
   后选择「是」。这是为比较管理员与当前普通权限下读取的监听信息；脚本本身
   只读取状态并写一份检查报告，不启动/终止程序、不更新进程记录、不登录。
3. 等待约 30 秒。把窗口末尾 **管理员 / LISTENER_17281 / PROCESS_RECORD** 三行
   文字回复给助手。账号、二维码、验证码和完整 JSON 都不需要发送。
4. 按 Enter 关闭检查窗口。如果提示程序未运行，先检查右下角托盘；确实没有
   FQGate 时，双击桌面 **FQGate 2.0.6**，保留启动窗口，再重新检查。

助手目前运行在普通用户令牌下，已用 CIM 和独立 Win32 TCP 表读取确认出现
未定义状态 0。管理员复核用于区分权限视角，不保证能直接解决。如果仍为
LISTENER_STATE_UNKNOWN，保持当前结果，助手继续定位；不需要你改防火墙、
关闭安全软件、反复重装、编辑 JSON 或重启电脑。

PROCESS_RECORD=RECORD_PID_STALE 意味着记录的程序已退出，新的运行进程不是旧
PID。不是账号丢失。只有在新进程的完整文件、路径、精确创建时间及独占 loopback
监听证据通过后，才可备份旧记录并受控登记；不能仅按进程名替换 PID。

## 稍后才做的账号验证

先完成监听/进程记录与新版 Bridge 切换，再由助手明确提示进入此步骤。现在无需
点击登录，也不要在旧 Bridge 的 login 页面尝试扫码。

届时操作顺序：打开 FQGate → 进入「行情数据」→ 找到原来的「实例 1」→ 核对
是你自己的原账号 → 按提示连接这一个实例。若需要手机确认，只在你自己的手机
与 FQGate 窗口完成。实例 2 保持未连接，不添加新实例、不换第二个账号，不点
清除登录信息或更新。若出现陌生账号、协议选择或额外权限提示，先停下，把提示
文字告诉助手。不要将二维码或验证码发到聊天。

账号连接后，助手可继续自动验证六位代码只读查询及既有权限拒绝矩阵。真实 QR
begin/poll 测试和远程凭据验收分别说明范围后进行；本次代码/静态通过不代表它们
已经通过。Saved Login、L2、账号身份/epoch 与多账号隔离仍未获得资格。

## 自动检查的复现命令

以下供后续维护使用；普通用户直接双击上述入口即可。

```powershell
Set-Location D:\code\research\fqgate-remote-bridge
node scripts/windows/fqgate206-preflight.mjs `
  --compiled-directory D:\code\research\fqgate-bridge-builds\compat206-20261030\dist `
  --config D:\code\research\fqgate-acceptance-config.json `
  --output D:\code\research\fqgate-recovery-20261030\compat206-repeat-UNIQUE.json
```

输出文件必须使用新名字。预检只允许固定 loopback GET；会对配置、state 和进程
记录做前后摘要比较，并拒绝覆盖已有报告。exit 1 / BLOCKED 是真实门禁结果，
不能改名为 PASS。机器收据不保存原始 OpenAPI、账户或行情响应。

`03-read-only-check.cmd` 仍只检查原生程序；`04-start-bridge-if-needed.cmd` 仍指向
历史 481db65 构建，不能用来验收新适配。新构建只存放在独立 staging 目录，未
覆盖原来程序和 Bridge。未创建开机启动、服务、Cloudflare 配置或额外权限。
