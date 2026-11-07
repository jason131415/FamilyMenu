<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import BrandHeader from '../../components/BrandHeader.vue'
import RecipePreview from '../../components/RecipePreview.vue'
import { recipes } from '../../data/catalog'
import { useTodayMenu } from '../../services/menu'
const { total,allowed,blocked,preferences,isAdded, addRecipe,removeRecipe, refresh, selectedRecipes, expectedCount, mealLabel, seasonName, seasonOf }=useTodayMenu()
const keyword=ref(''),category=ref('全部'),onlySeason=ref(false)
const categories=['全部','荤菜','蔬菜类','鸡蛋豆制品','汤羹类','主食类']
const labels:Record<string,string>={'蔬菜类':'清爽蔬菜','鸡蛋豆制品':'鸡蛋豆腐','汤羹类':'暖心汤羹','主食类':'米面主食'}
const filtered=computed(()=>recipes.filter(r=>allowed(r)&&(!onlySeason.value||seasonOf(r).kind!=='off')&&(category.value==='全部'||(category.value==='荤菜'?['猪牛羊肉类','鸡鸭类','鱼虾海鲜类'].includes(r.category):r.category===category.value))&&(r.name.includes(keyword.value.trim())||r.ingredients.some(i=>i.name.includes(keyword.value.trim())))))
// 搜到但被口味/忌口挡住的菜：说清楚是哪条设置拦的，别让人以为库里没有。
const hiddenMatches=computed(()=>{
 const q=keyword.value.trim()
 if(!q||filtered.value.length)return [] as {name:string,reasons:string[]}[]
 return recipes.filter(r=>!allowed(r)&&(r.name.includes(q)||r.ingredients.some(i=>i.name.includes(q)))).map(r=>({name:r.name,reasons:blocked(r)}))
})
const hiddenReasons=computed(()=>[...new Set(hiddenMatches.value.flatMap(r=>r.reasons))].join('、'))
const tasteLabel=computed(()=>preferences.maxSpice===1?'可以微辣':'清淡不辣')
// 100 道菜一屏看不下，点了哪几道得有个随时的清单，不然只能靠翻找绿色勾。
const pickedOpen=ref(false)
const pickedText=computed(()=>selectedRecipes.value.map(r=>r.name).join(' · '))
onShow(refresh)
function clearFilters(){keyword.value='';category.value='全部';onlySeason.value=false}
// 加菜后回一句“今天几道”，连点十几下时能马上看出已经超量。
function add(id:string){
 if(!addRecipe(id))return
 const n=selectedRecipes.value.length
 uni.showToast({title:n>expectedCount.value?`已加入${mealLabel.value} · 共${n}道，比常规多${n-expectedCount.value}道`:`已加入${mealLabel.value} · 共${n}道`,icon:'none',duration:1600})
}
// 点错了要能当场撤回，不用跑回今日菜单再删。
function takeOut(id:string){
 if(!removeRecipe(id))return
 const n=selectedRecipes.value.length
 uni.showToast({title:n?`已去掉 · 还剩${n}道`:`已去掉 · 这餐空了`,icon:'none',duration:1600})
}
function settings(){uni.switchTab({url:'/pages/family/index'})}
function open(id:string){uni.navigateTo({url:'/pages/recipe-detail/index?id='+encodeURIComponent(id)})}
function today(){uni.switchTab({url:'/pages/today/index',success:()=>uni.pageScrollTo({scrollTop:0,duration:0})})}
</script>
<template><view class="page" :class="{'has-menu':selectedRecipes.length}">
 <BrandHeader /><text class="eyebrow">把熟悉的味道，慢慢收集</text><text class="title">家常菜谱</text><text class="subtitle">偶尔想换个口味，给{{ mealLabel }}加一道菜。</text>
 <button class="serving-settings" @click="settings"><text>按 <text class="serving-count">{{ total }}</text> 人准备食材</text><text>调整人数 ›</text></button>
 <view v-if="selectedRecipes.length" class="picked-bar" :class="{open:pickedOpen}">
  <button class="picked-head" :aria-label="pickedOpen ? '收起已选' : '查看已选的全部菜'" @click="pickedOpen=!pickedOpen"><text class="picked-count">已选 {{ selectedRecipes.length }} 道</text><text v-if="!pickedOpen" class="picked-preview">{{ pickedText }}</text><text class="picked-toggle">{{ pickedOpen ? '收起' : '查看 ›' }}</text></button>
  <view v-if="pickedOpen" class="picked-list"><view v-for="item in selectedRecipes" :key="item.id" class="picked-chip"><text class="picked-name">{{ item.name }}</text><button class="picked-x" :aria-label="'把' + item.name + '从' + mealLabel + '去掉'" @click="takeOut(item.id)">×</button></view></view>
  <text v-if="pickedOpen" class="picked-foot">点 × 就取消这一道。这餐共 {{ selectedRecipes.length }} 道{{ selectedRecipes.length > expectedCount ? '，比常规多 ' + (selectedRecipes.length - expectedCount) + ' 道' : '' }}。</text>
 </view>
 <view class="search-box"><image src="/static/ui/search.png" mode="aspectFit" /><input v-model="keyword" placeholder="搜菜名，也可以搜食材" aria-label="搜索菜名或食材" confirm-type="search" /><button v-if="keyword" class="clear-search" aria-label="清除搜索" @click="keyword=''">×</button></view>
 <view class="filters"><button v-for="item in categories" :key="item" class="filter-chip" :class="{active:category===item}" @click="category=item">{{ labels[item]||item }}</button></view>
 <button class="season-toggle" :class="{active:onlySeason}" @click="onlySeason=!onlySeason">{{ onlySeason ? '✓ ' : '' }}只看{{ seasonName }}季菜</button>
 <text class="season-hint">{{ onlySeason ? '已隐藏反季食材的菜，点一下看全部。' : '标了“反季”的菜，现在做味道和价格都差一些。' }}</text>
 <view class="result-heading"><text>厨房里的拿手好菜</text><text class="result-count">{{ filtered.length }} 道家常菜</text></view>
 <view v-if="!filtered.length && hiddenMatches.length" class="empty-panel"><image class="empty-art" src="/static/ui/empty-search.png" mode="aspectFit" /><view class="empty-title">{{ hiddenMatches.length }} 道菜被口味设置挡住了</view><view class="empty-description">{{ hiddenMatches[0].name }}等菜被挡住了：{{ hiddenReasons }}。现在口味是「{{ tasteLabel }}」，改成可以微辣就能看到。</view><button class="secondary" @click="settings">去「我家」调整口味</button></view>
 <view v-else-if="!filtered.length" class="empty-panel"><image class="empty-art" src="/static/ui/empty-search.png" mode="aspectFit" /><view class="empty-title">还没找到这道菜</view><view class="empty-description">换个菜名或食材试试，也可以看看全部菜谱。</view><button class="secondary" @click="clearFilters">看看全部菜谱</button></view>
 <RecipePreview v-for="recipe in filtered" :key="recipe.id" :recipe="recipe" show-add :selected="isAdded(recipe.id)" @open="open(recipe.id)" @add="add(recipe.id)" @remove="takeOut(recipe.id)" />
 <button v-if="selectedRecipes.length" class="menu-shortcut primary" @click="today">看看这桌菜 →</button>
