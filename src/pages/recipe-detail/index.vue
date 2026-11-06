<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { recipes } from '../../data/catalog'
import RecipeDetails from '../../components/RecipeDetails.vue'
import { useTodayMenu } from '../../services/menu'
const id=ref('')
const recipe=computed(()=>recipes.find(r=>r.id===id.value))
const { total,summary,allowed,blocked,isAdded, addRecipe, saveError, mealLabel, seasonOf, seasonText }=useTodayMenu()
onLoad(query=>{id.value=typeof query?.id==='string'?query.id:''})
function back() { if(getCurrentPages().length>1) uni.navigateBack();else uni.switchTab({url:'/pages/recipes/index'}) }
function today() { uni.switchTab({url:'/pages/today/index',success:()=>uni.pageScrollTo({scrollTop:0,duration:0})}) }
function add() { if(recipe.value) addRecipe(recipe.value.id) }
</script>
<template><view class="page detail-page">
 <view class="detail-topbar"><button class="back-button" aria-label="返回上一页" @click="back">‹</button><text>菜谱详情</text><button class="today-link" @click="today">{{ mealLabel }}菜单</button></view>
 <template v-if="recipe"><text class="eyebrow">好好做一餐，慢慢过日子</text><text class="title recipe-title">{{ recipe.name }}</text><view class="recipe-meta">约 {{ recipe.minutes }} 分钟 · {{ recipe.difficulty || '家常做法' }}</view><view class="serving-banner"><text>{{ total }} 人用餐</text><text>{{ summary }}</text></view>
 <view v-if="seasonText(recipe)" class="season-note" :class="{off:seasonOf(recipe).kind==='off'}">{{ seasonText(recipe) }}</view>
 <button class="primary detail-add" :class="{added:isAdded(recipe.id)}" :disabled="isAdded(recipe.id)||!allowed(recipe)" @click="add">{{ !allowed(recipe) ? '已避开这道菜' : isAdded(recipe.id) ? '✓ 已在'+mealLabel+'菜单里' : '+ 加入今天'+mealLabel }}</button><view v-if="saveError" class="demo-note">{{ saveError }}</view>
 <view v-if="!allowed(recipe)" class="demo-note">含已设置避开的{{ blocked(recipe).join("、") }}，不会加入本餐。</view><RecipeDetails :recipe="recipe" />
 <view class="detail-bottom"><button class="secondary" @click="today">回到{{ mealLabel }}菜单 →</button></view></template>
 <view v-else class="empty-panel"><view class="empty-title">暂时找不到这道菜</view><view class="empty-description">回菜谱里看看其他家常菜吧。</view><button class="primary" @click="back">返回菜谱</button></view>
</view></template>
<style scoped>
.detail-topbar { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:26px; font-size:16px; color:#8a7b69; }.back-button { width:44px; height:44px; min-height:44px; border-radius:14px; background:#f0e8dd; color:#8f5f3b; padding:0; display:flex; align-items:center; justify-content:center; font-size:30px; }.today-link { min-height:44px; padding:10px 0; background:transparent; font-size:15px; color:#ad512e; }.recipe-title { margin-top:8px; }.recipe-meta { font-size:15px; color:#8b7b67; margin-top:10px; }.serving-banner { background:#f4ecdf; border-radius:13px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:11px 13px; margin:20px 0 14px; font-size:14px; color:#8b7153; }.serving-banner text:first-child { font-size:15px; font-weight:650; color:#9c5231; }.detail-add { width:100%; margin-bottom:19px; }.season-note { font-size:13px; line-height:1.8; color:#5f7346; background:#eef2e6; border-radius:11px; padding:9px 12px; margin:-2px 0 14px; }.season-note.off { color:#8a7052; background:#f6f0e7; }.detail-add.added { background:#eaf0df; color:#6f8053; box-shadow:none; }.detail-bottom { margin-top:20px; position:sticky; bottom:0; background:#faf8f4; padding:10px 0 8px; }.detail-bottom button { width:100%; }
.detail-page { padding-bottom:36px; }
</style>
