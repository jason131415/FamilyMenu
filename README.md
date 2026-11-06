# FamilyMenu · 妈妈今天做啥菜

先照顾一家人的饭桌，再逐步支持更多家庭。微信小程序首发，uni-app / Vue 3 / TypeScript，云端方案为 CloudBase。

## 当前阶段

项目初始化。四个主页面骨架、菜谱样例浏览与搜索、CloudBase 适配器和无业务写入的 health 云函数已提供。
已有 **首批50道完整候选稿，人工审核0/50、实际试做0/50**，保持 in_review；演示应用仍只展示原3道draft样例。200道是目标，未完成生产导入。
推荐换菜、菜单确认、买菜清单、收藏、家庭登录/邀请/同步和历史记录尚未实现。云环境未创建或部署，未做微信开发工具和安卓真机验收。

## 本地运行

工作目录：`D:\编程档案\My_Projects\FamilyMenu`，独立 Git 仓库，远程为私有仓库 `jason131415/FamilyMenu`。

```powershell
npm ci
npm run verify
npm run dev:mp-weixin
```

微信开发者工具导入 `dist/dev/mp-weixin`（生产构建为 `dist/build/mp-weixin`）。`src/manifest.json` 的 `mp-weixin.appid` 当前为空，需填写用户自己的 AppID 后才做身份、云端及手机预览验证。构建不需要真实 AppID。

本地浏览器辅助预览：`npm run dev:h5`。H5 仅帮助检视页面，不代表微信运行验收。

已用 Node 24.14.1 / npm 11.19.0 安装并验证的详细结果见 [验证记录](docs/validation.md)。DCloud 编译器按官方 vite-ts 模板固定版本，package-lock.json 锁定依赖。不要单独升级某个 @dcloudio 包；应成组升级并重跑检查。

## 文档与数据

- [PRD](docs/PRD.md)：用户场景、四个入口和 MVP 边界。
- [架构](docs/architecture.md) / [数据模型](docs/data-model.md)：CloudBase 链路与多家庭隔离。
- [菜谱分批导入与审核](docs/recipe-pipeline.md)：50 → 100 → 150 → 200 的质量门禁。
- [首批50道检查与交接](docs/batch-01-review.md) / [完整试做稿](docs/batch-01-cookbook.md)：候选内容及待填写的真实审核与试做记录。
- [MVP 任务与验收](docs/mvp-plan.md)：开发顺序与实际验收条件。
- [开源复用与许可](docs/open-source.md)：模板、依赖、内容与图片权利。
- [CloudBase 配置说明](cloudbase/README.md)：占位配置与待执行步骤。
- [仓库目标](docs/repository.md)：GitHub 私有仓库已按用户授权创建并推送；未公开发布。

`npm run check:recipes` 检查样例与首批候选结构；`npm run check:batch` 检查首批配额、食材引用、过敏原一致性与审核记录；`npm run docs:batch` 生成试做稿和自动报告；`npm run prepare:batch -- <累计审核文件.json> <累计数量50|100|150|200> <试做证据.json>` 对累计正式内容执行门禁，通过后生成本地审核导出文件。不会上传云端，不会把人工审核自动判为通过。

## 项目许可

新编写代码、文档与菜谱样例的对外许可证待项目权利人选择，当前不授予新增开源许可。第三方模板与依赖保留原许可证，见 THIRD_PARTY_NOTICES.md。默认仅本地开发。
