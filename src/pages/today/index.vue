<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import BrandHeader from '../../components/BrandHeader.vue'
import RecipePreview from '../../components/RecipePreview.vue'
import { useTodayMenu } from '../../services/menu'
import { mealRole } from '../../domain/recommendation.mjs'
import type { Recipe } from '../../domain/recipe'
const {total,activeMeal,mealLabel,selectedRecipes,confirmed,complete,manualCount,expectedCount,selectMeal,regenerate,resetPlan,removeRecipe,changeDish,dishUndo,undoDishEdit,confirm,selectShoppingScope,refresh,notice,saveError}=useTodayMenu()
const todayLabel=ref('')
const roleLabels:Record<string,string>={main:'荤菜',vegetable:'素菜',soup:'汤',staple:'主食'}
const extra=computed(()=>selectedRecipes.value.length-expectedCount.value)
const arrangement=computed(()=>{
 const roles=selectedRecipes.value.map(mealRole)
 const words=['零','一','两','三','四','五','六','七','八','九']
 const dishes=roles.filter(r=>r!=='soup'&&r!=='staple').length,soups=roles.filter(r=>r==='soup').length,staples=roles.filter(r=>r==='staple').length
 // 超过九道就不再凑中文数字，免得出现“22菜一汤”这种读不顺的写法。
 const readable=dishes<=9&&soups<=9
 const text=readable?(soups?`${words[dishes]}菜${words[soups]}汤`:`${words[dishes]}道菜`):`${dishes+soups} 道菜`
 return text+(staples?' · 加主食':'')+(extra.value>0?` · 比常规多${extra.value}道`:'')
})
function show(){refresh();const d=new Date();todayLabel.value=`今天 · ${d.getMonth()+1}月${d.getDate()}日 ${['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}`}
onShow(show)
function settings(){uni.switchTab({url:'/pages/family/index'})}
function browse(){uni.switchTab({url:'/pages/recipes/index'})}
function open(id:string){uni.navigateTo({url:'/pages/recipe-detail/index?section=steps&id='+encodeURIComponent(id)})}
function choose(){
 confirm()
 selectShoppingScope(activeMeal.value)
 uni.switchTab({url:'/pages/shopping/index',success:()=>uni.pageScrollTo({scrollTop:0,duration:0})})
}
function jumpToActions(){uni.pageScrollTo({selector:'#menu-actions',duration:200})}
function switchMeal(meal:'lunch'|'dinner'){selectMeal(meal)}
function changeAll(){regenerate()}
function resetToPeople(){resetPlan()}
function replace(recipe:Recipe){
 if(!changeDish(recipe.id)&&notice.value)uni.showToast({title:notice.value,icon:'none'})
}
function role(recipe:Recipe){return roleLabels[mealRole(recipe)]}
</script>
<template><view class="page recommendation-page">
 <BrandHeader compact />
 <view class="day-line"><text>{{ todayLabel }}</text><button class="people-link" @click="settings">{{ total }} 人吃饭 <text>›</text></button></view>
 <view class="meal-tabs"><button :class="{active:activeMeal==='lunch'}" @click="switchMeal('lunch')">午餐</button><button :class="{active:activeMeal==='dinner'}" @click="switchMeal('dinner')">晚餐</button></view>
 <view class="meal-intro">
  <text class="title meal-heading">{{ mealLabel }}这样吃</text>
  <button v-if="selectedRecipes.length" class="jump-actions" @click="jumpToActions">{{ confirmed ? '去看清单 ↓' : '去定菜单 ↓' }}</button>
 </view>
 <view v-if="extra>0" class="excess-bar"><text>这餐现在 {{ selectedRecipes.length }} 道，比 {{ total }} 人一桌的 {{ expectedCount }} 道多 {{ extra }} 道<text v-if="manualCount">（手动加了 {{ manualCount }} 道）</text>。人数变了不会自动删你加的菜。</text><button class="excess-reset" @click="resetToPeople">按 {{ total }} 人重搭</button></view>
 <view class="menu-sheet"><view class="sheet-heading"><text>{{ arrangement }}<text v-if="confirmed" class="confirmed-mark"> · 已定好</text></text><button class="sheet-adjust" @click="browse">加一道菜 ›</button></view>
 <template v-if="selectedRecipes.length">
  <view v-for="recipe in selectedRecipes" :key="recipe.id" class="menu-dish">
   <RecipePreview :recipe="recipe" compact :meal-role="role(recipe)" @open="open(recipe.id)" />
   <view v-if="dishUndo && dishUndo.anchorId===recipe.id" class="dish-feedback">
    <text role="status">{{ dishUndo.message }}</text><button @click="undoDishEdit">撤销</button>
   </view>
   <view class="dish-adjust"><button :aria-label="'替换'+recipe.name" @click="replace(recipe)">换一道</button><button class="dish-skip" :aria-label="'移除'+recipe.name" @click="removeRecipe(recipe.id)">这道不做</button></view>
  </view>
 </template>
 <view v-else-if="dishUndo" class="dish-feedback empty-feedback">
  <text role="status">{{ dishUndo.message }}</text><button @click="undoDishEdit">撤销</button>
 </view>
 <view v-else class="no-plan">这餐还没有菜。可以点「换一套」重新搭配，或点「加一道菜」。</view>
 </view>
 <view id="menu-actions" class="main-actions"><button class="change-button" @click="changeAll">换一套</button><button class="primary accept-button" :disabled="!selectedRecipes.length" @click="choose">{{confirmed?'看买菜清单':'就做这些'}}</button></view>
 <view v-if="notice&&!dishUndo" class="small-message">{{ notice }}</view><view v-else-if="!complete&&selectedRecipes.length&&!dishUndo" class="small-message">这餐的搭配还缺菜，可以先做这些，也可以点「换一套」。</view><view v-if="saveError" class="small-message">{{ saveError }}</view>
