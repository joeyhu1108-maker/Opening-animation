# Opening Animation

一个用于制作 **App 开屏动效** 的开源 Canvas 粒子动效系统。

它可以把一个产品名、品牌短语或 logo-like 文字，变成一段短开场：

```txt
暗场 -> 粒子流动 -> 磁场聚合 -> 品牌文字成形 -> 稳定停留
```

第一个 signature example 是 **Flow in Life**，由 Huzhuoyi 设计和指导。

## 这个项目想解决什么

很多 App 开屏只是静态 logo。这个项目想让每个人都能快速做一个属于自己产品的开屏动效。

你可以用它做：

- App splash screen
- 产品发布视频
- 官网首屏动效
- PPT / 路演动态封面
- 品牌 motion prototype

## 快速开始

```bash
git clone git@github.com:joeyhu1108-maker/Opening-animation.git
cd Opening-animation
python3 -m http.server 8080
```

然后打开：

```txt
http://127.0.0.1:8080
```

不需要构建，不需要安装依赖。

## 怎么改成自己的 App

从这个文件开始：

```txt
examples/custom-app/index.html
```

先改这几项：

```js
OpeningAnimation.createOpeningAnimation({
  canvas: document.getElementById("opening"),
  text: "Your App",
  eyebrow: "YOUR APP",
  tagline: "A short opening motion for your product.",
  duration: 5200,
  colors: {
    background: "#050507",
    primary: [238, 244, 255],
    accentA: [124, 92, 255],
    accentB: [73, 232, 180]
  }
});
```

建议至少改掉：

- 产品名
- tagline
- 两个品牌光色
- 动效时长
- 结尾文字大小和构图

## 时间建议

```txt
App 开屏:      2.4-3.2 秒
官网首屏:      4.2-5.6 秒
PPT 动态封面:  5.6-6.8 秒
```

App 开屏不要太长，PPT / 官网封面可以更有呼吸感。

## 文件说明

```txt
index.html                         项目首页 demo
src/opening-animation.js            核心动效引擎
examples/flow-in-life/index.html    Flow in Life 示例
examples/custom-app/index.html      可复制的自定义模板
examples/ppt-cover/index.html       PPT / 官网动态封面版本
configs/your-app.json               配置参考
docs/make-your-own.md               如何做自己的开屏动效
docs/motion-principles.md           动效设计原则
```

## License

代码使用 MIT License。

项目名、示例名、视觉身份不代表商标授权。请看 `TRADEMARKS.md`。

推荐署名：

```txt
Built with Opening Animation by Huzhuoyi.
```
