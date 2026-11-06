<script setup lang="ts">
import BrandHeader from '../../components/BrandHeader.vue'
import PersonCounter from '../../components/PersonCounter.vue'
import {ref} from 'vue'
import {onShow} from '@dcloudio/uni-app'
import {useTodayMenu} from '../../services/menu'
import {allergenOptions,ingredientGroups} from '../../domain/preferences.mjs'
const {profile,total,summary,changePeople:change,updateMealHousehold:update,saveError,activeMeal,mealLabel,selectMeal,preferences,updatePreferences,notice,refresh}=useTodayMenu()
const showPreferences=ref(false),showGender=ref(false)
onShow(refresh)
function toggleAllergen(value:string){const list=preferences.excludedAllergens;updatePreferences({excludedAllergens:list.includes(value)?list.filter(v=>v!==value):[...list,value]})}
function hasGroup(keys:string[]){return keys.every(k=>preferences.excludedIngredientKeys.includes(k))}
function toggleGroup(keys:string[]){const list=preferences.excludedIngredientKeys;updatePreferences({excludedIngredientKeys:hasGroup(keys)?list.filter(k=>!keys.includes(k)):[...list,...keys]})}

</script>
<template><view class="page">
  <BrandHeader /><text class="eyebrow">一家人的口味，都放在心上</text><text class="title">{{ mealLabel }}，几个人吃饭？</text><text class="subtitle">午晚餐分别记住人数和饭量，改这一餐不影响另一餐。</text>
  <view class="meal-tabs"><button :class="{selected:activeMeal==='lunch'}" @click="selectMeal('lunch')">午餐人数</button><button :class="{selected:activeMeal==='dinner'}" @click="selectMeal('dinner')">晚餐人数</button></view>
  <view class="family-overview"><view><view class="total-number">{{ total }}<text> 人用餐</text></view><view class="overview-description">{{ summary }}</view></view><image src="/static/ui/empty-family.png" mode="aspectFit" /></view>
  <view class="heading-row"><text class="section-title">一起吃饭的人</text><text class="saved-label">{{ saveError ? '保存失败' : '自动保存' }}</text></view>
  <view class="panel count-panel">
    <PersonCounter label="大人" description="不包含下面单独填写的老人" :value="profile.adults" :min="total === 1 ? profile.adults : 0" :max="profile.adults + 12 - total" @change="change('adults',$event)" />
    <PersonCounter label="儿童" description="按家里孩子的实际情况填写" :value="profile.children" :min="total === 1 ? profile.children : 0" :max="profile.children + 12 - total" @change="change('children',$event)" />
    <PersonCounter label="老人" description="单独计数，不和大人重复填写" :value="profile.seniors" :min="total === 1 ? profile.seniors : 0" :max="profile.seniors + 12 - total" @change="change('seniors',$event)" />
  </view>
  <view class="heading-row"><text class="section-title">饭量，按你们家的来</text></view>
  <view class="appetite-options"><button v-for="option in [{value:.8,label:'少一点'},{value:1,label:'标准份量'},{value:1.2,label:'多一点'}]" :key="option.value" class="appetite-button" :class="{selected:profile.appetite === option.value}" @click="update({appetite:option.value})">{{ option.label }}</button></view>
  <view class="section-help">饭量调整整桌菜的用量；人数增加时多添菜，不会把每道菜成倍放大，也不会仅凭年龄或性别减份量。</view>
  <button class="disclosure" @click="showGender=!showGender">家人性别（选填）<text>{{showGender?'收起 −':'展开 +'}}</text></button>
  <view v-if="showGender" class="panel count-panel"><PersonCounter label="男性" :value="profile.males" :min="0" :max="total - profile.females" @change="change('males',$event)" /><PersonCounter label="女性" :value="profile.females" :min="0" :max="total - profile.males" @change="change('females',$event)" /><view class="gender-note">未填写 {{ total - profile.males - profile.females }} 人 · 仅作家庭记录，不影响份量换算</view></view>
  <button class="disclosure" @click="showPreferences=!showPreferences">全家的口味与忌口<text>{{showPreferences?'收起 −':'设置 ›'}}</text></button>
  <view class="preference-summary">{{preferences.maxSpice===0?'清淡不辣':'可以微辣'}} · {{preferences.preferSoft?'优先软一点':'口感不限'}}<text v-if="preferences.excludedAllergens.length"> · 避开{{preferences.excludedAllergens.join('、')}}</text></view>
  <view v-if="showPreferences" class="panel preferences">
   <text class="section-title">喜欢什么口味？</text>
   <view class="choice-row"><button :class="{selected:preferences.maxSpice===0}" @click="updatePreferences({maxSpice:0})">清淡不辣</button><button :class="{selected:preferences.maxSpice===1}" @click="updatePreferences({maxSpice:1})">可以微辣</button></view>
   <button class="soft-choice" :class="{selected:preferences.preferSoft}" @click="updatePreferences({preferSoft:!preferences.preferSoft})">{{preferences.preferSoft?'✓ ':''}}优先选软一点的菜</button>
   <text class="section-title choice-title">不吃哪些食材？</text>
   <text class="section-help">点一下选中，再点取消。两餐都会避开。</text>
   <view class="choice-row wrap"><button v-for="group in ingredientGroups" :key="group.label" :class="{selected:hasGroup(group.keys)}" @click="toggleGroup(group.keys)">{{hasGroup(group.keys)?'✓ ':''}}{{group.label}}</button></view>
   <text class="section-title choice-title">需要避开的过敏原</text>
   <view class="choice-row wrap"><button v-for="item in allergenOptions" :key="item" :class="{selected:preferences.excludedAllergens.includes(item)}" @click="toggleAllergen(item)">{{preferences.excludedAllergens.includes(item)?'✓ ':''}}{{item}}</button></view>
   <view class="section-help">按菜谱标注避开相关原料。购买调味料仍需核对包装，也要注意共用锅具带入过敏原。已定好的菜如果碰到新忌口，会重新搭配并请你确认。</view>
  </view>
  <view v-if="notice" class="section-help">{{notice}}</view>
  <view class="version-label">FamilyMenu 0.2.0 · 设置自动保存在本机</view>
  <view class="demo-note"><view class="note-dot" /><text>{{ saveError || '设置保存在这台设备，下次打开仍会记住。' }}</text></view>
