<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { initCloud } from './services/cloud'
onLaunch(initCloud)
</script>
<style>
page { background: #faf8f4; color: #302d28; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 18px; line-height: 1.65; }
view, text, button, input { box-sizing: border-box; }
button { margin: 0; padding: 0; font: inherit; border-radius: 0; background: transparent; color: inherit; line-height: 1.5 !important; }
button::after { border: none !important; }
button[disabled] { color: #847b71; background: #eee9e2; }
.page { max-width: 480px; margin: 0 auto; padding: calc(var(--status-bar-height, 0px) + 24px) 22px 36px; }
.brand { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 30px; }
.brand-lockup { display: flex; align-items: center; gap: 9px; }
.brand-mark { width: 34px; height: 34px; border-radius: 12px; background: #e96b42; display: flex; align-items: center; justify-content: center; }
.brand-mark image { width: 24px; height: 24px; }
.brand-name { font-size: 15px; font-weight: 700; letter-spacing: .2px; }
.brand-note { font-size: 12px; color: #82796f; }
.eyebrow { font-size: 12px; color: #9b6a50; letter-spacing: 2px; }
.title { display: block; font-size: 32px; font-weight: 750; line-height: 1.35; letter-spacing: -1px; margin-top: 9px; }
.subtitle { display: block; font-size: 15px; color: #7b7369; margin-top: 10px; line-height: 1.75; }
.heading-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 27px 0 13px; }
.section-title { font-size: 21px; font-weight: 700; letter-spacing: -.4px; }
.text-action { font-size: 14px; color: #ad4729; background: transparent; padding: 0; min-height: 48px; display: flex; align-items: center; gap: 8px; }
.primary { min-height: 52px; padding: 13px 20px; display: flex; align-items: center; justify-content: center; gap: 14px; border-radius: 16px; background: #e86b43; color: #fff; font-size: 17px; font-weight: 650; box-shadow: 0 7px 16px rgba(201, 95, 53, .12); }
.secondary { min-height: 50px; padding: 12px 20px; border: 1px solid #ded5c9; border-radius: 15px; background: #fff; font-size: 16px; font-weight: 600; }
.muted { font-size: 14px; line-height: 1.75; color: #7b7369; }
.demo-note { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: #897768; line-height: 1.8; margin-top: 19px; }
.note-dot { flex-shrink: 0; width: 5px; height: 5px; background: #d79c75; border-radius: 50%; margin-top: 8px; }
.pill { display: inline-flex; align-items: center; padding: 4px 9px; border-radius: 7px; background: #f8ece2; color: #a35c35; font-size: 11px; font-weight: 600; letter-spacing: .3px; }
.panel { background: #fff; border: 1px solid #ede7df; border-radius: 20px; padding: 21px; }
.divider { height: 1px; background: #eee8df; margin: 20px 0; }
.empty-panel { padding: 30px 22px; border-radius: 24px; background: #fff; border: 1px solid #eee8df; text-align: center; margin-top: 26px; }
.empty-art { width: 128px; height: 128px; margin: 2px auto 20px; }
.empty-title { font-size: 22px; font-weight: 700; line-height: 1.5; }
.empty-description { font-size: 15px; color: #7b7369; margin: 10px auto 24px; max-width: 290px; line-height: 1.8; }
.info-row { display: flex; align-items: center; gap: 14px; padding: 16px 0; }
.info-row + .info-row { border-top: 1px solid #eee8df; }
.info-symbol { width: 40px; height: 40px; border-radius: 13px; background: #f6eee3; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.info-symbol image { width: 23px; height: 23px; }
.info-label { font-size: 16px; font-weight: 600; }
.info-desc { font-size: 13px; color: #82796f; margin-top: 3px; }
/* #ifdef MP-WEIXIN */
.page { padding-top: calc(var(--status-bar-height, 0px) + 50px); }
/* #endif */
/* #ifdef H5 */
body { background: #f3eee7; }
uni-button { line-height: 1.5 !important; }
uni-button::after { border: none !important; }
uni-page-body { min-height: 100%; }
uni-tabbar .uni-tabbar { max-width: 480px; margin: auto; border-top: 1px solid #eee7dd; }
button:focus-visible { outline: 3px solid #79533a; outline-offset: 3px; }
/* #endif */
</style>
