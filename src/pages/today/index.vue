<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import BrandHeader from '../../components/BrandHeader.vue'
import RecipePreview from '../../components/RecipePreview.vue'
import { useTodayMenu } from '../../services/menu'
import { mealRole, menuStructure } from '../../domain/recommendation.mjs'
import type { Recipe } from '../../domain/recipe'
const {total,activeMeal,mealLabel,selectedRecipes,confirmed,complete,selectMeal,regenerate,removeRecipe,changeDish,confirm,selectShoppingScope,refresh,notice,saveError,seasonName}=useTodayMenu()
const editing=ref(false),todayLabel=ref('')
const roleLabels:Record<string,string>={main:'荤菜',vegetable:'素菜',soup:'汤',staple:'主食'}
const arrangement=computed(()=>{
 const roles=selectedRecipes.value.map(mealRole)
 const words=['零','一','两','三','四','五','六','七','八','九']
 const dishes=roles.filter(r=>r!=='soup'&&r!=='staple').length,soups=roles.filter(r=>r==='soup').length,staples=roles.filter(r=>r==='staple').length
 const text=soups?`${words[dishes]||dishes}菜${words[soups]||soups}汤`:`${words[dishes]||dishes}道菜`
 const expected=menuStructure(total.value),expectedCount=expected.main+expected.vegetable+expected.soup,extra=selectedRecipes.value.length-expectedCount
 return text+(staples?' · 加主食':'')+(extra>0?` · 比常规多${extra}道`:'')
})
function show(){refresh();const d=new Date();todayLabel.value=`今天 · ${d.getMonth()+1}月${d.getDate()}日 ${['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}`}
onShow(show)
function settings(){uni.switchTab({url:'/pages/family/index'})}
function browse(){uni.switchTab({url:'/pages/recipes/index'})}
function open(id:string){uni.navigateTo({url:'/pages/recipe-detail/index?id='+encodeURIComponent(id)})}
function choose(){confirm();selectShoppingScope(activeMeal.value);uni.switchTab({url:'/pages/shopping/index'})}
function switchMeal(meal:'lunch'|'dinner'){selectMeal(meal);editing.value=false}
function changeAll(){regenerate();editing.value=false}
function role(recipe:Recipe){return roleLabels[mealRole(recipe)]}
</script>
<template><view class="page recommendation-page">
 <BrandHeader class="home-brand" /><view class="day-line"><text>{{ todayLabel }}</text><button class="people-link" @click="settings">{{ total }} 人吃饭 <text>›</text></button></view>
 <view class="meal-tabs"><button :class="{active:activeMeal==='lunch'}" @click="switchMeal('lunch')">午餐</button><button :class="{active:activeMeal==='dinner'}" @click="switchMeal('dinner')">晚餐</button></view>
 <text class="title meal-heading">{{ mealLabel }}这样吃，就挺好</text><text class="meal-subtitle">已按{{ total }}人搭配，优先{{ seasonName }}季的菜，点菜名就能看做法。</text>
 <view class="menu-sheet"><view class="sheet-heading"><text>{{ arrangement }}<text v-if="confirmed" class="confirmed-mark"> · 已定好</text></text><button class="sheet-adjust" @click="editing=!editing">{{editing?'收起调整':'调整菜单 ›'}}</button></view>
 <template v-if="selectedRecipes.length"><view v-for="recipe in selectedRecipes" :key="recipe.id" class="menu-dish"><RecipePreview :recipe="recipe" compact :meal-role="role(recipe)" @open="open(recipe.id)" /><view v-if="editing" class="dish-adjust"><button :aria-label="'替换'+recipe.name" @click="changeDish(recipe.id)">换一道</button><button :aria-label="'移除'+recipe.name" @click="removeRecipe(recipe.id)">这道不做</button></view></view></template>
 <view v-else class="no-plan">当前忌口条件下，暂时没有合适搭配。可以到“我家”查看设置。</view>
 </view>
 <view class="main-actions"><button class="change-button" @click="changeAll">换一套</button><button class="primary accept-button" :disabled="!selectedRecipes.length" @click="choose">{{confirmed?'看买菜清单':'就做这些'}}</button></view>
 <view v-if="notice" class="small-message">{{ notice }}</view><view v-if="!complete&&selectedRecipes.length" class="small-message">符合当前口味和忌口的菜暂时不够，先安排这些；也可到“我家”查看设置。</view><view v-if="saveError" class="small-message">{{ saveError }}</view>
 <view v-if="editing" class="adjust-footer"><button class="secondary" @click="browse">给{{ mealLabel }}加一道菜</button><text>手动加的菜会保留，“换一套”只重搭其余菜。</text></view>
