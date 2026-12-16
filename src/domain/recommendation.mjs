const meatKeys=new Set(['pork','pork_belly','pork_ribs','pork_mince','beef','beef_braise','chicken_wing','chicken_leg','chicken_breast','duck','bass','fish_fillet','shrimp','whole_shrimp'])
const meatCategories=new Set(['猪牛羊肉类','鸡鸭类','鱼虾海鲜类'])
const boneHeavy=new Set(['fm-011','fm-014','fm-019','fm-020','fm-022','fm-024'])
export const boneHeavyIds=boneHeavy
const easyToEat=new Set(['fm-008','fm-009','fm-013','fm-016','fm-017','fm-018','fm-021','fm-025','fm-032','fm-038','fm-040','fm-042','fm-047'])
const pantry=new Set(['oil','salt','sugar','water','ginger','garlic','scallion','light_soy','dark_soy','rice_vinegar','starch'])
export function mealRole(recipe) {
 if(recipe.category==='汤羹类') return 'soup'
 if(recipe.category==='主食类') return 'staple'
 return meatCategories.has(recipe.category)||recipe.ingredients.some(i=>meatKeys.has(i.key)) ? 'main' : 'vegetable'
}
function hash(text) { let n=2166136261;for(const char of text){n^=char.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0 }
export function menuStructure(people=2) {
 const n=Math.max(1,Math.min(12,Math.round(people)||2))
 if(n===1)return {main:1,vegetable:1,soup:0}
 if(n<=3)return {main:1,vegetable:1,soup:1}
 if(n<=5)return {main:1,vegetable:2,soup:1}
 if(n<=8)return {main:3,vegetable:2,soup:1}
 return {main:3,vegetable:3,soup:1}
}
function ingredientFamily(key) {
 if(['soft_tofu','firm_tofu','tofu_skin'].includes(key))return 'tofu'
 if(['pork','pork_mince','pork_belly','pork_ribs'].includes(key))return 'pork'
 if(['chicken_leg','chicken_breast','chicken_wing'].includes(key))return 'chicken'
 if(['beef','beef_braise'].includes(key))return 'beef'
 return key
}
function majorFamilies(recipe){return [...new Set(recipe.ingredients.filter(i=>!pantry.has(i.key)).map(i=>ingredientFamily(i.key)))]}
export function recommendMenu(catalog,options={}) {
 const manualIds=Array.isArray(options.manualIds)?options.manualIds:[]
 const blockedIngredients=options.excludedIngredientKeys || []
 const blockedAllergens=options.excludedAllergens || []
 const eligible=catalog.filter(r=>['editorial_reviewed','approved'].includes(r.status)&&!manualIds.includes(r.id)&&!boneHeavy.has(r.id)&&r.minutes<=45&&(options.month===undefined||recipeSeason(r,options.month).kind!=='off')&&!r.ingredients.some(i=>blockedIngredients.includes(i.key))&&![...r.allergens,...r.ingredients.flatMap(i=>i.allergens||[])].some(a=>blockedAllergens.includes(a))&&(options.maxSpice===undefined||recipeSpice(r)<=options.maxSpice))
 const structure=menuStructure(options.people)
 const slots=Object.entries(structure).flatMap(([role,n])=>Array(n).fill(role))
 const issues=[]
 const shown=new Set((options.shownIds||[]).filter(id=>catalog.some(r=>r.id===id)))
 const rotation=new Map()
 for(const [role,needed] of Object.entries(structure)){
  if(!needed)continue
  const pool=eligible.filter(r=>mealRole(r)===role)
  const fresh=pool.filter(r=>!shown.has(r.id))
  const rollover=fresh.length<needed
  rotation.set(role,{allowed:new Set((rollover?pool:fresh).map(r=>r.id)),requiredFresh:rollover?fresh.map(r=>r.id):[],rollover})
 }
 const scored=eligible.map(r=>{
   let score=(hash(`${options.seed||'familymenu'}:${options.meal||'dinner'}:${options.round||0}:${r.id}`)%10000)/500
   if(easyToEat.has(r.id)||r.texture==='soft') score+=options.preferSoft?24:options.seniors||options.children?16:8
   if(r.minutes<=25) score+=4
   if(options.currentIds?.includes(r.id)) score-=100
   if(options.otherMealIds?.includes(r.id)) score-=80
   if(options.recentIds?.includes(r.id)) score-=25
   if(mealRole(r)==='soup' && r.minutes>30) score-=30
   return {r,score,families:majorFamilies(r)}
 })
 const manualFamilies=new Set(catalog.filter(r=>manualIds.includes(r.id)).flatMap(majorFamilies))
 let beam=[{ids:[],score:0,families:manualFamilies}]
 // 同时比较多套完整组合，避免贪心先选一道后迫使其余菜重复主料；有界搜索适合本地运行。
 for(const [slotIndex,role] of slots.entries()){
  const cycle=rotation.get(role)
  const remaining=slots.slice(slotIndex+1).filter(r=>r===role).length
  const pool=scored.filter(v=>mealRole(v.r)===role&&cycle.allowed.has(v.r.id))
  const next=[]
  for(const candidate of beam)for(const item of pool){
   if(candidate.ids.includes(item.r.id))continue
   if(cycle.requiredFresh.filter(id=>!candidate.ids.includes(id)&&id!==item.r.id).length>remaining)continue
   const overlap=item.families.filter(k=>candidate.families.has(k)).length
   next.push({ids:[...candidate.ids,item.r.id],score:candidate.score+item.score-overlap*90,families:new Set([...candidate.families,...item.families])})
  }
  if(!next.length){issues.push(role);continue}
  const unique=new Map()
  for(const candidate of next){const signature=[...candidate.ids].sort().join('|');if(!unique.has(signature)||unique.get(signature).score<candidate.score)unique.set(signature,candidate)}
  beam=[...unique.values()].sort((a,b)=>b.score-a.score||a.ids.join('|').localeCompare(b.ids.join('|'))).slice(0,48)
 }
 const chosen=beam[0]?.ids||[]
 const shownIds=[...shown].filter(id=>{
  const recipe=catalog.find(r=>r.id===id)
  return recipe&&!rotation.get(mealRole(recipe))?.rollover
 })
 for(const id of chosen)if(!shownIds.includes(id))shownIds.push(id)
 return {generatedIds:chosen,manualIds:manualIds.filter(id=>catalog.some(r=>r.id===id)),complete:issues.length===0,missingRoles:issues,shownIds}
}
export function defaultMeal(hour) { return hour<14 ? 'lunch' : 'dinner' }
import {recipeSpice} from './preferences.mjs'
import {recipeSeason} from './season.mjs'
