# X Desktop（个人使用版）

这是一个把 `https://x.com` 封装成 Windows 桌面窗口的 Electron 小客户端。

## 最简单的使用方法

1. 解压整个文件夹。
2. 双击 `install-and-run.bat`。
3. 如果电脑没有 Node.js，脚本会打开 Node.js 官网；安装 **LTS** 版本后，再双击一次 `install-and-run.bat`。
4. 第一次会下载 Electron 依赖，完成后自动打开 X。
5. 在客户端里登录 X。登录 Cookie/本地数据使用持久会话保存，正常情况下下次打开仍会保持登录。

## 生成真正的 EXE 安装包

双击：

`build-exe.bat`

完成后打开：

`dist`

里面会生成类似：

`X-Desktop-Setup-1.0.0.exe`

安装后桌面会创建 `X Desktop` 快捷方式。

## 不想安装：生成便携版

双击：

`build-portable.bat`

生成结果同样在 `dist` 文件夹里。

## 快捷键

- `Alt + ←`：后退
- `Alt + →`：前进
- `Ctrl + R`：刷新
- `Ctrl + Shift + R`：强制刷新

## 链接处理

- `x.com` / `twitter.com` 页面：留在客户端内。
- 普通第三方网站：调用 Windows 默认浏览器打开。
- Google / Apple 登录页：允许在受限 Electron 窗口中打开。

## 安全设置

客户端没有给 X 页面开放 Node.js 权限：

- `nodeIntegration: false`
- `contextIsolation: true`
- `sandbox: true`

这能降低网页内容直接访问本机 Node.js API 的风险。

## 注意

这是个人本地封装，不是 X 官方客户端。X 网站未来如果调整登录流程或页面行为，可能需要同步修改 `main.js`。

自行打包的 EXE 没有购买代码签名证书，Windows SmartScreen 有时可能显示“未知发布者”。如果这是你自己从本工程打包出来的文件，可以核对文件来源后再决定是否运行。
