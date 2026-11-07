import {defaultHousehold,normalizeHousehold,householdTotal} from './household.mjs'
import {normalizePreferences,preferenceSignature,isRecipeAllowed,blockedReasons} from './preferences.mjs'
import {normalizeMenuIds} from './menu.mjs'
import {defaultMeal,recommendMenu,mealRole,menuStructure} from './recommendation.mjs'
const meals=['lunch','dinner']
const blank=()=>({generatedIds:[],manualIds:[],shownIds:[],confirmed:false,round:0,missingRoles:[],household:{...defaultHousehold}})
export function createEmptyMealBook(){return {schemaVersion:3,date:'',activeMeal:'dinner',shoppingScope:'dinner',lunch:blank(),dinner:blank(),checked:{lunch:[],dinner:[],day:[]},preferenceSignature:'',notice:'',saveError:'',dishUndo:null}}
export function createMealPlanner({state=createEmptyMealBook(),catalog,read,write,getDefaults=()=>defaultHousehold,getPreferences=()=>({}),now=()=>new Date()}){
 const ids=catalog.map(r=>r.id)
 const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
 const preferences=()=>normalizePreferences(getPreferences())
 const selected=meal=>normalizeMenuIds([...state[meal].generatedIds,...state[meal].manualIds],ids)
 const mealRecipes=meal=>selected(meal).map(id=>catalog.find(r=>r.id===id))
 function save(){
  const {notice,saveError,dishUndo,...stored}=state
  try{write(`familymenu:plans:v3:${state.date}`,JSON.parse(JSON.stringify(stored)));state.saveError=''}
  catch{state.saveError='暂时未能保存，当前菜单可使用，刷新后可能丢失。'}
 }
 function load(k){try{return read(k)}catch{state.notice='旧设置读取失败，已先帮你安排当前菜单。';return undefined}}
 function normalizePlan(raw,fallback){
  if(!raw||!Array.isArray(raw.generatedIds)||!Array.isArray(raw.manualIds))return null
  let household=raw.household
  if(!household){household={...fallback};if(Number.isInteger(raw.people)&&raw.people>0&&raw.people!==householdTotal(household))household={...defaultHousehold,adults:raw.people}}
  const generatedIds=normalizeMenuIds(raw.generatedIds,ids)
  return {generatedIds,manualIds:normalizeMenuIds(raw.manualIds,ids).filter(id=>!generatedIds.includes(id)),shownIds:normalizeMenuIds([...(Array.isArray(raw.shownIds)?raw.shownIds:[]),...generatedIds],ids),confirmed:raw.confirmed===true,round:Number.isInteger(raw.round)?Math.max(0,Math.min(raw.round,1000000)):0,missingRoles:Array.isArray(raw.missingRoles)?raw.missingRoles.filter(v=>typeof v==='string'):[],household:normalizeHousehold(household)}
 }
 function recent(){
  const result=[]
  for(let back=1;back<=7;back++){
   const d=now();d.setDate(d.getDate()-back)
   const old=load(`familymenu:plans:v3:${dayKey(d)}`)||load(`familymenu:plans:v2:${dayKey(d)}`)
   for(const meal of meals)if(old?.[meal]?.confirmed)result.push(...normalizeMenuIds([...(old[meal].generatedIds||[]),...(old[meal].manualIds||[])],ids))
  }
  return result
 }
 function build(meal,household,round=0,currentIds=[],manualIds=[],shownIds=[]){
  const p=preferences(),other=meal==='lunch'?'dinner':'lunch'
  const safeManual=normalizeMenuIds(manualIds,ids).filter(id=>isRecipeAllowed(catalog.find(r=>r.id===id),p))
  const result=recommendMenu(catalog,{...p,seed:state.date,month:Number(state.date.slice(5,7))||undefined,meal,round,people:householdTotal(household),seniors:household.seniors,children:household.children,currentIds,manualIds:safeManual,shownIds,otherMealIds:selected(other),recentIds:recent()})
  const {complete,...plan}=result
  return {...plan,household:normalizeHousehold(household),round,confirmed:false}
 }
 function clearChecks(meal){state.dishUndo=null;state.checked[meal]=[];state.checked.day=[]}
 function snapshotDishEdit(meal,anchorId,message){
  const plan=state[meal]
  return {
   meal,anchorId,message,previousNotice:state.notice,
   plan:{...plan,generatedIds:[...plan.generatedIds],manualIds:[...plan.manualIds],shownIds:[...plan.shownIds],missingRoles:[...plan.missingRoles]},
   mealChecks:[...state.checked[meal]],
   dayChecks:[...state.checked.day]
  }
 }
 function undoDishEdit(){
  restore()
  const edit=state.dishUndo
  if(!edit||edit.meal!==state.activeMeal)return false
  state[edit.meal]={...edit.plan,household:state[edit.meal].household}
  state.checked[edit.meal]=edit.mealChecks
  state.checked.day=edit.dayChecks
  state.dishUndo=null
  state.notice=edit.previousNotice
  syncRoles()
  save()
  return true
 }
// 缺口按“结构要几道 vs 实际有几道”反推：删了又加回来、或者换了口味重搭，都不会挂着旧结论。
// 返回还差几道菜（不是几个类别），提示里直接说数。
const ROLE_KEYS=['main','vegetable','soup']
function planRoles(plan){
 const structure=menuStructure(householdTotal(plan.household)),have={main:0,vegetable:0,soup:0}
 for(const id of normalizeMenuIds([...plan.generatedIds,...plan.manualIds],ids)){const role=mealRole(catalog.find(r=>r.id===id));if(role in have)have[role]+=1}
 const missing=ROLE_KEYS.filter(role=>have[role]<(structure[role]||0))
 const short=ROLE_KEYS.reduce((sum,role)=>sum+Math.max(0,(structure[role]||0)-have[role]),0)
 return {missing,short}
}
function structureGap(meal){
 const plan=state[meal],{missing,short}=planRoles(plan)
 plan.missingRoles=[...new Set([...missing,...(plan.missingRoles||[]).filter(role=>!ROLE_KEYS.includes(role))])]
 return short
}
 function applyPreferencesInternal(){
  state.dishUndo=null
  const p=preferences()
  let changed=false,unsafe=false
  for(const meal of meals){
   const plan=state[meal],invalid=mealRecipes(meal).some(r=>!isRecipeAllowed(r,p))
   if(!plan.confirmed||invalid){
    state[meal]=build(meal,plan.household,plan.round+1,selected(meal),plan.manualIds)
    clearChecks(meal);changed=true;unsafe=unsafe||invalid
   }
  }
  state.preferenceSignature=preferenceSignature(p)
  state.notice=unsafe?'已避开新设置的忌口，并更新相关菜单，请重新确认。':changed?'口味已记住，新的搭配会照顾家里的喜欢。':'口味已记住，已定好的菜单保留。'
 }
 // 读盘后的缺口一律重算：旧版本可能把“少一道”写死进存档，菜单其实已经补齐。
 const syncRoles=()=>{for(const meal of meals)state[meal].missingRoles=planRoles(state[meal]).missing}
 function restore(){
  const today=dayKey(now()),signature=preferenceSignature(preferences())
  if(state.date===today){if(state.preferenceSignature!==signature){applyPreferencesInternal();save()}syncRoles();return}
  const saved=load(`familymenu:plans:v3:${today}`)||load(`familymenu:plans:v2:${today}`)
  const active=meals.includes(saved?.activeMeal)?saved.activeMeal:defaultMeal(now().getHours())
  Object.assign(state,{schemaVersion:3,date:today,activeMeal:active,shoppingScope:active,lunch:blank(),dinner:blank(),checked:{lunch:[],dinner:[],day:[]},notice:'',dishUndo:null,preferenceSignature:signature})
  for(const meal of meals){const fallback=normalizeHousehold(getDefaults(meal));state[meal]=normalizePlan(saved?.[meal],fallback)||build(meal,fallback)}
  for(const s of [...meals,'day'])if(Array.isArray(saved?.checked?.[s]))state.checked[s]=saved.checked[s].filter(k=>typeof k==='string')
  if([...meals,'day'].includes(saved?.shoppingScope))state.shoppingScope=saved.shoppingScope
  const unsafe=meals.filter(meal=>mealRecipes(meal).some(r=>!isRecipeAllowed(r,preferences())))
  for(const meal of unsafe){const plan=state[meal];state[meal]=build(meal,plan.household,plan.round+1,selected(meal),plan.manualIds);clearChecks(meal)}
  if(saved?.preferenceSignature&&saved.preferenceSignature!==signature)applyPreferencesInternal()
  if(unsafe.length)state.notice='已按家里口味和忌口更新不合适的菜。'
  syncRoles()
  save()
 }
 function selectMeal(meal){restore();if(!meals.includes(meal))return;state.activeMeal=meal;state.shoppingScope=meal;state.notice='';save()}
 function selectShoppingScope(value){restore();if([...meals,'day'].includes(value)){state.shoppingScope=value;save()}}
 // 人数对应的常规道数（不含主食）：手动加菜多出来的部分要能一眼看到，也要能一键退回。
 function expectedCount(meal=state.activeMeal){const s=menuStructure(householdTotal(state[meal].household));return s.main+s.vegetable+s.soup}
 function updateHousehold(meal,patch){
  restore();const old=state[meal],next=normalizeHousehold({...old.household,...patch})
  const foodChanged=['adults','children','seniors'].some(k=>old.household[k]!==next[k])
  const amountChanged=foodChanged||old.household.appetite!==next.appetite
  if(foodChanged)state[meal]=build(meal,next,old.round+1,selected(meal),old.manualIds)
  else {old.household=next;if(amountChanged)old.confirmed=false}
  if(amountChanged){
   clearChecks(meal)
   const extra=selected(meal).length-expectedCount(meal),kept=state[meal].manualIds.length
   const base=`已更新${meal==='lunch'?'午餐':'晚餐'}人数和用量，另一餐保持不变。`
   state.notice=extra>0&&kept?`${base}手动加的${kept}道不会自动删，现在比常规多${extra}道，可用“按${householdTotal(next)}人重搭”恢复。`:base
  }
  save();return next
 }
 // 手动加的菜不随人数增减，加到十几道后菜单会一直很大：给一个明确的退出路径，不一刀切删。
 function resetPlan(){
  restore();const meal=state.activeMeal,p=state[meal],dropped=p.manualIds.length
  state[meal]=build(meal,p.household,p.round+1,[],[])
  clearChecks(meal)
  state.notice=dropped?`已按${householdTotal(p.household)}人重搭，手动加的${dropped}道已清掉。`:`已按${householdTotal(p.household)}人重搭。`
  save();return dropped
 }
 function regenerate(){restore();const meal=state.activeMeal,p=state[meal];state[meal]=build(meal,p.household,p.round+1,selected(meal),p.manualIds,normalizeMenuIds([...p.shownIds,...p.generatedIds],ids));clearChecks(meal);state.notice=p.manualIds.length?'手动加的菜已保留，其余重新搭配。':'';save()}
 function addRecipe(id){
  restore();const recipe=catalog.find(r=>r.id===id)
  if(!recipe||selected(state.activeMeal).includes(id))return false
  if(!isRecipeAllowed(recipe,preferences())){state.notice=`这道菜含有家里避开的${blockedReasons(recipe,preferences()).join('、')}，没有加入。`;return false}
  const plan=state[state.activeMeal];plan.manualIds.push(id);plan.confirmed=false;state.notice='';clearChecks(state.activeMeal);structureGap(state.activeMeal);save();return true
 }
 function removeRecipe(id){
  restore();const meal=state.activeMeal,p=state[meal],removed=catalog.find(r=>r.id===id)
  const current=selected(meal),position=current.indexOf(id)
  if(!removed||position<0)return true
  const anchor=current[position+1]??current[position-1]??null
  const edit=snapshotDishEdit(meal,anchor,`已去掉${removed.name}`)
  p.generatedIds=p.generatedIds.filter(v=>v!==id);p.manualIds=p.manualIds.filter(v=>v!==id);p.confirmed=false;state.notice='';clearChecks(meal)
  // “这道不做”就是不做：不偷偷换一道顶上来，否则用户以为没删掉。
  // 差几道如实写在提示里，补不补由用户点“加一道菜”或“换一套”决定。
  const short=structureGap(meal)
  state.notice=short?`已把${removed.name}从这餐去掉，比${householdTotal(p.household)}人一桌少${short}道，要补的话点“加一道菜”。`:`已把${removed.name}从这餐去掉。`
  if(short)edit.message+=`，这餐少${short}道`
  state.dishUndo=edit
  p.round++;save();return true
 }
 function changeDish(id){
  restore();const meal=state.activeMeal,p=state[meal],old=catalog.find(r=>r.id===id);if(!old)return false
  const current=selected(meal)
  if(!current.includes(id))return false
  const result=build(meal,p.household,p.round+1,current,current.filter(v=>v!==id),p.shownIds)
  const replacement=result.generatedIds.find(v=>mealRole(catalog.find(r=>r.id===v))===mealRole(old)&&!current.includes(v))
  if(!replacement){state.notice='暂时没有合适的替换，可以看看其他做法。';return false}
  const edit=snapshotDishEdit(meal,replacement,`已换成${catalog.find(r=>r.id===replacement).name}`)
  p.generatedIds=p.generatedIds.map(v=>v===id?replacement:v);p.manualIds=p.manualIds.map(v=>v===id?replacement:v);p.shownIds=normalizeMenuIds([...p.shownIds,replacement],ids);p.round++;p.confirmed=false;state.notice='';clearChecks(meal)
  state.dishUndo=edit
  save();return true
 }
 function confirm(){restore();if(selected(state.activeMeal).length){if(state.dishUndo?.meal===state.activeMeal)state.dishUndo=null;state[state.activeMeal].confirmed=true;state.shoppingScope=state.activeMeal;state.notice='';save()}}
 function toggleChecked(k){restore();if(state.shoppingScope==='day'||state.shoppingScope===state.dishUndo?.meal)state.dishUndo=null;const current=state.checked[state.shoppingScope];state.checked[state.shoppingScope]=current.includes(k)?current.filter(v=>v!==k):[...current,k];save()}
 return {state,restore,mealRecipes,selectMeal,selectShoppingScope,updateHousehold,expectedCount,resetPlan,regenerate,addRecipe,removeRecipe,changeDish,undoDishEdit,confirm,toggleChecked,applyPreferences(){restore()}}
}
