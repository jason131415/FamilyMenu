<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { initCloud } from './services/cloud'
onLaunch(initCloud)
</script>
<style>
page { background: #f7f4ea; color: #29382c; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 36rpx; line-height: 1.65; }
view, text, button, input { box-sizing: border-box; }
.page { padding: 36rpx 32rpx 64rpx; max-width: 1000rpx; margin: auto; }
.eyebrow { font-size: 24rpx; letter-spacing: 5rpx; color: #6c725f; }
.title { display: block; font-size: 62rpx; font-weight: 700; line-height: 1.3; margin: 16rpx 0; }
.subtitle { color: #62685c; font-size: 32rpx; }
.card { background: #fffef8; border: 2rpx solid #dedfce; border-radius: 24rpx; padding: 30rpx; margin-top: 24rpx; }
.hero { background: #304c39; color: #fffef8; border: none; padding: 42rpx 32rpx; }
.hero .subtitle { color: #e0e5d3; }
.row { display: flex; justify-content: space-between; align-items: center; gap: 16rpx; }
.name { font-weight: 650; font-size: 40rpx; }
.muted { color: #62685c; font-size: 28rpx; }
.tag { display: inline-block; background: #e8ecd9; color: #304c39; border-radius: 10rpx; padding: 4rpx 16rpx; font-size: 26rpx; margin-bottom: 12rpx; }
button { background: #304c39; color: #fffef8; font-size: 36rpx; border-radius: 16rpx; min-height: 96rpx; line-height: 96rpx; margin-top: 24rpx; }
button::after { border: none; }
button.secondary { background: #e8ecd9; color: #304c39; }
.notice { font-size: 28rpx; padding: 20rpx 0; color: #71512b; }
.section-title { font-size: 42rpx; font-weight: 700; margin-top: 32rpx; }
input { background: #fffef8; border: 2rpx solid #b6bda8; border-radius: 16rpx; min-height: 96rpx; padding: 20rpx 24rpx; margin-top: 28rpx; font-size: 36rpx; }
.step { border-top: 2rpx solid #e5e5d8; padding-top: 18rpx; margin-top: 18rpx; }
</style>