</view></template>
<style scoped>
.recommendation-page { padding-bottom:14px; }
.day-line { display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:15px; color:#695d50; margin-bottom:6px; }
.people-link { display:flex; align-items:center; gap:8px; font-size:17px; min-height:44px; padding:6px 12px; background:#f1e9dd; border-radius:13px; color:#704627; }
.people-link text { font-size:22px; }
.meal-tabs { display:flex; padding:4px; background:#eee7dd; gap:5px; border-radius:17px; margin-bottom:8px; }
.meal-tabs button { flex:1; min-height:44px; display:flex; align-items:center; justify-content:center; background:transparent; border-radius:13px; font-size:19px; font-weight:600; color:#695a48; }
.meal-tabs button.active { background:#fffdf8; color:#a43f22; box-shadow:0 3px 10px #7e582410; }
.meal-intro { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; column-gap:12px; margin-bottom:6px; }
.meal-heading { font-size:26px; margin:0; letter-spacing:-.5px; }
.jump-actions { display:flex; align-items:center; color:#9d3c20; font-weight:650; font-size:17px; min-height:44px; padding:4px 0 4px 8px; }
.menu-sheet { background:#fff; border:1px solid #ede4d7; border-radius:23px; padding:0 16px; box-shadow:0 9px 28px #5f3e1d05; }
.sheet-heading { display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:1px solid #eee6da; font-size:17px; font-weight:650; }
.sheet-adjust { display:flex; align-items:center; min-height:44px; padding:6px 0 6px 8px; color:#7a4c2b; font-size:15px; }
.confirmed-mark { font-size:14px; color:#526436; }
.menu-dish {
 --menu-dish-icon:60px;
 --menu-dish-gap:12px;
 --menu-dish-inset:calc(var(--menu-dish-icon) + var(--menu-dish-gap));
}
.menu-dish + .menu-dish { border-top:1px solid #eee7dd; }
.dish-adjust { display:flex; flex-wrap:wrap; gap:8px; margin-left:var(--menu-dish-inset); padding-bottom:10px; }
.dish-adjust button { min-height:44px; display:flex; align-items:center; justify-content:center; padding:8px 10px; background:#f6efe4; color:#754927; border-radius:12px; font-size:16px; white-space:nowrap; }
.dish-adjust .dish-skip { background:#fff; border:1px solid #ded2c1; color:#63564a; }
.dish-feedback { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; padding:0 6px 0 10px; border-radius:12px; background:#fff1e1; color:#684322; font-size:16px; }
.menu-dish .dish-feedback { margin-left:var(--menu-dish-inset); }
.dish-feedback text { flex:1; padding:6px 0; }
.dish-feedback button { display:flex; align-items:center; justify-content:center; min-height:44px; min-width:56px; color:#9d3c20; font-weight:700; }
.empty-feedback { margin:12px 0; }
.main-actions { display:flex; gap:12px; margin-top:12px; }
.change-button,.accept-button { min-height:54px; border-radius:16px; font-size:19px; font-weight:650; padding:10px 8px; }
.change-button { flex:1; background:#fff; border:1px solid #d9ccb9; color:#754927; }
.accept-button { flex:1.2; background:#b74624; }
.accept-button[disabled] { background:#eee9e2; color:#695d50; }
.no-plan,.small-message { font-size:16px; line-height:1.7; color:#695d50; }
.no-plan { padding:22px 0; }
.small-message { margin-top:12px; }
.excess-bar { margin:0 0 13px; padding:14px 15px; background:#fbf1e6; border:1px solid #efdcc6; border-radius:16px; font-size:15px; line-height:1.8; color:#754927; }
.excess-reset { display:block; width:fit-content; margin:10px 0 0; min-height:44px; padding:9px 15px; border-radius:12px; background:#b74624; color:#fff; font-size:15px; font-weight:600; }
</style>