</view></template>
<style scoped>
.family-overview { display:flex; align-items:center; justify-content:space-between; background:#f5e9da; border-radius:23px; padding:18px 22px; margin-top:24px; gap:12px; }.family-overview image { width:100px; height:100px; flex-shrink:0; }.total-number { font-size:44px; font-weight:750; line-height:1.4; }.total-number text { font-size:17px; font-weight:500; }.overview-description { font-size:13px; color:#826d56; line-height:1.8; margin-top:4px; }.count-panel { padding:0 16px; }.saved-label { font-size:13px; color:#7e8b65; }.appetite-options { display:flex; gap:8px; }.appetite-button { flex:1; min-height:48px; border-radius:13px; background:#eee9e1; font-size:16px; padding:12px 6px; }.appetite-button.selected { background:#e86b43; color:#fff; font-weight:600; }.section-help { font-size:12px; color:#8b7e6c; line-height:1.9; margin-top:12px; }.gender-note { border-top:1px solid #eee8df; font-size:12px; color:#8b7e6c; line-height:1.8; padding:14px 0; }
.meal-tabs,.choice-row {display:flex;gap:10px;margin-top:16px;}.meal-tabs button,.choice-row button,.soft-choice {margin:0;min-height:48px;padding:12px 16px;background:#f1e9dd;border-radius:13px;font-size:17px;color:#725a44;}.meal-tabs button {flex:1;}.selected {background:#e86b43!important;color:white!important;}.wrap {flex-wrap:wrap;}.disclosure {display:flex;justify-content:space-between;align-items:center;width:100%;min-height:60px;padding:12px 0;margin-top:22px;font-size:19px;font-weight:600;background:transparent;text-align:left;}.disclosure text {font-size:15px;color:#91633e;}.preference-summary {font-size:16px;line-height:1.9;color:#826d56;margin-bottom:12px;}.preferences {padding:18px;}.choice-title {display:block;margin-top:26px;}.soft-choice {width:100%;margin-top:12px;text-align:left;}.section-help {font-size:15px;}.version-label {font-size:14px;color:#8b7e6c;margin:26px 0 8px;}
</style>
