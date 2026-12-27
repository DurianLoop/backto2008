# Return to 2008 · 怀旧电脑桌面

复用原站可公开获取的前端部署代码，并已整理对应静态资源，可继续在浏览器端开发。

## 运行

macOS 双击 `启动.command`，然后打开 http://127.0.0.1:8765/ 。或在本目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

停止服务时按 Control+C。ES 模块页面需要通过 HTTP 打开，不能用 `file://` 双击 `index.html`。

## AI 聊天和部署配置

QQ 好友私聊、群聊和主动搭话会调用 `/.netlify/functions/chat`。函数将请求转发到 OpenAI 兼容接口，浏览器不会接触 API 密钥。Netlify 站点需设置环境变量 `OPENAI_API_KEY`；可选设置 `OPENAI_BASE_URL`（默认 `https://ss2a.top/v1`）和 `OPENAI_MODEL`（默认 `gpt-6.1-sol`），再重新部署。

本地静态 HTTP 服务不运行 Netlify Function；本地 AI 聊天需使用 `netlify dev`，并通过本机环境变量注入 `OPENAI_API_KEY`，不要把密钥写进文件或提交到 Git。

## 已收集资源

- 桌面壁纸、开始菜单、应用图标、广告和系统通知素材
- QQ 好友头像、工具图标、表情、字体和登录/消息/系统提示音
- IE/QQ 空间、纸牌、附件、千千静听、暴风影音和安全卫士的前端模块与皮肤
- 原站 CSS 中引用的本地图片均已核对存在；主页面和 QQ 登录状态已在本地浏览器加载确认

移动端沿用原站自带的窄屏媒体查询和容器查询，窗口会按视口缩放。外部链接、网络服务和原站后端功能仍需要网络及对应服务支持。


## 发布

- GitHub: `https://github.com/DurianLoop/Invitation_from_2008`
- Netlify: 现有项目 `backto2008`，站点为 `https://backto2008.netlify.app/`
- 生产环境只设置 `OPENAI_API_KEY`、可选 `OPENAI_BASE_URL` 和 `OPENAI_MODEL`；密钥不要写入仓库。
- 由于 API 密钥曾在聊天消息中暴露，发布后应立即到 API 提供方撤销并重新生成，再更新 Netlify 环境变量。

部署前运行 `npm test` 和 `npm run build`。