</view></template>
<style scoped>
.serving-settings { width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f3ece2;border-radius:13px;padding:12px;margin-top:20px;text-align:left;font-size:14px;color:#947556; }.serving-count {font-size:18px;font-weight:650;color:#a6502d;}
.search-box {display:flex;align-items:center;gap:11px;min-height:54px;background:#fff;border:1px solid #e7dfd4;padding:0 15px;border-radius:16px;margin-top:18px;}.search-box image {width:21px;height:21px;flex-shrink:0;}.search-box input {flex:1;width:100%;min-width:0;font-size:16px;height:52px;color:#302d28;}.clear-search {width:30px;padding:0;min-height:48px;font-size:25px;color:#968774;background:transparent;}
.filters {display:flex;flex-wrap:wrap;gap:8px;margin-top:17px;}.filter-chip {margin:0;border-radius:11px;padding:10px 12px;min-height:44px;font-size:14px;color:#7b7369;background:#efebe4;}.filter-chip.active {background:#e86b43;color:#fff;font-weight:600;}
.season-toggle {display:block;width:fit-content;margin:12px 0 0;min-height:44px;padding:9px 14px;border-radius:11px;background:#eef1e5;color:#6b7a4f;font-size:14px;border:1px solid #e0e5d3;text-align:left;}.season-toggle.active {background:#7f9160;color:#fff;font-weight:600;border-color:#7f9160;}.season-hint {display:block;font-size:13px;color:#8d8171;line-height:1.8;margin-top:8px;}.result-heading {display:flex;justify-content:space-between;align-items:center;margin-top:28px;margin-bottom:7px;font-size:17px;font-weight:600;}.result-count {font-size:13px;color:#8d8071;font-weight:400;}
/* 已选清单吸顶：滚到第 80 道菜也能一眼看到自己点了哪些，随手 × 掉。 */
.picked-bar {position:sticky;top:0;z-index:6;margin-top:14px;background:#fdfcf6;border:1px solid #e3e9d2;border-radius:15px;box-shadow:0 4px 14px #6b7a4f12;}
.picked-bar.open {background:#fbfaf2;}
.picked-head {display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:10px 14px;background:transparent;text-align:left;}
.picked-count {flex-shrink:0;font-size:15px;font-weight:650;color:#5f7042;}
.picked-preview {flex:1;min-width:0;font-size:13px;color:#8b9578;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.picked-toggle {flex-shrink:0;font-size:13px;color:#7f9160;}
.picked-list {display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 12px;max-height:190px;overflow-y:auto;}
.picked-chip {display:flex;align-items:center;min-height:38px;background:#eef1e5;border-radius:11px;padding:0 0 0 11px;}
.picked-name {font-size:14px;color:#5b6a45;}
.picked-x {width:38px;min-width:38px;height:38px;min-height:38px;padding:0;margin:0;border-radius:11px;background:transparent;color:#8d9a75;font-size:20px;line-height:1;}
.picked-x:active {background:#e0e8d2;}
.picked-foot {display:block;padding:0 14px 13px;font-size:12px;color:#8d9a75;line-height:1.8;}
.page.has-menu {padding-bottom:100px;}.menu-shortcut {position:fixed;left:22px;right:22px;bottom:calc(76px + env(safe-area-inset-bottom));width:auto;max-width:436px;margin:0 auto;z-index:4;box-shadow:0 7px 22px #a06b3d30;}
/* #ifdef MP-WEIXIN */
.menu-shortcut {bottom:calc(14px + env(safe-area-inset-bottom));}
/* #endif */
</style>
