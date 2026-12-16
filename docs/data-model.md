# 数据模型 v0.1

设计稿，除 Recipe 样例外未创建云端集合。通用字段为 `_id`、schemaVersion、createdAt、updatedAt、version；时间均用服务端时间。ID 为不透明字符串，不从手机号或 OPENID 派生。familyId 是所有家庭资源的强制分区字段。

| 集合 | 关键字段与约束 |
| --- | --- |
| users | 内部 userId、受限存储 openId、状态；openId 唯一，不返回前端 |
| families | name、ownerUserId、servings 1–12、status；没有默认全局家庭 |
| memberships | familyId、userId、role owner/cook/member、status；(familyId,userId) 唯一 |
| familyPreferences | familyId、excludedIngredientKeys、allergens、flavors、knownRecipeIds、maxMinutes；familyId 唯一 |
| recipes | 全局只读，id + revision 唯一；仅发布审核通过版本 |
| favorites | familyId、userId、recipeId；三元组唯一 |
| menus | familyId、date YYYY-MM-DD、meal lunch/dinner、status draft/confirmed/cooked、items(recipeId,revision,servings)、confirmedBy、idempotencyKey；(familyId,date,meal) 唯一 |
| dishRequests | familyId、userId、recipeId、date、meal、status proposed/accepted/rejected、handledBy；跨家 recipe 请求仍须成员核验 |
| shoppingLists | familyId、menuId、menuVersion、items(key,name,amount,unit,checked,sourceRecipeIds)、version；menuId 唯一；菜单改动须提示重新生成 |
| cookingHistory | familyId、menuId、cookedAt、recordedBy、recipeSnapshots；menuId 唯一，防重复提交 |
| invitations | familyId、tokenHash、expiresAt、maxUses、usedCount、revokedAt；只保存哈希，事务消费，不包含明文邀请码 |
| operationKeys | familyId、actorId、action、idempotencyKey、resultRef、expiresAt；作用域组合唯一 |

## Recipe 标准

实际样例见 `data/recipes.samples.json`。必须包含 schemaVersion、id、revision、name、category、servings、minutes、difficulty、ingredients、steps、allergens、tips、safetyNotes、source、status、review。
Ingredient 为 `{key,name,amount,unit}`；amount 正数，unit 标准化为 g/ml/个等；无法量化的“适量”应由编辑给参考区间再审核，不能自动以 0 代替。不同部位/干湿状态使用不同 key，禁止仅按显示名合并。调味料标识及缩放上限在业务阶段补充。
Step 为 `{order,text}`，顺序从 1 连续；内容包含处理、切配、火力、时间/成熟状态、调味、出锅。不能只写“炒熟即可”。source 保存 kind、reference、license、commit；来源是仓库时必须固定 commit，不用浮动分支证明权利。
review 保存 reviewer、reviewedAt、checks，允许状态 draft/in_review/editorial_reviewed/approved/rejected/withdrawn。approved 必须同时有 structure、quantity、steps、safety、allergens、rights 六项记录。自动验证只检查字段和记录存在，无法证明人已试做。

## 索引及安全

建议复合查询索引：memberships(userId,status)、menus(familyId,date,meal)、dishRequests(familyId,date,status)、cookingHistory(familyId,cookedAt)、recipes(status,category)。上表唯一性需在选定云数据库能力上建立唯一索引或通过确定性文档 ID + 事务保证，不假定 UI 配置已完成。
数据操作必须先从当前身份解析 active membership，不能先查全表再前端过滤。测试覆盖用户 A 篡改 familyId、直接资源 ID、邀请重放/过期/并发消费、撤销成员后的访问和版本冲突。

## 隐私及生命周期

家庭偏好可能反映健康情况，只采集做饭必要的信息，避免采集诊断信息。退出家庭立即撤销权限；历史操作人可匿名化。删除个人资料、关闭家庭、备份保留期与清理任务须在正式体验前确定并向用户说明。导出仅限所属家庭 owner，排除 openId 与邀请哈希。

## 当前本机模型补充

Household为adults、children、seniors及选填males、females和appetite；年龄组不重复相加，总数1–12；性别数量不计入总数且不决定用量。appetite取0.8/1/1.2，按实际食量选择。
TodayMenu按本机日期保存唯一recipeId数组；ShoppingChecked按同日保存食材key+unit。人数或菜单改变后清空勾选，避免误认已备数量。当前没有服务端用户身份或家庭共享。

最近一次换单菜或去掉菜的撤销快照只保存在当前运行中，不写入 plans:v3。撤销只恢复对应餐次的菜单和单餐、全天勾选。跨日、变更菜单或忌口、确认被改动的菜单，以及更新对应单餐或全天的勾选时，旧快照失效。

读到旧版保存的整组「鸡肉」或「鱼」食材键时，自动补齐第二批菜谱新增的鸡块、鸡爪、鲜鱼键。食材忌口和过敏原各自核对；菜单中有新识别出的忌口食材时，按已有规则重新搭配并请用户确认。
editorial_reviewed表示AI已做来源对照、编辑和安全检查，review.method必须明确，不要求人工逐道试做。原approved及旧人审/试做记录作为历史协议保留，不冒充当前已实测。

当前本机餐次模型为plans:v3按date保存lunch/dinner，每餐独立generatedIds/manualIds/shownIds/confirmed/round/household/missingRoles；household含年龄分组、性别与饭量。missingRoles不是可信结论，只是上次算完的快照：它由`planRoles(plan)`按“结构要几道 vs 实际选中几道”重算，`restore()`读档后统一覆盖两餐，因此旧存档里的残留缺口会自动消失，不需要迁移。删菜只删不加（不自动补同类），手动加的菜（manualIds）不随人数增减。只改当前餐人数并重搭该餐，另一餐完整保留；全天清单按两餐各自人数、饭量和菜品角色（普通菜/汤/主食）计算后合并。household:v2存两餐默认人数及共用preferences（excludedAllergens/excludedIngredientKeys/maxSpice/preferSoft）；菜单存preferenceSignature，冷启动也复查新禁忌。兼容读取旧v1家庭设置/v2菜单，不删除历史。旧单日选菜键保留，不再作为当前推荐状态。确认采用不等于实际做过，实际做菜历史未实现。
