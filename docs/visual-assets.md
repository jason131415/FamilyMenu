# 新版视觉与素材记录

设计为暖白背景、番茄橙强调、紧凑图文菜谱和清楚的家庭人数控制。四个主入口保留，菜谱改独立详情；内部审核记录不进入读者界面。正文做法18px、主要操作区域至少44px；未宣称完整无障碍合规。

`docs/assets/family-table-v2.jpg`是内建imagegen工具生成的菜品示意图，已在界面标注AI示意，不是实际试做照片。备用素材已保留到docs/assets，不依赖用户电脑中的临时目录。传输版本以JPEG压缩，约222KB；没有改变画面内容。

`src/static/ui`和`src/static/tab`中的盘子、空状态及线性导航图标为本项目程序绘制的原创界面图形，不是第三方菜谱照片。

## 最终生图提示词

Use case: photorealistic-natural. Asset type: hero photograph for a Chinese family meal planning app. A beautiful appetizing humble Chinese home cooked dinner photographed at a gentle 35 degree overhead angle, ceramic ivory shallow plate of vibrant tomato scrambled eggs in foreground, small off-white plate of glossy garlic lettuce beside it, small ceramic bowl of clear nori egg drop soup slightly behind. Warm off-white linen and light natural oak table. Comfortable real domestic food styling, soft side daylight, restrained terracotta and olive accents, detailed food texture, natural non-greasy shine, subtle depth of field. Three dishes only, no meat, no sesame, no peppers, no extra garnishes that imply added recipe ingredients. Wide 3:2 framing, food centered with comfortable breathing room; hero will crop to wide. High quality editorial food photography, no people, no hands, no text, no logos, no watermarks. This is a generated illustrative photograph, not documentation of an actual cook.

生产方式为内建imagegen，不是CLI或另行调用付费Provider。使用来源、素材说明与提示词保留于本文件，原创素材遵循仓库根目录 [MIT License](../LICENSE)。

当前推荐优先首页已移除独立菜品展示区，只显示当餐一份方案与分类插图；family-table-v2.jpg保留在docs/assets作为备用素材，不随小程序打包，不冒充当前推荐的实拍图。
