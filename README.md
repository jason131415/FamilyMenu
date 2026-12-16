<div align="center">

# 妈妈今天做啥菜（FamilyMenu）

### 给长辈和一家人的适老化智能餐单小程序：打开就有一桌好菜、按人数定菜数、一键出买菜清单

**简体中文** | [English](README.en.md)

[![CI](https://github.com/jason131415/FamilyMenu/actions/workflows/ci.yml/badge.svg)](https://github.com/jason131415/FamilyMenu/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![uni-app + Vue 3](https://img.shields.io/badge/uni--app-Vue%203%20%2B%20TS-42B883?logo=vuedotjs&logoColor=white)](package.json)
[![WeChat Mini Program](https://img.shields.io/badge/Platform-WeChat%20Mini%20Program%20%2B%20H5-07C160?logo=wechat&logoColor=white)](src/pages.json)
[![Recipes: 100](https://img.shields.io/badge/Curated%20Recipes-100%20Home%20Dishes-DB613B)](data/catalog/recipes.json)
[![Tests: 55 Passing](https://img.shields.io/badge/Unit%20Tests-55%20Passing-22C55E)](tests/recommendation.test.mjs)

[为什么做它](#为什么做妈妈今天做啥菜) · [核心亮点](#核心亮点) · [实景展示](#产品实景展示) · [5 分钟上手](#5-分钟快速上手) · [搭配与分量规则](#人数搭配与分量规则) · [系统架构](#系统架构与目录结构) · [参与贡献](#参与贡献)

<br />

<img src="docs/images/hero-showcase.png" alt="妈妈今天做啥菜 今日菜单、菜谱做法详情与买菜清单全景" width="96%" />

</div>

---

## 为什么做「妈妈今天做啥菜」？

家里每天买菜做饭，长辈最常犯愁的并不是“不会做”，而是**“今天到底吃啥、做几道菜、各买多少菜”**。市面上大多数美食 App 满屏广告与短视频，要求先搜索、先收藏、自己拼一桌菜，还会把 4 人做菜机械算成“一盘番茄炒蛋乘以 2”，完全不符合中国家庭的真实做饭习惯。

**妈妈今天做啥菜（FamilyMenu）** 是一款**零后端本地开箱即用、无广告、适老化**的开源家庭餐单微信小程序（同时支持 H5 浏览器预览）。它按真实家庭厨房逻辑设计，让长辈打开屏幕就能看到当前餐的完整搭配：

| 家庭日常做饭痛点 | 妈妈今天做啥菜的工程化解法 |
|---|---|
| 每天纠结吃什么，普通菜谱 App 要自己一道道搜着凑 | **推荐优先、开屏即餐**：按当前时段自动给出午餐或晚餐的完整搭配，主操作只需要 **「就做这些」** 或 **「换一套」** |
| 人多时菜谱把一道菜简单翻倍，或者 1 个人也硬配汤 | **符合家常直觉的「菜数 + 一盘菜」算法**：人多了多添菜而不是把一盘炒菜翻倍；普通菜按家常一盘封顶、汤按人数加到 6 人份（约 1.8 L）封顶、主食按人数线性换算 |
| 冬天推黄瓜、夏天推大白菜，买回来反季又贵又不好吃 | **17 种明显时令蔬菜按月过滤**：反季菜不进自动推荐，但菜谱库仍可搜到并标注「反季」及原因，想吃也能手动加进来；番茄、青椒等全年大棚菜不误伤 |
| 老人不能吃辣、有人对大豆/海鲜过敏，普通推荐经常踩雷 | **硬约束忌口与过敏原引擎**：推荐、搜索、手动加菜统一强制拦截；搜到被挡住的菜会直接写明被哪条设置挡住，并一键直达「我的家庭」修改 |
| 午饭 2 人吃、晚饭 4 人吃，算买菜量总要拿纸笔合并 | **午晚餐独立记忆 + 一键自动合并清单**：两餐人数与饭量互不干扰，详情、步骤火候用量与买菜清单完全一致，饮用水不混进待买项，勾选进度本地自动保存 |

---

## 端到端家庭一日两餐闭环

```mermaid
flowchart LR
    A["1. 打开即看当前餐<br/>自动区分午餐 / 晚餐<br/>1–12人自动配菜数"] --> B["2. 一键确认或微调<br/>就做这些 · 换一套<br/>行内换一道 / 这道不做 / 撤销"]
    B --> C["3. 看做法直接下厨<br/>18px大字步骤 · 火候时间标红<br/>分次用量随人数同步"]
    C --> D["4. 自动合并买菜清单<br/>午餐 / 晚餐 / 今天两餐<br/>同类食材合并 · 勾选本地保存"]
    D --> E["5. 全家口味与忌口<br/>两餐独立人数与饭量<br/>不辣/软口感/忌口/过敏原硬约束"]
```

---

## 核心亮点

- **专为长辈打磨的适老化交互**：
  - 全站统一暖白 + 番茄橙低视觉疲劳配色，主要触控区域 ≥ 44 px，正文做法 18 px 大字展示，步骤中的关键**火候与时间重点标红**；
  - 保留微信原生底部 `tabBar`，每道菜下方直接平铺 **「换一道」「这道不做」**，菜名右侧提供 **「看做法 ›」** 直达步骤，无需进入复杂的“编辑模式”；
  - 支持 **单菜操作一键撤销**（自动恢复原菜单、确认态与采购勾选），手动加的菜在切换人数时绝不悄悄删掉，超出常规道数时提供清晰提示与 **「按 X 人重搭」**。
- **100 道结构化家常菜谱 + 来源对照**：
  - 内置 100 道经来源对照与 AI 编辑校核的日常家常菜：荤菜 44 道（猪牛羊 20、鸡鸭 12、鱼虾 12）、蔬菜 23 道、蛋与豆制品 13 道、汤 13 道、主食 7 道；
  - 辣度按成菜真实辣味显式标注（青椒不误判为辣菜），默认「清淡不辣」时自动过滤 6 道辣菜，搜索命中时透明告知拦截原因；
  - 内置 10 道 45 分钟内快手汤与轮换记忆（`shownIds`），优先轮完所有符合条件的候选再循环，避免在两三道汤之间来回打转。
- **严谨的菜谱推荐与安全约束引擎**：
  - 同一餐避开番茄、豆腐等同类主料连续重复，同一天午晚餐及近 7 天已确认菜单尽量错开；
  - 忌口与过敏原同时检查菜谱汇总与逐条原料（含生抽中的大豆/小麦隐性过敏原校验），绝不为了凑齐菜数偷偷放宽禁忌；
  - 「这道不做」是真删不补，按人数如实提示差几道菜，补不补完全由用户决定。
- **零后端开箱即用 + CloudBase 云开发预留**：
  - 全部核心功能纯本地运行，无需注册账号、无需配置服务器或 API Key；
  - 仓库已内置微信小程序包体优化（启用 `lazyCodeLoading: requiredComponents`，28 个原创图标素材全部小于 200 KB）及 `cloudbase/`、`cloudfunctions/health/` 接入脚手架，后续可平滑扩展家庭多端云同步。

---

## 产品实景展示

顶部三联图展示了核心闭环：**今日菜单（自动 2 人两菜一汤 + 行内换菜/删菜 + 看做法）**、**菜谱做法详情（大字分步 + 关键时间标红）** 与 **买菜清单（自动按多道菜合并食材用量）**。

下图展示了 **100 道家常菜谱库（分类筛选 + 「只看冬季菜」时令开关 + 吸顶已选条）** 与 **「我的家庭」午晚餐独立人数/忌口设置**：

<div align="center">
  <img src="docs/images/features-recipes-family.png" alt="妈妈今天做啥菜 家常菜谱库与家庭人数设置" width="76%" />
</div>

---

## 5 分钟快速上手

### 环境要求
- [Node.js](https://nodejs.org/) 24+（已验证 Node 24 / npm 11）
- 如需编译并运行微信小程序模拟器或真机预览，另需安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

### 第一步：克隆仓库并安装依赖

```bash
git clone https://github.com/jason131415/FamilyMenu.git
cd FamilyMenu
npm ci
```

### 第二步：在浏览器 1 分钟预览完整 H5 交互

```bash
npm run dev:h5
```

打开终端输出的地址（默认 **http://localhost:5173**），建议在浏览器开发者工具中切换至手机视口（如 `393 × 852`）即可体验全部页面、换菜、菜谱筛选与买菜清单合并。

> 说明：H5 模式便于快速预览与开发调试；微信小程序真机体验请按第三步使用微信开发者工具编译运行。

### 第三步：导入微信开发者工具运行小程序

1. 构建微信小程序产物：
   ```bash
   npm run build:mp-weixin
   ```
2. 打开 **微信开发者工具**，直接导入本仓库根目录（[`project.config.json`](project.config.json) 已将 `miniprogramRoot` 映射到 `dist/build/mp-weixin/`，默认使用测试号 `touristappid`）。
3. 如需真机扫码预览或关联你自己的云开发环境，请将你自己的微信小程序 AppID 填入本地 [`src/manifest.json`](src/manifest.json) 的 `mp-weixin.appid` 与 [`project.config.json`](project.config.json) 的 `appid`（注意勿将个人密钥或私密配置提交至公开仓库）。
4. 开发联调时如需清缓存重载小程序，可开启微信开发者工具的 **「设置 → 安全设置 → 服务端口」** 后运行：
   ```bash
   npm run devtools:reload
   ```

### 可选：CloudBase 微信云开发配置

项目默认零后端本地运行；如需自行部署云端连通性测试或扩展多端同步，请复制环境变量模板并参考 [`cloudbase/README.md`](cloudbase/README.md)：

```bash
cp .env.example .env.local
# 在 .env.local 中填写 VITE_CLOUDBASE_ENV_ID（留空即为纯本地模式）
```

---

## 人数搭配与分量规则

不同于机械按人数倍增的菜谱计算，FamilyMenu 采用贴合中式家常做饭的 **「菜数阶梯 + 家常一盘封顶」** 规则：

| 用餐人数 | 默认餐单结构 | 普通炒/蒸/炖菜用量 | 汤类用量 | 主食（米饭/面） |
|---|---|---|---|---|
| **1 人** | 2 道菜（不强制配汤） | 按 1 人份缩放 | 可手动加 | 按人数线性 |
| **2–3 人** | 两菜一汤（3 道） | 家常一盘（封顶 2 人份） | 按人数加量 | 按人数线性 |
| **4–5 人** | 三菜一汤（4 道） | 家常一盘（封顶 2 人份） | 按人数加量 | 按人数线性 |
| **6–8 人** | 五菜一汤（6 道） | 家常一盘（封顶 2 人份） | 封顶 6 人份（约 1.8 L） | 按人数线性 |
| **9–12 人** | 六菜一汤（7 道） | 家常一盘（封顶 2 人份） | 封顶 6 人份（约 1.8 L） | 按人数线性 |

- **一致联动**：菜谱详情用料、分步做法中的分次克数/毫升数（温度、切片厚度、分钟数不放大）与买菜清单**完全同源计算**；鸡蛋等按整份向上取整，饮用水标记“不用买”不混入清单。
- **规则详解**：更多轮换、时令窗口、过敏原与防呆细则见 [推荐规则说明](docs/recommendation.md) 与 [数据模型](docs/data-model.md)。

---

## 系统架构与目录结构

```text
uni-app (Vue 3 + TypeScript + Vite 5)  ──►  微信小程序 (mp-weixin) & H5 浏览器预览
   ├── 表现层 (src/pages + src/components)
   │     ├── today/          今日推荐、行内换菜/删菜/撤销、一键确认
   │     ├── recipes/        100 道菜谱检索、时令筛选、忌口拦截透明提示
   │     ├── recipe-detail/  大字用料与步骤、火候时间标红、人数实时换算
   │     ├── shopping/       午餐 / 晚餐 / 全天自动合并与勾选持久化
   │     └── family/         两餐独立人数/饭量 + 全家口味/忌口/过敏原
   ├── 纯函数领域层 (src/domain/*.mjs + *.d.mts —— 零框架依赖，Node 原生单测)
   │     ├── recommendation  餐单组合、同类主料避重、shownIds 轮换与硬约束
   │     ├── meal-book       两餐隔离、确认态、撤销栈、手动加菜保护与 V2 迁移
   │     ├── household       人数/饭量换算、菜数阶梯、步骤用量同步
   │     ├── preferences     口味/辣度/忌口/过敏原硬约束与旧版兼容
   │     ├── season          17 种明显时令蔬菜月度窗口判断
   │     └── menu            买菜清单聚合、单位合并与饮用水过滤
   ├── 数据与校核管线 (data/catalog + scripts/)
   │     └── 100 道结构化菜谱 + 食材主表 + 来源对照哈希 + 自动化门禁脚本
   └── 云端预留层 (cloudbase/ + cloudfunctions/health + src/services/cloud.ts)
```

### 目录结构

```text
FamilyMenu/
├── .github/workflows/ci.yml    # GitHub Actions CI：类型、测试、菜谱/文档门禁与双端构建
├── cloudbase/                  # CloudBase 默认拒绝数据库规则样例与接入文档
├── cloudfunctions/health/      # 云环境连通性检查云函数示例
├── data/
│   ├── catalog/                # 100 道结构化菜谱、食材主表与 HowToCook 来源对照记录
│   └── batch-01/               # 早期 50 道候选归档资料
├── docs/
│   ├── images/                 # README 产品实景展示拼图
│   ├── PRD.md                  # 产品场景、四个主入口与 MVP 边界
│   ├── recommendation.md       # 餐单推荐、换单菜、时令与禁忌完整规则
│   ├── architecture.md         # 系统架构与多家庭隔离设计
│   ├── data-model.md           # 本机存储结构与云端数据模型
│   ├── content-quality.md      # 菜谱质量标准与 100 道来源对照说明
│   └── ...                     # 验证记录、候选池排期、素材与开源合规文档
├── licenses/                   # 第三方模板许可证副本（uni-preset-vue Apache-2.0）
├── scripts/
│   ├── recipes.mjs             # 菜谱结构与安全规则校验
│   ├── catalog.mjs             # 100 道目录一致性与来源哈希校验
│   ├── check-docs.mjs          # 文档链接、原生 tabBar 与批次一致性校验
│   ├── check-mp-package.mjs    # 微信小程序按需注入与素材体积 (<200KB) 检查
│   ├── pool-report.mjs         # 按月份与忌口场景统计各菜类剩余候选池
│   └── devtools-reload.mjs     # 重建小程序包并清理微信开发者工具编译缓存
├── src/
│   ├── components/             # BrandHeader / PersonCounter / RecipePreview / RecipeDetails
│   ├── domain/                 # 纯函数领域核心（.mjs + .d.mts）
│   ├── pages/                  # today / recipes / recipe-detail / shopping / family
│   ├── services/               # 本地持久化与可选 CloudBase 适配器
│   └── static/                 # 28 个原创扁平菜品插图与 tabBar 图标
├── tests/                      # 7 个测试文件、共 55 项 Node 原生单元测试与集成回归
├── project.config.json         # 微信小程序工程配置（已脱敏为 touristappid）
└── package.json                # 依赖锁定与 verify 门禁脚本
```

---

## 本地开发与验证

一条命令运行全部工程门禁（类型检查 + 55 项单测 + 100 道菜谱/目录校验 + 文档校验 + 微信与 H5 双端构建 + 包体检查）：

```bash
npm run verify
```

其他常用工具脚本：

```bash
# 仅运行 TypeScript 类型检查与 55 项自动化测试
npm run type-check
npm test

# 按月份与忌口组合分析各菜类候选池余量（用于规划后续加菜优先级）
npm run report:pool

# 仅重载微信开发者工具（不重新构建）
npm run devtools:refresh
```

> **依赖升级提示**：`@dcloudio/*` 系列包按官方 `vite-ts` 模板在 `package-lock.json` 中成组锁定，请勿单独升级其中某一个包；如需升级应成组更新并重跑 `npm run verify`。

---

## Roadmap

- [x] 推荐优先的适老化四主入口（今天吃啥 / 家常菜谱 / 买菜清单 / 我的家庭）与统一品牌页头
- [x] 1–12 人菜数梯度、家常一盘用量模型、6 人份汤封顶与全天两餐合并采购
- [x] 100 道结构化家常菜谱（含 13 道汤）、17 种时令蔬菜月度过滤与 `shownIds` 轮换防重
- [x] 口味/辣度/忌口/过敏原硬约束、透明拦截说明与单菜撤销防误删
- [x] GitHub Actions 全量 `verify` CI 与微信小程序按需注入包体门禁
- [ ] 菜谱库持续扩充至 150 → 200 道（优先补强“大豆过敏”等严格忌口场景下的荤菜池）
- [ ] 微信小程序真机（Android / iOS）与家庭长辈 14 天真实试用验收
- [ ] 接入 CloudBase 微信云开发：多家庭成员实时共享菜单、买菜清单协同勾选
- [ ] 家庭拿手菜收藏、真实下厨历史记录与自定义私房菜录入

---

## 参与贡献

欢迎提交 Issue 反馈使用建议、补充地方家常菜谱或发起 Pull Request！提交前请先阅读：
- 贡献指南：[CONTRIBUTING.md](CONTRIBUTING.md)
- 安全与隐私策略：[SECURITY.md](SECURITY.md)
- 工程约定与核心不变量：[AGENTS.md](AGENTS.md)

如果这个项目能帮家里长辈少纠结一点“今天吃什么”，欢迎点一个 **Star** 支持！

## 免责声明与开源许可

> **饮食安全与过敏原免责声明**：本工具内置菜谱、份量换算与过敏原标签仅用于日常家常饮食规划参考，不构成任何医疗或营养处方；不同品牌调味品配料（如生抽、酱料）及厨房交叉接触情况存在差异，如家人有明确食物过敏或慢性病饮食限制，请务必核对实物包装并遵医嘱。

本项目原创源码、文档、界面插图与 100 道结构化菜谱基于 [MIT License](LICENSE) 开源；第三方模板、依赖与参考来源声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
