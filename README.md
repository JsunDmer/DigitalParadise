# 数字乐园

幼儿数学启蒙游戏应用，适合3-6岁儿童。

## 游戏介绍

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
- `versionName` 来自 `app.json` 的 `expo.version`，发版前手动修改。
- Release 的 body 中写入 `versionCode`，应用内自动更新据此判断是否有新版本。

### 签名一致性

所有构建统一使用 `release.keystore` 签名，这是无需卸载即可覆盖安装的前提。首次从旧版本（debug 签名）迁移时，需要卸载一次旧版；之后的新版本都可以直接覆盖安装。

## 自动更新

应用启动后会静默检查 GitHub Releases 的最新版本，也可以在「家长设置 → 关于与更新」中手动检查。发现新版本后：

1. 弹窗确认是否更新
2. 下载 APK 到缓存目录（设置页显示下载进度）
3. 调起系统安装界面完成覆盖安装

> 首次使用时需要在系统中允许「安装未知应用」权限。
