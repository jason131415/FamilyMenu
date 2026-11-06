<script setup lang="ts">
import BrandHeader from '../../components/BrandHeader.vue'
import PersonCounter from '../../components/PersonCounter.vue'
import { useHousehold } from '../../services/household'
const { profile, total, summary, change, update, saveError } = useHousehold()
</script>
<template><view class="page">
  <BrandHeader /><text class="eyebrow">一家人的口味，都放在心上</text><text class="title">今天，几个人吃饭？</text><text class="subtitle">记下家里的人数，菜数和用量一起调整。</text>
  <view class="family-overview"><view><view class="total-number">{{ total }}<text> 人用餐</text></view><view class="overview-description">{{ summary }}</view></view><image src="/static/ui/empty-family.png" mode="aspectFit" /></view>
  <view class="heading-row"><text class="section-title">一起吃饭的人</text><text class="saved-label">{{ saveError ? '保存失败' : '自动保存' }}</text></view>
  <view class="panel count-panel">
    <PersonCounter label="大人" description="不包含下面单独填写的老人" :value="profile.adults" :min="total === 1 ? profile.adults : 0" :max="profile.adults + 12 - total" @change="change('adults',$event)" />
    <PersonCounter label="儿童" description="按家里孩子的实际情况填写" :value="profile.children" :min="total === 1 ? profile.children : 0" :max="profile.children + 12 - total" @change="change('children',$event)" />
    <PersonCounter label="老人" description="单独计数，不和大人重复填写" :value="profile.seniors" :min="total === 1 ? profile.seniors : 0" :max="profile.seniors + 12 - total" @change="change('seniors',$event)" />
  </view>
  <view class="heading-row"><text class="section-title">饭量，按你们家的来</text></view>
  <view class="appetite-options"><button v-for="option in [{value:.8,label:'少一点'},{value:1,label:'标准份量'},{value:1.2,label:'多一点'}]" :key="option.value" class="appetite-button" :class="{selected:profile.appetite === option.value}" @click="update({appetite:option.value})">{{ option.label }}</button></view>
  <view class="section-help">默认每人一份，孩子和老人的食量差异较大，可以按实际情况调整；不会仅凭年龄或性别减份量。</view>
  <view class="heading-row"><text class="section-title">家人性别</text><text class="pill">选填</text></view>
  <view class="panel count-panel"><PersonCounter label="男性" :value="profile.males" :min="0" :max="total - profile.females" @change="change('males',$event)" /><PersonCounter label="女性" :value="profile.females" :min="0" :max="total - profile.males" @change="change('females',$event)" /><view class="gender-note">未填写 {{ total - profile.males - profile.females }} 人 · 仅作家庭记录，不影响份量换算</view></view>
  <view class="demo-note"><view class="note-dot" /><text>{{ saveError || '设置保存在这台设备，下次打开仍会记住。' }}</text></view>
</view></template>
<style scoped>
.family-overview { display:flex; align-items:center; justify-content:space-between; background:#f5e9da; border-radius:23px; padding:18px 22px; margin-top:24px; gap:12px; }.family-overview image { width:100px; height:100px; flex-shrink:0; }.total-number { font-size:44px; font-weight:750; line-height:1.4; }.total-number text { font-size:17px; font-weight:500; }.overview-description { font-size:12px; color:#826d56; line-height:1.8; margin-top:4px; }.count-panel { padding:0 16px; }.saved-label { font-size:12px; color:#7e8b65; }.appetite-options { display:flex; gap:8px; }.appetite-button { flex:1; min-height:48px; border-radius:13px; background:#eee9e1; font-size:15px; padding:12px 6px; }.appetite-button.selected { background:#e86b43; color:#fff; font-weight:600; }.section-help { font-size:12px; color:#8b7e6c; line-height:1.9; margin-top:12px; }.gender-note { border-top:1px solid #eee8df; font-size:12px; color:#8b7e6c; line-height:1.8; padding:14px 0; }
</style>
