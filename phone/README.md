# 口袋里的 2008

一台移动端优先的旧式直板按键手机模拟。屏幕只负责显示，**可点击的控件只有机身上的按键**。五向导航、左右软键、通话键和九宫格用于操作通讯录、信息、离线模拟手机 QQ、通话记录、设置与三款小游戏。

## 本地预览

在仓库根目录运行：

```bash
cd phone
npm test
npm run build
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

然后打开 <http://127.0.0.1:8765/>。页面不依赖框架或外部服务。

## 分支与发布

此版本位于 [DurianLoop/backto2008 的 mobile-keypad-phone 分支](https://github.com/DurianLoop/backto2008/tree/mobile-keypad-phone)。桌面项目仍保留在 `main`；本分支根目录的 Netlify 配置会运行仓库测试，并将 `phone/dist` 发布为手机站点根目录。若要部署，请在 Netlify 为此分支创建独立站点，不要将它设为现有桌面站点的生产分支。

## 按键

- 长按顶部电源键：开机/关机。
- 五向键移动、中间键确认；左右软键执行屏幕底部的功能；红色挂机键返回待机。
- 输入时使用九宫格：# 切换拼音/abc/数字，0 选词或输入空格，* 输入标点。
- 游戏用方向键和数字键；贪吃蛇对应 2/4/6/8。

屏幕本身没有点击或滑动导航。联系人、短信、电话和 QQ 聊天均为本机离线模拟，不连接真实号码、腾讯账号或运营商服务。提示音是原创短电子音效，不复刻具体品牌的开机旋律。

## 参考

- [Nokia 6300 使用说明书（2007）](http://download-fds.webapps.microsoft.com/supportFiles/phones/files/guides/Nokia_6300_UG_en.pdf)：S40 状态栏、五向 Navi 键、软键与九宫格操作。
- [中关村在线：Nokia 6300 菜单与输入法评测（2007）](https://mobile.zol.com.cn/49/499093.html)：网格菜单和传统拼音输入。
- [新浪科技 / IT168：2008 手机版聊天软件评测](https://tech.sina.com.cn/s/2008-12-03/09132620935.shtml)：当年手机 QQ 的登录选项与摇杆操作。
- [Gamebrott：经典功能机 Snake 操作回顾](https://gamebrott.com/mengenal-sejarah-game-snake-nokia/?noamp=mobile)：贪吃蛇的方向键玩法。
