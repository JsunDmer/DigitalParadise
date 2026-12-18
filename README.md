# 彩虹小岛

面向 3–5 岁孩子的 3D 互动启蒙游戏。和小熊摘苹果、跟小猫看图认字、帮小狐狸配对字母，再去海边开小船找图形、给小鸭排队。集齐五枚印章，岛上就会升起彩虹桥。

每站单独记录玩过的轮次。完成一轮再玩，苹果会换颜色和数量，小船会换一组图形，小鸭会换排队顺序。认字和字母各有 12 个学习目标，每轮 3 题，交替练习看图找字、看字选图和大小写双向配对。

## 探险地图

点主岛右上角的地图查看进度。点还没开放的小岛，会听到解锁提示。星星会一直累计，开放新岛和装扮都不扣星。

| 等级 | 小岛 | 开放条件 | 玩法 |
|---|---|---|---|
| 1 级 | 彩虹小岛 | 初始开放 | 数苹果、认字、字母、图形、小鸭排队 |
| 2 级 | 花蜜谷 | 主岛 5 枚印章，累计 5 星 | 按颜色采花、比较多少、数到 5 |
| 3 级 | 珊瑚湾 | 完成花蜜谷 3 个任务，累计 8 星 | 按颜色和形状寻宝、补规律、按顺序串项链 |
| 4 级 | 星光城 | 完成珊瑚湾 3 个任务，累计 11 星 | 5 以内加减、记住 2 到 4 个图案并依次点出 |

每座新岛有 3 个任务，每个任务答对 3 题得 1 星。答错有提示，不扣星。中途返回会保留已完成的任务，未完成的任务从第一题开始。完成星光城后小熊会戴上星星王冠。重玩会轮换题目，所有已开放的岛都可以再去。

## 试玩与安装

在 [GitHub Releases](https://github.com/JsunDmer/DigitalParadise/releases) 下载 Android 安装包。App 还提供 18 款数学、识字和字母小游戏。

用支持 WebGL 2 的浏览器打开下载好的 [rainbow-island.html](assets/rainbow-island.html)，可以离线游玩四个阶段。浏览器与 App 各自保存进度。

## 部分数学小游戏

| 游戏 | 玩法 |
|-----|------|
| 🔢 数数乐园 | 点击物品，数数有多少 |
| 🎯 数字配对 | 翻牌找相同的数字 |
| ➕ 趣味加法 | 计算加法题 |
| ⚖️ 比大小 | 哪边物品更多 |

## 技术栈

- React Native + Expo（手机 / iPad 自适应，支持横竖屏）
- Zustand（状态管理）
- React Native Reanimated（动画）

## 项目结构

```
app/
├── index.tsx          # 首页游戏入口
├── settings.tsx       # 家长设置（声音 / 检查更新）
├── matching-game.tsx  # 配对游戏
└── games/
    ├── counting.tsx   # 数数游戏
    ├── compare.tsx    # 比大小游戏
    └── addition.tsx   # 加法游戏

src/
├── components/        # 组件
├── stores/            # 状态管理
├── services/          # 服务（音频、检查更新等）
├── hooks/             # 自定义Hook
├── theme/             # 主题样式
└── utils/             # 工具函数
```

## 开发

```bash
# 安装依赖
npm install

# 修改小岛源码后重新生成 App 和浏览器共用的离线页面
npm --prefix island ci
npm --prefix island run build

# 开发模式
npx expo start

# 本地构建 Android
npx expo run:android
```

## 构建与发布（GitHub Actions）

推送到 `master` / `main` 分支会自动构建 release APK 并发布到 GitHub Releases（PR 只构建，不发布）。

### 一次性配置（GitHub Secrets）

在仓库 **Settings → Secrets and variables → Actions** 中添加：

| Secret | 说明 |
|--------|------|
| `ANDROID_KEYSTORE_BASE64` | release.keystore 的 base64 内容 |
| `KEYSTORE_PASSWORD` | keystore 密码 |
| `KEY_ALIAS` | 密钥别名 |
| `KEY_PASSWORD` | 密钥密码 |

> keystore 文件保存在本地 `release.keystore`（已被 .gitignore 忽略），请妥善备份。丢失后签名的 APK 将无法覆盖安装旧版本。

### 版本规则

- `versionCode` 使用 GitHub Actions 的 `run_number` 自动递增，保证每次构建都可覆盖安装。
- 工作流根据最近的 Release 标签递增补丁版本号，无法解析标签时使用 `app.json` 的 `expo.version`。
- Release 的 body 中写入 `versionCode`，应用内自动更新据此判断是否有新版本。

### 签名一致性

所有构建统一使用 `release.keystore` 签名，这是无需卸载即可覆盖安装的前提。首次从旧版本（debug 签名）迁移时，需要卸载一次旧版；之后的新版本都可以直接覆盖安装。

## 自动更新

应用启动后会静默检查 GitHub Releases 的最新版本，也可以在「家长设置 → 关于与更新」中手动检查。发现新版本后：

1. 弹窗确认是否更新
2. 下载 APK 到缓存目录（设置页显示下载进度）
3. 调起系统安装界面完成覆盖安装

> 首次使用时需要在系统中允许「安装未知应用」权限。
