import {computed,reactive} from 'vue'
import {recipes} from '../data/catalog'
import {shoppingForContexts} from '../domain/menu.mjs'
import {householdTotal,ingredientAmount,scaledStep} from '../domain/household.mjs'
import type {Household} from '../domain/household.mjs'
import {createEmptyMealBook,createMealPlanner} from '../domain/meal-book.mjs'
import {isRecipeAllowed,blockedReasons} from '../domain/preferences.mjs'
import type {Preferences} from '../domain/preferences.mjs'
import type {Meal} from '../domain/recommendation.mjs'
import {mealRole} from '../domain/recommendation.mjs'
import {monthSeason,seasonLabels,recipeSeason,seasonNote} from '../domain/season.mjs'
import type {Recipe} from '../domain/recipe'
import {useHousehold} from './household'
const state=reactive(createEmptyMealBook())
let planner:ReturnType<typeof createMealPlanner>|undefined
export function useTodayMenu(){
 const settings=useHousehold()
 if(!planner)planner=createMealPlanner({state,catalog:recipes,read:key=>uni.getStorageSync(key),write:(key,value)=>uni.setStorageSync(key,value),getDefaults:meal=>settings.defaults[meal],getPreferences:()=>settings.preferences})
 const controller=planner
 controller.restore()
 const activeMeal=computed(()=>state.activeMeal),mealLabel=computed(()=>state.activeMeal==='lunch'?'午餐':'晚餐')
 const profile=computed(()=>state[state.activeMeal].household)
 const total=computed(()=>householdTotal(profile.value))
 const summary=computed(()=>[profile.value.adults?`${profile.value.adults}位大人`:'',profile.value.children?`${profile.value.children}位儿童`:'',profile.value.seniors?`${profile.value.seniors}位老人`:''].filter(Boolean).join(' · '))
 const selectedRecipes=computed(()=>controller.mealRecipes(state.activeMeal))
 const isAdded=(id:string)=>selectedRecipes.value.some(r=>r.id===id)
 const confirmed=computed(()=>state[state.activeMeal].confirmed)
 const dishUndo=computed(()=>state.dishUndo?.meal===state.activeMeal?state.dishUndo:null)
 const complete=computed(()=>!state[state.activeMeal].missingRoles.length&&selectedRecipes.value.length>0)
 // 手动加的菜不会随人数变，菜单超出常规道数时界面要能说清楚并给一键恢复。
 const manualCount=computed(()=>state[state.activeMeal].manualIds.length)
 const expectedCount=computed(()=>controller.expectedCount())
 const shoppingScope=computed(()=>state.shoppingScope)
 const shoppingConfirmed=computed(()=>state.shoppingScope!=='day'&&state[state.shoppingScope].confirmed)
 const contexts=computed(()=>(state.shoppingScope==='day'?['lunch','dinner']:[state.shoppingScope]).map(meal=>({recipes:controller.mealRecipes(meal as Meal),household:state[meal as Meal].household})))
 const shoppingRecipes=computed(()=>contexts.value.flatMap(c=>c.recipes))
 const shoppingPeopleLabel=computed(()=>state.shoppingScope==='day'?`午餐${householdTotal(state.lunch.household)}人 · 晚餐${householdTotal(state.dinner.household)}人`:`按${householdTotal(state[state.shoppingScope].household)}人准备`)
 const ingredients=computed(()=>shoppingForContexts(contexts.value))
 const checkedKeys=computed(()=>state.checked[state.shoppingScope])
 const quantityFor=(recipe:Recipe,amount:number,unit:string)=>ingredientAmount(amount,unit,recipe.servings,profile.value,mealRole(recipe))
 const stepFor=(recipe:Recipe,text:string)=>scaledStep(text,recipe.servings,profile.value,mealRole(recipe))
 const allowed=(recipe:Recipe)=>isRecipeAllowed(recipe,settings.preferences)
 const blocked=(recipe:Recipe)=>blockedReasons(recipe,settings.preferences)
 const month=new Date().getMonth()+1
 const seasonName=seasonLabels[monthSeason(month)]
 const seasonOf=(recipe:Recipe)=>recipeSeason(recipe,month)
 const seasonText=(recipe:Recipe)=>seasonNote(recipe,month)
 function updateMealHousehold(patch:Partial<Household>){const updated=controller.updateHousehold(state.activeMeal,patch);settings.updateMealDefault(state.activeMeal,updated)}
 function changePeople(key:'adults'|'children'|'seniors'|'males'|'females',delta:number){
  const next=profile.value[key]+delta
  if(next<0)return
  if(['adults','children','seniors'].includes(key)&&(total.value+delta<1||total.value+delta>12))return
  if(['males','females'].includes(key)&&(next+(key==='males'?profile.value.females:profile.value.males)>total.value))return
  updateMealHousehold({[key]:next})
 }
 function updatePreferences(patch:Partial<Preferences>){settings.updatePreferences(patch);controller.applyPreferences()}
 return {activeMeal,mealLabel,profile,total,summary,selectedRecipes,confirmed,complete,manualCount,expectedCount,shoppingScope,shoppingConfirmed,shoppingRecipes,shoppingPeopleLabel,ingredients,checkedKeys,quantityFor,stepFor,isAdded,allowed,blocked,seasonName,seasonOf,seasonText,preferences:settings.preferences,updatePreferences,updateMealHousehold,changePeople,selectMeal:controller.selectMeal,selectShoppingScope:controller.selectShoppingScope,regenerate:controller.regenerate,resetPlan:controller.resetPlan,addRecipe:controller.addRecipe,removeRecipe:controller.removeRecipe,changeDish:controller.changeDish,dishUndo,undoDishEdit:controller.undoDishEdit,confirm:controller.confirm,toggleChecked:controller.toggleChecked,saveError:computed(()=>state.saveError||settings.saveError.value),notice:computed(()=>state.notice),refresh:controller.restore}
}
