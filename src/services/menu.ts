import { computed, reactive, ref, effectScope, watch } from 'vue'
import { recipes } from '../data/catalog'
import { normalizeMenuIds, shoppingForMeals, portionParts } from '../domain/menu.mjs'
import {householdTotal,ingredientAmount,scaledStep} from '../domain/household.mjs'
import type {Recipe} from '../domain/recipe'
import { defaultMeal, mealRole, recommendMenu } from '../domain/recommendation.mjs'
import type { Meal } from '../domain/recommendation.mjs'
import { useHousehold } from './household'

type ShoppingScope=Meal|'day'
interface Plan {generatedIds:string[];manualIds:string[];shownIds:string[];confirmed:boolean;round:number;missingRoles:string[];people:number}
interface DayBook {schemaVersion:2;date:string;activeMeal:Meal;shoppingScope:ShoppingScope;lunch:Plan;dinner:Plan;checked:Record<ShoppingScope,string[]>}
const blankPlan=():Plan=>({generatedIds:[],manualIds:[],shownIds:[],confirmed:false,round:0,missingRoles:[],people:0})
const state=reactive<DayBook>({schemaVersion:2,date:'',activeMeal:'dinner',shoppingScope:'dinner',lunch:blankPlan(),dinner:blankPlan(),checked:{lunch:[],dinner:[],day:[]}})
const saveError=ref(''),notice=ref('')
const validIds=recipes.map(r=>r.id)
const scope=effectScope(true)
let watchingHousehold=false
if(import.meta.hot) import.meta.hot.dispose(()=>scope.stop())
function key(d:Date){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function selectedIds(plan:Plan){return normalizeMenuIds([...plan.generatedIds,...plan.manualIds],validIds)}
function sanitizePlan(value:unknown):Plan|null {
 if(!value||typeof value!=='object'||!Array.isArray((value as Plan).generatedIds)||!Array.isArray((value as Plan).manualIds)) return null
 const v=value as Plan,generatedIds=normalizeMenuIds(v.generatedIds,validIds)
 return {generatedIds,manualIds:normalizeMenuIds(v.manualIds,validIds).filter(id=>!generatedIds.includes(id)),shownIds:normalizeMenuIds([...(Array.isArray(v.shownIds)?v.shownIds:[]),...generatedIds],validIds),confirmed:v.confirmed===true,round:Number.isInteger(v.round)&&v.round>=0?Math.min(v.round,1000000):0,missingRoles:Array.isArray(v.missingRoles)?v.missingRoles.filter(s=>typeof s==='string'):[],people:Number.isInteger(v.people)?v.people:0}
}
function save(){
 try{uni.setStorageSync(`familymenu:plans:v2:${state.date}`,JSON.parse(JSON.stringify(state)));saveError.value=''}
 catch{saveError.value='暂时未能保存；当前菜单仍可查看，刷新后可能丢失。'}
}
function recentIds(){
 const ids:string[]=[]
 for(let back=1;back<=7;back++){
  const d=new Date();d.setDate(d.getDate()-back)
  try{const old=uni.getStorageSync(`familymenu:plans:v2:${key(d)}`);for(const meal of ['lunch','dinner'] as Meal[]){const plan=sanitizePlan(old?.[meal]);if(plan?.confirmed) ids.push(...selectedIds(plan))}}catch{ /* 历史缺失不阻塞当前推荐。 */ }
 }
 return ids
}
function build(meal:Meal,round:number,currentIds:string[]=[],manualIds:string[]=[],shownIds:string[]=[]):Plan {
 const other=meal==='lunch'?'dinner':'lunch'
 const {profile}=useHousehold(),people=householdTotal(profile)
 const result=recommendMenu(recipes,{seed:state.date,meal,round,people,seniors:profile.seniors,children:profile.children,currentIds,manualIds,shownIds,otherMealIds:selectedIds(state[other]),recentIds:recentIds()})
 return {...result,confirmed:false,round,people}
}
function restore(){
 const now=new Date(),date=key(now)
 if(state.date===date) return
 notice.value=''
 let saved:Partial<DayBook>|undefined
 try{saved=uni.getStorageSync(`familymenu:plans:v2:${date}`)||undefined}catch{saveError.value='读取旧菜单失败，已重新帮你搭配。'}
 const active:Meal=saved?.activeMeal==='lunch'||saved?.activeMeal==='dinner'?saved.activeMeal:defaultMeal(now.getHours())
 Object.assign(state,{date,activeMeal:active,shoppingScope:active,lunch:blankPlan(),dinner:blankPlan(),checked:{lunch:[],dinner:[],day:[]}})
 state.lunch=sanitizePlan(saved?.lunch)||build('lunch',0)
 state.dinner=sanitizePlan(saved?.dinner)||build('dinner',0)
 const people=householdTotal(useHousehold().profile)
 for(const meal of ['lunch','dinner'] as Meal[])if(state[meal].people!==people)state[meal]=build(meal,state[meal].round,selectedIds(state[meal]),state[meal].manualIds)
 if(['lunch','dinner','day'].includes(saved?.shoppingScope||''))state.shoppingScope=saved!.shoppingScope!
 for(const s of ['lunch','dinner','day'] as ShoppingScope[])if(Array.isArray(saved?.checked?.[s]))state.checked[s]=saved!.checked![s].filter(v=>typeof v==='string')
 save()
}
function clearChecks(meal:Meal){state.checked[meal]=[];state.checked.day=[]}

export function useTodayMenu(){
 const {profile}=useHousehold()
 restore()
 if(!watchingHousehold){scope.run(()=>watch(()=>[profile.adults,profile.children,profile.seniors,profile.appetite],(next,previous)=>{
  restore()
  if(next.slice(0,3).some((v,i)=>v!==previous[i])){
   for(const meal of ['lunch','dinner'] as Meal[])state[meal]=build(meal,state[meal].round+1,selectedIds(state[meal]),[...state[meal].manualIds])
   notice.value=`已按${householdTotal(profile)}人重新搭配两餐。`
  }
  state.checked={lunch:[],dinner:[],day:[]};save()
 }));watchingHousehold=true}
 const activeMeal=computed(()=>state.activeMeal)
 const mealLabel=computed(()=>state.activeMeal==='lunch'?'午餐':'晚餐')
 const plan=computed(()=>state[state.activeMeal])
 const selectedRecipes=computed(()=>selectedIds(plan.value).map(id=>recipes.find(r=>r.id===id)!))
 const confirmed=computed(()=>plan.value.confirmed)
 const complete=computed(()=>plan.value.missingRoles.length===0&&selectedRecipes.value.length>0)
 const shoppingScope=computed(()=>state.shoppingScope)
 const shoppingRecipes=computed(()=>{
  const ids=state.shoppingScope==='day'?[...selectedIds(state.lunch),...selectedIds(state.dinner)]:selectedIds(state[state.shoppingScope])
  return ids.map(id=>recipes.find(r=>r.id===id)!)
 })
 const ingredients=computed(()=>shoppingForMeals((state.shoppingScope==='day'?['lunch','dinner']:[state.shoppingScope]).map(meal=>selectedIds(state[meal as Meal]).map(id=>recipes.find(r=>r.id===id)!)),profile))
 const partsFor=(recipe:Recipe)=>isAdded(recipe.id)?portionParts(recipe,selectedRecipes.value):1
 const quantityFor=(recipe:Recipe,amount:number,unit:string)=>ingredientAmount(amount,unit,recipe.servings,profile,partsFor(recipe))
 const stepFor=(recipe:Recipe,text:string)=>scaledStep(text,recipe.servings,profile,partsFor(recipe))
 const checkedKeys=computed(()=>state.checked[state.shoppingScope])
 const isAdded=(id:string)=>selectedIds(plan.value).includes(id)
 function selectMeal(meal:Meal){restore();state.activeMeal=meal;state.shoppingScope=meal;notice.value='';save()}
 function selectShoppingScope(s:ShoppingScope){restore();state.shoppingScope=s;save()}
 function regenerate(){restore();const meal=state.activeMeal,previous=selectedIds(plan.value);state[meal]=build(meal,plan.value.round+1,previous,[...plan.value.manualIds],normalizeMenuIds([...plan.value.shownIds,...plan.value.generatedIds],validIds));clearChecks(meal);notice.value=plan.value.manualIds.length?'手动加的菜已保留，其余重新搭配。':'';save()}
 function addRecipe(id:string){restore();if(!validIds.includes(id)||isAdded(id))return;plan.value.manualIds.push(id);plan.value.confirmed=false;notice.value='';clearChecks(state.activeMeal);save()}
 function removeRecipe(id:string){restore();plan.value.generatedIds=plan.value.generatedIds.filter(v=>v!==id);plan.value.manualIds=plan.value.manualIds.filter(v=>v!==id);plan.value.confirmed=false;notice.value='';clearChecks(state.activeMeal);save()}
 function changeDish(id:string){
  restore();const old=recipes.find(r=>r.id===id);if(!old)return
  const current=selectedIds(plan.value)
  const alternatives=build(state.activeMeal,plan.value.round+1,current,current.filter(v=>v!==id)).generatedIds
  const replacement=alternatives.find(v=>mealRole(recipes.find(r=>r.id===v)!)===mealRole(old)&&!isAdded(v))
  if(!replacement){notice.value='暂时没有合适的替换，可以从菜谱里挑一道。';return}
  plan.value.generatedIds=plan.value.generatedIds.map(v=>v===id?replacement:v);plan.value.manualIds=plan.value.manualIds.map(v=>v===id?replacement:v);plan.value.round++;plan.value.confirmed=false;clearChecks(state.activeMeal);notice.value=''
  plan.value.shownIds=normalizeMenuIds([...plan.value.shownIds,replacement],validIds);save()
 }
 function confirm(){restore();if(selectedRecipes.value.length){plan.value.confirmed=true;state.shoppingScope=state.activeMeal;notice.value='';save()}}
 function toggleChecked(k:string){restore();const current=state.checked[state.shoppingScope];state.checked[state.shoppingScope]=current.includes(k)?current.filter(v=>v!==k):[...current,k];save()}
 return {activeMeal,mealLabel,selectedRecipes,confirmed,complete,shoppingScope,shoppingRecipes,ingredients,checkedKeys,partsFor,quantityFor,stepFor,isAdded,selectMeal,selectShoppingScope,regenerate,addRecipe,removeRecipe,changeDish,confirm,toggleChecked,saveError,notice,refresh:restore}
}
