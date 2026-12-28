# 口袋里的 2008

移动端优先的旧式直板按键手机模拟。不是一个怀旧介绍网页：整页只留手机外壳，屏幕是显示器，**可点击的控件只有机身上的按键**。方向键、中间确认键、左右软键、绿/红通话键和九宫格共同操作通讯录、信息、手机QQ、通话记录、设置和三款小游戏。

## 本地预览

这是一个不依赖框架和外部服务的独立静态站点。进入本目录后运行：

```bash
npm test
npm run build
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

打开 <http://127.0.0.1:8765/>。无需安装依赖；构建只复制 5 个网页资源，测试、文档和配置不进入发布目录。在原桌面工作区中也可直接预览 `/phone/`。

## GitHub 与 Netlify

此目录可单独上传到 [DurianLoop/backto2008_mobile](https://github.com/DurianLoop/backto2008_mobile)，不包含电脑桌面的文件或提交历史。Netlify 导入此仓库，选择 `main` 分支并保持基础目录为空即可，`netlify.toml` 会执行测试并将 `dist` 发布到独立站点，不覆盖原来的桌面网站。

## 按键

- 长按顶部电源键：开机/关机。
- 五向键移动，中间键确认；左右软键执行屏幕底部显示的功能；红色键回到待机。
- 输入时使用九宫格：# 切换拼音/abc/数字，0 选词/空格，* 标点；号码通过数字键输入。
- 游戏只用方向键和手机数字键；贪吃蛇对应 2/4/6/8。

屏幕内容没有点击或滑动导航。联系人、聊天、短信、拨号和成绩仅在本机模拟，不连接真实号码、腾讯账号或运营商服务。提示音是代码合成的短电子音效，不复刻具体品牌旋律。

## 参考

- [Nokia 6300 使用说明书（2007）](http://download-fds.webapps.microsoft.com/supportFiles/phones/files/guides/Nokia_6300_UG_en.pdf)：信号/电量/时间状态栏、五向 Navi 键、左右选择键、九宫格输入和按键导航。
- [中关村在线：Nokia 6300 菜单与输入法评测（2007）](https://mobile.zol.com.cn/49/499093.html)：S40 可选网格菜单、拼音与联想输入、联系人卡片。
- [新浪科技 / IT168：2008 手机版聊天软件评测](https://tech.sina.com.cn/s/2008-12-03/09132620935.shtml)：手机QQ的启动和登录界面、隐身/静音/屏蔽图片选项及摇杆操作。
- [Gamebrott：经典功能机 Snake 操作回顾](https://gamebrott.com/mengenal-sejarah-game-snake-nokia/?noamp=mobile)：2/4/6/8方向键、吃点增长和撞墙/自身结束。
