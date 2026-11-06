const environmentId = import.meta.env.VITE_CLOUDBASE_ENV_ID?.trim()
// 仅在微信端按需初始化；不冒用用户身份，不把 OPENID 从客户端传给服务端。
export function initCloud(): void {
  // #ifdef MP-WEIXIN
  if (environmentId && typeof wx !== 'undefined' && wx.cloud) {
    wx.cloud.init({ env: environmentId, traceUser: false })
  }
  // #endif
}
export async function checkCloudConnection(): Promise<unknown> {
  // #ifdef MP-WEIXIN
  if (!environmentId) throw new Error('尚未配置云开发环境')
  if (typeof wx === 'undefined' || !wx.cloud) throw new Error('当前微信基础库不支持云开发')
  const response = await wx.cloud.callFunction({ name: 'health', data: {} })
  return response.result
  // #endif
  // #ifndef MP-WEIXIN
  throw new Error('云连接检查需要在微信小程序中运行')
  // #endif
}
