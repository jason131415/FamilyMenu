<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import BrandHeader from '../../components/BrandHeader.vue'
import RecipePreview from '../../components/RecipePreview.vue'
import { recipes } from '../../data/catalog'
import { useHousehold } from '../../services/household'
import { useTodayMenu } from '../../services/menu'
const { total }=useHousehold()
const { isAdded, addRecipe, refresh, selectedRecipes, mealLabel }=useTodayMenu()
const keyword=ref(''),category=ref('全部')
const categories=['全部','荤菜','蔬菜类','鸡蛋豆制品','汤羹类','主食类']
const labels:Record<string,string>={'蔬菜类':'清爽蔬菜','鸡蛋豆制品':'鸡蛋豆腐','汤羹类':'暖心汤羹','主食类':'米面主食'}
const filtered=computed(()=>recipes.filter(r=>(category.value==='全部'||(category.value==='荤菜'?['猪牛羊肉类','鸡鸭类','鱼虾海鲜类'].includes(r.category):r.category===category.value))&&(r.name.includes(keyword.value.trim())||r.ingredients.some(i=>i.name.includes(keyword.value.trim())))))
onShow(refresh)
function clearFilters(){keyword.value='';category.value='全部'}
function settings(){uni.switchTab({url:'/pages/family/index'})}
function open(id:string){uni.navigateTo({url:'/pages/recipe-detail/index?id='+encodeURIComponent(id)})}
function today(){uni.switchTab({url:'/pages/today/index',success:()=>uni.pageScrollTo({scrollTop:0,duration:0})})}
</script>
<template><view class="page" :class="{'has-menu':selectedRecipes.length}">
 <BrandHeader /><text class="eyebrow">把熟悉的味道，慢慢收集</text><text class="title">家常菜谱</text><text class="subtitle">偶尔想换个口味，给{{ mealLabel }}加一道菜。</text>
 <button class="serving-settings" @click="settings"><text>按 <text class="serving-count">{{ total }}</text> 人准备食材</text><text>调整人数 ›</text></button>
 <view class="search-box"><image src="/static/ui/search.png" mode="aspectFit" /><input v-model="keyword" placeholder="搜菜名，也可以搜食材" aria-label="搜索菜名或食材" confirm-type="search" /><button v-if="keyword" class="clear-search" aria-label="清除搜索" @click="keyword=''">×</button></view>
 <view class="filters"><button v-for="item in categories" :key="item" class="filter-chip" :class="{active:category===item}" @click="category=item">{{ labels[item]||item }}</button></view>
 <view class="result-heading"><text>厨房里的拿手好菜</text><text class="result-count">{{ filtered.length }} 道家常菜</text></view>
 <view v-if="!filtered.length" class="empty-panel"><image class="empty-art" src="/static/ui/empty-search.png" mode="aspectFit" /><view class="empty-title">还没找到这道菜</view><view class="empty-description">换个菜名或食材试试，也可以看看全部菜谱。</view><button class="secondary" @click="clearFilters">看看全部菜谱</button></view>
 <RecipePreview v-for="recipe in filtered" :key="recipe.id" :recipe="recipe" show-add :selected="isAdded(recipe.id)" @open="open(recipe.id)" @add="addRecipe(recipe.id)" />
 <button v-if="selectedRecipes.length" class="menu-shortcut primary" @click="today">{{ mealLabel }} {{ selectedRecipes.length }} 道菜 · 回去看看 →</button>
</view></template>
<style scoped>
.serving-settings { width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f3ece2;border-radius:13px;padding:12px;margin-top:20px;text-align:left;font-size:13px;color:#947556; }.serving-count {font-size:18px;font-weight:650;color:#a6502d;}
.search-box {display:flex;align-items:center;gap:11px;min-height:54px;background:#fff;border:1px solid #e7dfd4;padding:0 15px;border-radius:16px;margin-top:18px;}.search-box image {width:21px;height:21px;flex-shrink:0;}.search-box input {flex:1;width:100%;min-width:0;font-size:16px;height:52px;color:#302d28;}.clear-search {width:30px;padding:0;min-height:48px;font-size:25px;color:#968774;background:transparent;}
.filters {display:flex;flex-wrap:wrap;gap:8px;margin-top:17px;}.filter-chip {margin:0;border-radius:11px;padding:10px 12px;min-height:44px;font-size:13px;color:#7b7369;background:#efebe4;}.filter-chip.active {background:#e86b43;color:#fff;font-weight:600;}.result-heading {display:flex;justify-content:space-between;align-items:center;margin-top:28px;margin-bottom:7px;font-size:17px;font-weight:600;}.result-count {font-size:12px;color:#8d8071;font-weight:400;}.page.has-menu {padding-bottom:100px;}.menu-shortcut {position:fixed;left:22px;right:22px;bottom:calc(76px + env(safe-area-inset-bottom));width:auto;max-width:436px;margin:0 auto;z-index:4;box-shadow:0 7px 22px #a06b3d30;}
/* #ifdef MP-WEIXIN */
.menu-shortcut {bottom:calc(14px + env(safe-area-inset-bottom));}
/* #endif */
</style>
