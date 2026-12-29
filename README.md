# 口袋里的 2008 · 按键手机

把当年在按键手机上发短信、逛 QQ 的日常，放回一台可以亲手操作的老式手机里。页面优先适配手机全屏，主要通过机身上的导航键、软键和九宫格数字键操作。

| 待机画面 | 功能菜单 | 九宫格输入 |
| --- | --- | --- |
| ![手机待机画面](phone/screenshots/phone-fullscreen.jpg) | ![手机功能菜单](phone/screenshots/menu.jpg) | ![短信输入与 T9 候选词](phone/screenshots/sms-typing.jpg) |

**[打开在线体验](https://backto2008-keypad-phone.netlify.app/)** · **[查看 mobile-keypad-phone 分支](https://github.com/DurianLoop/backto2008/tree/mobile-keypad-phone)**

## 机身按键

- 长按顶部电源键开机；五向键移动，中间键确认，左右软键执行屏幕下方提示的操作。
- 九宫格按键可输入号码、联系人和短信；支持拼音 T9、abc 多次按键及数字模式。比如按 6 4 4 2 6，再按中间键，可输入“你好”。
- 手机 QQ 包含登录选项、好友/最近/群组、分组管理和聊天记录等页面；号码簿、通话记录、短信、设置和小游戏也可通过按键探索。

## 本地预览

无需安装依赖。在仓库根目录运行：

~~~sh
npm test
node phone/build.mjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory phone/dist
~~~

然后打开 <http://127.0.0.1:8765/>。按 Control+C 停止本地服务。phone/README.md 提供更详细的按键说明、项目结构与历史资料来源。

## 还原依据与范围

手机 QQ 的选项、标签、好友分组和快捷操作参考了同期公开资料；机身外壳不对应某一具体型号。提示音为原创电子音，不复刻品牌开机旋律。联系人和消息保存在浏览器本地；网页不会登录真实 QQ、发送真实短信或拨打电话。

- [新浪科技转载 IT168：《三大手机版聊天软件评测》 (2008-12-03)](https://tech.sina.com.cn/s/2008-12-03/09132620935.shtml)
- [新浪科技：手机 QQ 2008-09-24 更新到 Beta2](https://tech.sina.com.cn/h/2008-09-24/0936816024.shtml)

本分支将手机站作为独立 Netlify 站点发布，不改动 main 分支上的怀旧电脑桌面.
