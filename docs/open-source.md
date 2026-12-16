# 开源复用及许可证注意事项

核验日期 2026-11-06（2026-12-16 开源前复核）。本项目原创代码、文档与结构化菜谱目录现基于根目录 [MIT License](../LICENSE) 开源；第三方模板、依赖与参考来源均保留各自原有许可，见 [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)。

## 可复用范围

| 来源 | 本轮使用 | 核验与说明 |
| --- | --- | --- |
| dcloudio/uni-preset-vue vite-ts | CLI 配置、入口与 shim 模式，裁剪到微信/H5依赖 | 模板下载 commit `f747e3b11c51b3bff6c05e2b54f9a3173a590044`；仓库默认分支声明 Apache-2.0，许可证全文副本保留在 `licenses/uni-preset-vue-Apache-2.0.txt` |
| Vue / Vite / TypeScript / @dcloudio 等 | npm 依赖 | 锁定实际安装版本，依赖许可清单见 `docs/dependency-licenses.json`（主要为 MIT / Apache-2.0 / ISC / BSD，无 GPL/AGPL 强传染协议） |
| Anduin2017/HowToCook | 已作 86 篇来源/技法对照，固定 commit `308cc8b7dab1da84b20e7fafdf836a715437f582`；未打包成套原文或图片 | 仓库采用 Unlicense；逐条参考 URL 与文件哈希记录在 `data/catalog/source-review.json` |
| FamilyMenu 原创代码与 100 道结构化菜谱 | 面向家常做饭场景的推荐、分餐、采购引擎与 100 道 `editorial_reviewed` 结构化菜谱 | 基于 MIT License 开源；菜谱经来源对照与 AI 编辑校核，未逐道人工试做，实际烹饪与过敏原请以实物配料表为准 |

## 内容和图片

菜谱事实、表达文本、照片、商标及第三方贡献的权利不同。根许可证不能证明每张照片、外链素材或转引文本都可复用。逐项保存 sourceUrl、作者、取得日期、许可、授权凭据、修改记录。图片无法确认权利就不用，使用文字/合法占位。自动解析不改变权利归属。
引用或改编必须保留应有的版权、许可、NOTICE 与来源；选择新增代码许可证时避免暗示拥有第三方内容版权。先决定目标发行方式，再判断依赖与内容的兼容性；有未识别/自定义许可就列阻塞，不自动标为通过。

## 实际来源

- [官方模板](https://github.com/dcloudio/uni-preset-vue/tree/vite-ts)
- [模板仓库许可](https://github.com/dcloudio/uni-preset-vue/blob/master/LICENSE)
- [HowToCook](https://github.com/Anduin2017/HowToCook)
- [HowToCook LICENSE](https://github.com/Anduin2017/HowToCook/blob/master/LICENSE)

机器清单见 `docs/dependency-licenses.json`，仅是 installed package.json 声明收集，不是法律审计或安全扫描。发布前重新生成并人工核对原始许可证全文。
