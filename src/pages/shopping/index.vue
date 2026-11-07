<script setup lang="ts">
import {computed} from 'vue'
import {onShow} from '@dcloudio/uni-app'
import BrandHeader from '../../components/BrandHeader.vue'
import {useTodayMenu} from '../../services/menu'
const {shoppingPeopleLabel,mealLabel,shoppingScope,shoppingConfirmed,shoppingRecipes,ingredients,checkedKeys,selectMeal,selectShoppingScope,toggleChecked,refresh,saveError}=useTodayMenu()
const rangeLabel=computed(()=>shoppingScope.value==='day'?'今天两餐':shoppingScope.value==='lunch'?'午餐':'晚餐')
onShow(refresh)
function menu(){if(shoppingScope.value!=='day')selectMeal(shoppingScope.value);uni.switchTab({url:'/pages/today/index',success:()=>uni.pageScrollTo({scrollTop:0,duration:0})})}
</script>
<template><view class="page">
 <BrandHeader /><text class="eyebrow">照着准备，不用再列清单</text><text class="title">买菜清单</text>
 <view v-if="shoppingConfirmed" class="confirmed-shopping" role="status">{{ rangeLabel }}已定好 · {{ shoppingPeopleLabel }}</view>
 <text v-else class="subtitle">{{ rangeLabel }}，{{ shoppingPeopleLabel }}。</text>
 <view v-if="saveError" class="demo-note">{{ saveError }}</view>
 <view class="range-tabs"><button :class="{active:shoppingScope==='lunch'}" @click="selectShoppingScope('lunch')">午餐</button><button :class="{active:shoppingScope==='dinner'}" @click="selectShoppingScope('dinner')">晚餐</button><button :class="{active:shoppingScope==='day'}" @click="selectShoppingScope('day')">今天两餐</button></view>
 <template v-if="ingredients.length"><view class="shopping-summary"><text>{{ shoppingRecipes.length }} 道菜 · {{ ingredients.length }} 种食材</text><text>点一下标记已备好</text></view><view class="shopping-list"><button v-for="item in ingredients" :key="item.key" class="shopping-row" :class="{checked:checkedKeys.includes(item.key)}" :aria-label="(checkedKeys.includes(item.key)?'取消已备好':'标记已备好')+item.name" @click="toggleChecked(item.key)"><view class="check-circle">{{ checkedKeys.includes(item.key)?'✓':'' }}</view><view class="ingredient-copy"><view class="ingredient-name">{{ item.name }}</view><view class="ingredient-source">{{ item.recipeNames.join('、') }}</view></view><text class="shopping-amount">{{ item.amount }} <text>{{ item.unit }}</text></text></button></view><view class="demo-note"><view class="note-dot" /><text>家里已经有的也可以勾上；调味先少放，尝味再补。</text></view><button class="secondary continue-button" @click="menu">回到{{ shoppingScope==='day'?mealLabel:rangeLabel }}菜单</button></template>
 <view v-else class="empty-panel"><image class="empty-art" src="/static/ui/empty-basket.png" mode="aspectFit" /><view class="empty-title">这餐还没有菜</view><view class="empty-description">回首页点“换一套”，我来帮你安排。</view><button class="primary" @click="menu">帮我想想吃什么</button></view>
</view></template>
<style scoped>
.confirmed-shopping { margin-top:12px; padding:10px 14px; border-radius:12px; background:#edf2e2; color:#455832; font-size:18px; font-weight:650; }
.range-tabs {display:flex;gap:5px;border-radius:15px;background:#eee7dd;padding:5px;margin-top:22px;}.range-tabs button {flex:1;min-height:48px;background:transparent;padding:10px 5px;margin:0;border-radius:11px;color:#8a7861;font-size:17px;}.range-tabs button.active {background:#fffdf8;color:#b75633;font-weight:650;}.shopping-summary {display:flex;align-items:center;justify-content:space-between;gap:8px;margin:25px 0 14px;font-size:16px;font-weight:600;}.shopping-summary text:last-child {font-size:14px;color:#93816c;font-weight:400;}.shopping-list {padding:0 16px;background:#fff;border:1px solid #eee7dc;border-radius:21px;}.shopping-row {display:flex;align-items:center;gap:12px;width:100%;padding:17px 0;background:transparent;text-align:left;}.shopping-row + .shopping-row {border-top:1px solid #eee7dd;}.check-circle {width:27px;height:27px;border:1px solid #d4c6b3;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#fff;}.shopping-row.checked .check-circle {background:#8e9c73;border-color:#8e9c73;}.ingredient-copy {flex:1;min-width:0;}.ingredient-name {font-size:19px;font-weight:600;}.ingredient-source {font-size:13px;color:#a09382;line-height:1.7;margin-top:4px;}.shopping-row.checked .ingredient-name {text-decoration:line-through;color:#a2998b;}.shopping-amount {font-size:19px;font-weight:650;white-space:nowrap;}.shopping-amount text {font-size:14px;font-weight:400;color:#8d806e;}.continue-button {width:100%;margin-top:20px;font-size:18px;}
</style>
