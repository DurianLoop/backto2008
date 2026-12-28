# Return to 2008 · 怀旧电脑桌面

Windows XP 风格的 2008 怀旧桌面与 QQ 体验。主站 `main` 分支部署电脑桌面；全屏按键手机作为独立体验，源码在 [`mobile-keypad-phone` 分支](https://github.com/DurianLoop/backto2008/tree/mobile-keypad-phone)，单独部署。

## 界面截图

### Windows XP 桌面

![Return to 2008 Windows XP 风格桌面与 QQ 登录窗口](screenshots/desktop-preview.svg)

> 桌面图是 README 用的轻量 SVG 矢量预览。手机竖屏全屏截图见[手机体验](#移动端口袋里的-2008)。

### 按键手机

![390×844 手机竖屏全屏截图](phone/screenshots/phone-fullscreen.jpg)

## 本地运行（电脑桌面）

macOS 双击 `启动.command`，然后打开 <http://127.0.0.1:8765/>；或在仓库根目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

停止服务时按 Control+C。ES 模块页面需要通过 HTTP 打开，不能用 `file://` 双击 `index.html`。

## AI 聊天和部署配置

QQ 好友私聊、群聊和主动搭话会调用 `/.netlify/functions/chat`。函数将请求转发到 OpenAI 兼容接口，浏览器不会接触 API 密钥。Netlify 站点需设置环境变量 `OPENAI_API_KEY`；可选设置 `OPENAI_BASE_URL`（默认 `https://ss2a.top/v1`）和 `OPENAI_MODEL`（默认 `gpt-6.1-sol`）。

本地静态 HTTP 服务不运行 Netlify Function；本地 AI 聊天需使用 `netlify dev`，并通过本机环境变量注入 `OPENAI_API_KEY`，不要把密钥写进文件或提交到 Git。

## 已收集资源

- 桌面壁纸、开始菜单、应用图标、广告和系统通知素材
- QQ 好友头像、工具图标、表情、字体和登录/消息/系统提示音
- IE/QQ 空间、纸牌、附件、千千静听、暴风影音和安全卫士的前端模块与皮肤
- 原站 CSS 中引用的本地图片均已核对存在；主页面和 QQ 登录状态已在本地浏览器加载确认

移动端沿用原站自带的窄屏媒体查询和容器查询，窗口会按视口缩放。外部链接、网络服务和原站后端功能仍需要网络及对应服务支持。

## 发布

- GitHub：<https://github.com/DurianLoop/backto2008>
- 电脑桌面主站：<https://backto2008.netlify.app/>
- Netlify 构建：运行 `npm test` 和 `npm run build`，将 `dist/` 发布为主站。
- 生产环境只设置 `OPENAI_API_KEY`、可选 `OPENAI_BASE_URL` 和 `OPENAI_MODEL`；密钥不要写入仓库。

## 移动端：口袋里的 2008

打开独立的[全屏按键手机体验](https://backto2008-keypad-phone.netlify.app/)。方向键、软键和九宫格均可交互，机身会根据可用视口自适应并在转屏时重新排布；屏幕只显示内容，不是触控导航。

手机源码、按键说明、参考来源及独立构建步骤见 [`mobile-keypad-phone` 分支的 phone/README.md](https://github.com/DurianLoop/backto2008/blob/mobile-keypad-phone/phone/README.md)。本机模拟的电话、短信和 QQ 不连接真实号码、腾讯账号或运营商服务。
