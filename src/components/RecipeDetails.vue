<script setup lang="ts">
import type { Recipe } from '../domain/recipe'
import { useHousehold } from '../services/household'
import {useTodayMenu} from '../services/menu'
defineProps<{recipe:Recipe}>()
const { total }=useHousehold()
const {quantityFor,stepFor,partsFor}=useTodayMenu()
</script>
<template><view class="recipe-detail">
  <view class="detail-intro"><text class="pill">{{ recipe.category }}</text><text class="muted">已按 {{ total }} 人调整用量</text></view>
  <view class="detail-title">食材与用量</view><view class="ingredient-table"><view v-for="item in recipe.ingredients" :key="item.key" class="ingredient-row"><text>{{ item.name }}</text><text class="amount">{{ quantityFor(recipe,item.amount,item.unit) }} <text class="unit">{{ item.unit }}</text></text></view></view>
  <view class="quantity-help"><text v-if="partsFor(recipe)>1">这道用量已结合本餐菜数分摊，避免每道都做一大份。</text>调味先少放，尝味再补；人数多时注意锅具容量。</view>
  <view class="detail-title">一步步来</view><view v-for="step in recipe.steps" :key="step.order" class="cooking-step"><text class="step-number">{{ step.order }}</text><text class="step-copy">{{ stepFor(recipe,step.text) }}</text></view>
  <view class="tips-box"><text class="tips-heading">厨房小提醒</text><view v-for="tip in recipe.tips" :key="tip" class="tip-copy">{{ stepFor(recipe,tip) }}</view><view v-for="note in recipe.safetyNotes" :key="note" class="tip-copy">{{ note }}</view><view class="tip-copy">过敏原：{{ recipe.allergens.join('、') || '未列常见过敏原，仍须核对具体配料' }}</view></view>
</view></template>
<style scoped>
.recipe-detail { background:#fff; border:1px solid #eee8df; border-radius:22px; padding:20px 18px; }
.detail-intro { display:flex; align-items:center; justify-content:space-between; gap:6px; }.detail-intro .muted { font-size:12px; }.detail-title { font-size:21px; font-weight:700; margin:24px 0 14px; }.ingredient-table { background:#faf8f4; border-radius:14px; padding:2px 15px; }.ingredient-row { display:flex; justify-content:space-between; gap:12px; padding:11px 0; font-size:19px; }.ingredient-row + .ingredient-row { border-top:1px solid #eae4d9; }.amount { font-weight:600; white-space:nowrap; }.unit { color:#8b7f70; font-weight:400; font-size:14px; }.quantity-help { color:#8b7e6c; font-size:12px; line-height:1.9; margin-top:10px; }.cooking-step { display:flex; gap:13px; margin:0 0 21px; }.step-number { display:flex; align-items:center; justify-content:center; width:26px; height:26px; flex-shrink:0; border-radius:9px; background:#f9e6d8; color:#ae502d; font-size:14px; font-weight:700; margin-top:3px; }.step-copy { font-size:20px; line-height:1.85; }.tips-box { padding:16px; background:#f7f4eb; border-radius:14px; }.tips-heading { display:block; font-size:15px; font-weight:600; margin-bottom:7px; }.tip-copy { font-size:16px; line-height:1.85; color:#7b6b58; margin-top:6px; }
</style>
