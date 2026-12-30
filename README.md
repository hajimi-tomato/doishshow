# doish 的房间

狗鱼（doish）的个人作品网站。进房间挑一张光盘，或直接打开复古桌面浏览作品。

**[进入三维房间](https://hajimi-tomato.github.io/doishshow/studio/)　[打开桌面作品集](https://hajimi-tomato.github.io/doishshow/)　[写访客簿](https://hajimi-tomato.github.io/doishshow/studio/#guestbook)　[读 UI 展示手册](https://hajimi-tomato.github.io/doishshow/studio/field-guide/)**

## 项目目录

| 顶层文件夹 | 主要用途 |
| :-- | :-- |
| [`assets/`](./assets/) | 桌面素材，包含壁纸、作品配图和公开版简历。 |
| [`css/`](./css/) | 桌面样式，控制窗口、任务栏以及实习作品页的排版。 |
| [`js/`](./js/) | 桌面交互，处理启动、开始菜单、窗口管理和作品导航。 |
| [`studio/`](./studio/) | 三维房间与互动作品，包含光盘夹、草稿、灵感、收藏和访客簿。 |

根目录的 [`index.html`](./index.html) 是桌面入口，房间里的电脑也会加载它。`.nojekyll` 让 GitHub Pages 直接发布静态文件。

## 光盘作品

打开房间里的光盘夹，选一张放进电脑。返回房间后可以从电脑继续阅读，退盘后再换一张。

| 作品 | 可以体验什么 |
| :-- | :-- |
| [水乡行](https://hajimi-tomato.github.io/doishshow/studio/water-exhibit.html) | 重组旅行内容，制作一页手账 |
| [运动周](https://hajimi-tomato.github.io/doishshow/studio/sports-week/) | 对照服务旅程，设计运动卡片 |
| [校内知推](https://hajimi-tomato.github.io/doishshow/studio/recruit/) | 搭建企业招聘工作台 |
| [无界风息 HMI](https://hajimi-tomato.github.io/doishshow/studio/hmi/) | 体验模拟行驶，组合三屏座舱 |
| [涂抹 · Liquid Studio](https://hajimi-tomato.github.io/doishshow/studio/liquid/) | 在照片上涂抹、调整玻璃折射、对照原图并下载作品 |

[打开制作菜单](https://hajimi-tomato.github.io/doishshow/studio/roadmap/) · [从光盘夹选中涂抹](https://hajimi-tomato.github.io/doishshow/studio/#discs/liquid)

## 访客簿

从桌面开始菜单或房间桌上的本子进入。可用五种笔在方格纸上写画、添加新页，并将当前页下载为 PNG。

**笔迹仅保存在当前设备的当前浏览器中。** 其他访客看不到你的笔迹。更换浏览器或清除网站数据前，请先导出想保留的页面。

## 发布与维护

这个仓库保存网站的静态发布文件。GitHub Pages 从 `main` 分支根目录发布。

1. 在开发项目运行 `npm run build`，将正式房间入口和它引用的资源一起更新到 `studio/`，保留上一版入口所需的缓存依赖。
2. 发布前检查桌面入口、房间内电脑和五张光盘。访客笔迹、本地数据库、密钥和临时预览不进入公开仓库。
3. 查看[部署记录](https://github.com/hajimi-tomato/doishshow/deployments)，确认线上访客簿可以写画、刷新恢复和导出。
