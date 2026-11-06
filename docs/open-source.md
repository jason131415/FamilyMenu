# 开源复用及许可证注意事项

核验日期 2026-11-06。此文是来源核验与工程发布清单，不构成所有素材已获授权的结论。新工程尚未公开，也未选择新增代码的对外许可证。

## 可复用范围

| 来源 | 本轮使用 | 核验与后续动作 |
| --- | --- | --- |
| dcloudio/uni-preset-vue vite-ts | CLI 配置、入口与 shim 模式，裁剪到微信/H5依赖 | 模板下载 commit f747e3b11c51b3bff6c05e2b54f9a3173a590044；仓库默认分支 API 标识 Apache-2.0，模板分支未随附 LICENSE；保留来源与许可证副本，公开前复核该历史提交适用许可和 NOTICE |
| Vue / Vite / TypeScript / @dcloudio 等 | npm依赖 | 锁定实际安装版本，生成依赖许可清单；依赖内部混合许可，不能用模板许可一概覆盖。公开/商用前审核全部 transitive 项、缺失项、NOTICE及编译器/运行时条件 |
| Anduin2017/HowToCook | 已作86篇实际来源/技法对照，固定commit 308cc8b7dab1da84b20e7fafdf836a715437f582；未复制成套文字或图片 | GitHub license API 标识 Unlicense；LICENSE blob fdddb29aa445bf3d6a5d843d6dd77e10a9f99657。正式抓取需保存具体内容 commit、文件路径、修改说明与许可快照 |
| FamilyMenu 编写样例 | 原始样例/候选历史保留；当前100道editorial_reviewed目录含逐条来源记录 | 不是从 HowToCook 复制；未试做、未进行权利人许可确认；不可标为已审核或默认开源数据集 |

## 内容和图片

菜谱事实、表达文本、照片、商标及第三方贡献的权利不同。根许可证不能证明每张照片、外链素材或转引文本都可复用。逐项保存 sourceUrl、作者、取得日期、许可、授权凭据、修改记录。图片无法确认权利就不用，使用文字/合法占位。自动解析不改变权利归属。
引用或改编必须保留应有的版权、许可、NOTICE 与来源；选择新增代码许可证时避免暗示拥有第三方内容版权。先决定目标发行方式，再判断依赖与内容的兼容性；有未识别/自定义许可就列阻塞，不自动标为通过。

## 实际来源

- [官方模板](https://github.com/dcloudio/uni-preset-vue/tree/vite-ts)
- [模板仓库许可](https://github.com/dcloudio/uni-preset-vue/blob/master/LICENSE)
- [HowToCook](https://github.com/Anduin2017/HowToCook)
- [HowToCook LICENSE](https://github.com/Anduin2017/HowToCook/blob/master/LICENSE)

机器清单见 `docs/dependency-licenses.json`，仅是 installed package.json 声明收集，不是法律审计或安全扫描。发布前重新生成并人工核对原始许可证全文。