</view></template>
<style scoped>
.recommendation-page {padding-bottom:160px;}.home-brand {margin-bottom:13px;}.day-line {display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:16px;color:#857661;margin-bottom:8px;}.people-link {display:flex;align-items:center;gap:10px;font-size:17px;min-height:48px;padding:8px 12px;background:#f1e9dd;border-radius:13px;color:#91633e;}.people-link text {font-size:22px;}.meal-tabs {display:flex;padding:5px;background:#eee7dd;gap:5px;border-radius:17px;margin-bottom:15px;}.meal-tabs button {flex:1;margin:0;min-height:50px;background:transparent;border-radius:13px;font-size:20px;font-weight:600;color:#817260;padding:9px;}.meal-tabs button.active {background:#fffdf8;color:#bf5532;box-shadow:0 3px 10px #7e582410;}.meal-heading {font-size:28px;margin-top:0;letter-spacing:-.5px;}.meal-subtitle {display:block;font-size:16px;color:#897966;line-height:1.8;margin-top:8px;margin-bottom:14px;}.menu-sheet {background:#fff;border:1px solid #ede4d7;border-radius:23px;padding:0 17px;box-shadow:0 9px 28px #5f3e1d05;}.sheet-heading {display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #eee6da;font-size:17px;font-weight:650;}.ready-label {font-size:13px;font-weight:500;color:#73815c;background:#eef1e4;border-radius:7px;padding:4px 7px;}.menu-dish + .menu-dish {border-top:1px solid #eee7dd;}.main-actions {position:fixed;left:22px;right:22px;bottom:calc(82px + env(safe-area-inset-bottom));max-width:436px;display:flex;gap:12px;margin:0 auto;padding:8px 0 4px;background:#faf8f4;z-index:10;border-radius:17px;}.change-button,.accept-button {min-height:58px;border-radius:16px;font-size:20px;font-weight:600;padding:14px 10px;}.change-button {flex:1;background:#fff;border:1px solid #d9ccb9;color:#865f3e;}.accept-button {flex:1.2;}.adjust-link {width:100%;background:transparent;color:#9c7a56;font-size:15px;min-height:52px;padding:16px 0;margin-top:9px;}.other-meal-note {font-size:13px;text-align:center;color:#9a8c7a;line-height:1.8;margin-top:7px;}.no-plan {padding:28px 0;font-size:17px;color:#8c7960;line-height:1.8;}.small-message {font-size:14px;line-height:1.8;color:#947451;margin-top:13px;}.dish-adjust {display:flex;justify-content:flex-end;gap:10px;padding-bottom:12px;}.dish-adjust button {min-height:44px;padding:10px 15px;background:#f6efe4;color:#946c43;border-radius:12px;font-size:15px;}.adjust-footer {padding:13px;background:#f4ecdf;border-radius:16px;}.adjust-footer button {width:100%;font-size:17px;}.adjust-footer text {display:block;margin-top:10px;font-size:13px;color:#917a5e;line-height:1.8;}
.sheet-adjust {min-height:44px;padding:8px 0 8px 12px;background:transparent;color:#a97c53;font-size:15px;}.confirmed-mark {font-size:13px;color:#7e8a63;font-weight:500;}.adjust-footer {margin-top:16px;}
/* #ifdef MP-WEIXIN */
.main-actions {bottom:calc(14px + env(safe-area-inset-bottom));}
/* #endif */
</style>
