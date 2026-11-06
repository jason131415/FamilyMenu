# 技术架构 v0.1

## 决策

首发微信小程序，采用官方 uni-app vite-ts 模板，Vue 3 + TypeScript。保留 H5 辅助预览能力，不在本轮实现多端身份。CloudBase 使用微信云开发链路：客户端 `wx.cloud.init` / `wx.cloud.callFunction`，后续云函数使用微信云开发服务端 SDK 获得可信微信身份；不混用 Web SDK 自定义登录。

```text
四个主页面 → domain / services → CloudBase 云函数 → 云数据库 / 云存储
     ↓                               ↓
随包已审核公共菜谱             调用者身份 + 家庭成员关系 + 角色
```

当前 src/data 只装载 3 个 draft 演示样例，不是正式发布目录。正式化时由审核产物生成只读目录，发布构建需增加拒绝 draft 的门禁。health 云函数只是连通性支架，不代表业务服务完成。

## 代码边界

- `src/pages`：展示与页面交互，不直接访问数据库。
- `src/domain`：菜谱类型，后续放菜单约束、份量换算与清单合并纯逻辑。
- `src/services`：平台适配；目前只有 cloud.ts，不把微信对象散布在页面。
- `data` / `scripts`：候选内容、验证及离线导出；服务端部署与内容审核分离。
- `cloudfunctions` / `cloudbase`：云函数与安全规则样例；未连接任何环境。

## 云端边界及后续 API

统一返回 `{ok, data?, error?:{code,message}, requestId}`；拒绝时不返回其他家庭存在与否。family.create、invite.create/redeem、menu.confirm、request.create、shopping.update、history.record 后续实现。所有写操作包含 idempotencyKey、expectedVersion；服务端事务约束唯一项，失败可安全重试，不重复生成菜单与记录。

服务端从可信执行上下文取得调用者，不接受请求中的 OPENID。家庭接口每次校验 membership active 和角色，查询条件包含 familyId；按 ID 读取仍须核对资源所属家庭。owner 管成员；owner/cook 确认菜单；member 点菜和更新共享清单。用户不能自提权，家庭不能没有 owner。

数据库客户端默认读写拒绝；云函数拥有高权限，所以每个函数自行实施鉴权。日志只记录 requestId、内部 userId、familyId、错误类别，不记完整邀请、OPENID、饮食健康细节和密钥。图片仅公开审核成品图，用户私有素材采用授权访问。

## 演进与运行

第一阶段本地骨架；第二阶段离线内容与纯业务；第三阶段 CloudBase 单家庭；第四阶段两家庭越权测试与安卓体验；最后评估推广。家庭数量增长不复制代码、不按家庭开独立集合；使用 familyId、索引和配额隔离。当前不增加通用后台或复杂消息系统。

云资源先开发环境再生产环境，分别关联 AppID 和环境 ID；上线前确认地域、成本预算及告警。数据迁移带 schemaVersion、备份和回滚；菜谱不可变 revision，历史保留快照，撤回内容不破坏历史可读性。凭证只存管理端环境或平台密钥服务。

## 依据

- [uni-app 官方 CLI](https://uniapp.dcloud.net.cn/quickstart-cli)：vite-ts、构建与工具导入。
- [CloudBase 微信小程序云函数](https://docs.cloudbase.net/recipes/add-cloud-function-wechat-miniprogram)：环境关联与 wx.cloud 链路。
- [CloudBase 云函数调用](https://docs.cloudbase.net/cloud-function/how-use)：调用方式与后续 SDK 选择。

查询日期 2026-11-06。以上为本轮选型依据，生产部署时仍需按当前账号和平台实际能力核验。
