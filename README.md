# 情侣课程表（前端）

## 项目简介

「情侣课程表」是一款给情侣使用的共享课程表小程序，本仓库是它的前端代码。

应用基于 uni-app + Vue 3 开发，`manifest.json` 中配置的目标平台为微信小程序（`mp-weixin`）。情侣双方绑定后可以互相查看课表、找共同空闲时间，并配合纪念日、日记、心愿、约会计划等功能一起使用；此外还有一个「恋爱军师」AI 页面。

项目名称与定位来自 `manifest.json`：名称为「情侣课程表」，描述为「给情侣们用的共享课程表小程序」，当前版本号 1.0.0。

## 主要功能

底部导航共 5 个标签页：课表、情侣、军师、消息、我的。全部页面在 `pages.json` 中注册，共 22 个页面。

### 账号

- **登录**（`pages/login/login`）：应用启动时（`App.vue` 的 `onLaunch`）会检查本地是否存有 token，没有则直接跳转到登录页。
- **注册**（`pages/register/register`）。
- **我的**（`pages/me/me`）：个人中心；接口层提供查看与修改个人资料（`api/index.js` 中的用户接口）。

### 课表与课程

- **我的课表**（`pages/schedule/schedule`）：应用首页，按周查看课程。
- **课程编辑**（`pages/course/edit`）、**课程详情**（`pages/course/detail`）：课程的增删改查在接口层对应 `/api/courses` 相关接口；还可为课程设置心情（接口层的心情接口）。
- **导入课表**（`pages/course/import`）：接口层提供两种导入方式——上传 Excel 文件导入，以及用文本通过 AI 导入。
- **学期作息**（`pages/semester/semester`）：查看与修改学期设置，接口层还提供查看对方学期设置的接口。

### 情侣空间

- **情侣空间**（`pages/couple/couple`）：接口层支持生成邀请码、凭邀请码绑定、解绑，以及修改情侣信息。
- **TA 的课表**（`pages/couple/partner`）：查看对方的周课表。
- **共同空闲**（`pages/couple/freetime`）：根据双方课表查看共同空闲时间。

### 互动与记录

- **课程小纸条**（`pages/note/list`）：给对方留小纸条，接口层支持列表、新增、标记已读与删除。
- **约会计划**（`pages/date/list`、`pages/date/edit`）：发起约会、回复约会、查看与删除约会计划。
- **每日问候**（`pages/greeting/greeting`）：发送问候、查看今日问候（接口层对应问候接口）。
- **纪念日**（`pages/anniversary/list`、`pages/anniversary/edit`）：纪念日列表与新增、删除。
- **恋爱日记**（`pages/diary/list`、`pages/diary/edit`）：日记的列表、新增、修改与删除。
- **心愿清单**（`pages/wish/list`）：心愿的列表、新增、标记完成与删除。
- **消息**（`pages/message/message`）：分页查看消息、未读数、标记单条/全部已读。

### 恋爱军师（AI）

- **恋爱军师**（`pages/ai/ai`）：接口层提供 AI 对话、AI 推荐，以及按风格生成每日情话（`aiDailyWords`，默认风格为「温柔」）。

> 以上功能划分以 `pages.json` 的页面注册和 `api/index.js` 的接口分组为准；具体的请求路径都在 `api/index.js` 中定义，这里不一一列出。

## 技术栈

| 组件 | 说明 |
| --- | --- |
| uni-app | 跨端框架，本项目为 HBuilderX 风格的工程结构（无 `package.json`） |
| Vue 3 | `manifest.json` 中 `vueVersion` 为 `3`；入口 `main.js` 使用 `createSSRApp` |
| JavaScript | 页面与接口代码均为 `.js` / `.vue` |
| 微信小程序 | `manifest.json` 中配置了 `mp-weixin` 平台 |
| 本地存储 | 使用 `uni.getStorageSync` / `uni.setStorageSync` 保存 token 等信息 |

请求由 `utils/request.js` 统一封装：请求自动携带本地保存的 token，响应头若带有新 token 会更新本地 token；遇到 403 时会用刷新 token（refreshToken）重试一次，401 时清理登录状态并跳转回登录页。

## 项目结构

```text
.
├── App.vue            # 应用入口组件：启动时校验登录状态，并定义全局样式（主题色 #FF7B89 等）
├── main.js            # Vue 3 入口，使用 createSSRApp 创建应用
├── index.html         # H5 模板页
├── manifest.json      # 应用配置：名称、版本、vueVersion、微信小程序配置
├── pages.json         # 页面注册、全局样式与底部 tabBar 配置（共 22 个页面）
├── api/
│   └── index.js       # 全部业务接口，按认证/用户/学期/课程/情侣等模块分组
├── utils/
│   └── request.js     # 请求封装：BASE_URL 配置、token 携带与刷新、未授权处理
├── pages/             # 页面，按功能分目录
│   ├── schedule/      # 我的课表
│   ├── couple/        # 情侣空间、TA 的课表、共同空闲
│   ├── course/        # 课程编辑、详情、导入课表
│   ├── ai/            # 恋爱军师
│   ├── message/       # 消息
│   ├── me/            # 我的
│   ├── login/         # 登录
│   ├── register/      # 注册
│   ├── note/          # 课程小纸条
│   ├── date/          # 约会计划（列表、发起约会）
│   ├── greeting/      # 每日问候
│   ├── anniversary/   # 纪念日（列表、编辑）
│   ├── diary/         # 恋爱日记（列表、编辑）
│   ├── wish/          # 心愿清单
│   └── semester/      # 学期作息
├── static/images/     # tabBar 等静态图片资源
└── unpackage/         # HBuilderX 编译输出目录（其中 dist 已在 .gitignore 中忽略）
```

## 运行方式

本项目是标准的 uni-app（HBuilderX）工程，仓库中没有 `package.json` 与 npm 脚本，常规运行方式如下：

1. 用 HBuilderX 打开本仓库目录。
2. 先修改后端接口地址：接口基础地址在 `utils/request.js` 中通过 `BASE_URL` 配置，仓库里当前填写的是一个本地局域网地址，运行前需改成自己实际部署的后端地址（同文件里还留有被注释掉的其他地址示例）。
3. 在 HBuilderX 中选择「运行 → 运行到小程序模拟器 → 微信开发者工具」，或发行到微信小程序；`manifest.json` 中已填写微信小程序的 appid。

## 备注

- 本仓库只有前端，所有数据都来自后端接口（接口路径统一以 `/api` 开头，见 `api/index.js`），单独打开前端无法完整使用，需配合后端服务一起运行。
- 配套后端：同账号下的 `love-backend` 仓库为「情侣课程表后端」（基于 Spring Boot），从名称、业务模块（课程、学期、情侣等）与接口划分来看，应为本前端的配套项目。
- 登录状态保存在本地存储中：短 token 的键为 `token`，刷新 token 的键为 `refreshToken`（见 `utils/request.js`）；退出登录或登录失效后应用会回到登录页。
