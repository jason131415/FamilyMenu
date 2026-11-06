# CloudBase 接入准备

当前只有前端初始化适配器、health 云函数和默认拒绝规则样例，未创建环境、未部署、未做云端联调。

1. 使用拥有权限的小程序 AppID，开通/关联 CloudBase 环境；费用、地域和账号归属由用户确定。
2. 在本机 `.env.local` 填 `VITE_CLOUDBASE_ENV_ID`；在 `src/manifest.json` 的 `mp-weixin.appid` 填 AppID。环境 ID 不是密钥，不要放任何管理端密钥到前端。
3. 微信开发者工具导入 `dist/build/mp-weixin`。从项目根单独上传 `cloudfunctions/health`，使用云端安装依赖。若用工具自动识别云函数目录，配置其 cloudfunctionRoot 为指向本仓库 cloudfunctions 的相对路径；不要改生成代码后期待长期保留。
4. 在微信端调用 `checkCloudConnection()`，核对 `{ok:true,service:'familymenu'}`。当前页面未提供连接按钮，避免让浏览者误以为已接通。
5. 建集合与索引，将 database.rules.json 的拒绝策略分别应用到所有集合并实际验证。文件只是控制台规则内容样例，不会自动部署。
6. 后续业务统一经云函数处理。云函数拥有较高权限，必须自己核验调用者、有效家庭成员身份、角色、输入及版本；不能依赖数据库规则替代服务端鉴权。

默认不允许客户端直接读写任何家庭数据。内置审核菜谱可随包离线分发；后续只读公共目录需要独立放行策略和验证。
