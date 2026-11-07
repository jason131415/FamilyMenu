# FamilyMenu · 妈妈今天做啥菜

先照顾一家人的饭桌，再逐步支持更多家庭。微信小程序首发，uni-app / Vue 3 / TypeScript，云端方案为 CloudBase。

## 当前阶段

老人打开就看到当前餐的一份完整推荐，主要只需“就做这些”或“换一套”。午餐和晚餐各自安排，增删/换单菜放在可选的调整入口。

人数决定菜数与搭配：1人两菜，2–3人两菜一汤，4–5人三菜一汤，6–8人五菜一汤，9–12人六菜一汤。每道菜按家常一盘准备，人多了多添菜而不是把一盘翻倍；汤按人数加量并封顶六人份（约1.8升），主食按人数线性。详情、步骤和采购一致；性别不直接决定食量。

按季节挑菜：黄瓜、茄子、冬瓜、菠菜、大白菜、白萝卜这类有明显时令的蔬菜，反季时不进自动推荐；菜谱列表仍可搜到，卡片标“反季”，详情说明原因，想吃也能手动加进来。番茄、青椒等常年有大棚货的按全年处理，不会把番茄炒鸡蛋整年挡掉。

已接入100道（首批50道、第二批50道）经来源对照和AI编辑校核的常用菜谱，不要求用户逐道审核/试做。荤菜44道（猪牛羊20、鸡鸭12、鱼虾12）、蔬菜23道、蛋与豆制品13道、汤13道、主食7道；其中6道本身是辣菜，默认「清淡不辣」时不进列表，搜到会说明是哪条设置挡住的。支持独立详情、手动调整、两餐分别保存，以及当前餐/全天采购和勾选保存。

已支持两餐分别记住人数/饭量，以及全家共用的口味、忌口和过敏原设置。仍未做云端身份共享、收藏、真实做菜历史或微信真机验收。见[当前状态](docs/current-status.md)和[推荐规则](docs/recommendation.md)。

## 本地运行

工作目录：`D:\编程档案\My_Projects\FamilyMenu`，独立 Git 仓库，远程为私有仓库 `jason131415/FamilyMenu`。

```powershell
npm ci
npm run verify
npm run dev:mp-weixin
```

微信开发者工具可直接导入本仓库根目录，project.config.json已将小程序运行根目录映射到 `dist/build/mp-weixin`（需先运行微信构建）。开发时也可单独导入 `dist/dev/mp-weixin`。`src/manifest.json` 的 `mp-weixin.appid` 已配置为用户提供的 `wx371ed15ecdd59aba`。微信开发者工具导入后仍需核验当前登录微信的开发权限，扫码预览与真机结果单独记录。

本地浏览器辅助预览：`npm run dev:h5`。H5 仅帮助检视页面，不代表微信运行验收。

已用 Node 24.14.1 / npm 11.19.0 安装并验证的详细结果见 [验证记录](docs/validation.md)。DCloud 编译器按官方 vite-ts 模板固定版本，package-lock.json 锁定依赖。不要单独升级某个 @dcloudio 包；应成组升级并重跑检查。

## 文档与数据

- [PRD](docs/PRD.md)：用户场景、四个入口和 MVP 边界。
- [架构](docs/architecture.md) / [数据模型](docs/data-model.md)：CloudBase 链路与多家庭隔离。
- [菜谱分批导入与审核](docs/recipe-pipeline.md)：50 → 100 → 150 → 200 的质量门禁。
- [内容质量与来源对照](docs/content-quality.md)：100条对照记录，区分同菜版本和技法变体；试做为可选反馈。
- [视觉与素材](docs/visual-assets.md)：新版视觉、AI示意图来源及最终提示词。
- [MVP 任务与排期](docs/mvp-plan.md)：候选池体检、P0–P4 顺序与验收条件。
- [开源复用与许可](docs/open-source.md)：模板、依赖、内容与图片权利。
- [CloudBase 配置说明](cloudbase/README.md)：占位配置与待执行步骤。
- [仓库目标](docs/repository.md)：GitHub 私有仓库已按用户授权创建并推送；未公开发布。

`npm run verify` 核验类型、51项测试、常用目录、来源记录、文档及微信/H5构建。`npm run report:pool` 按月份和忌口场景统计各菜类还能推荐多少道，用于决定内容扩充优先级，不参与门禁。`npm run prepare:batch` 只在本地导出当前校核目录，不上传云端。`npm run devtools:reload` 重建小程序包并让微信开发者工具丢缓存重开（需先在工具里打开「设置 → 安全设置 → 服务端口」）；只重载不重建用 `npm run devtools:refresh`。`data/batch-01`及`npm run check:archive`保留旧方案历史，不再作为当前用户使用前置门禁。

## 项目许可

新编写代码、文档与菜谱样例的对外许可证待项目权利人选择，当前不授予新增开源许可。第三方模板与依赖保留原许可证，见 THIRD_PARTY_NOTICES.md。默认仅本地开发。
