export const allergenOptions=['鸡蛋','大豆','小麦','鱼类','甲壳类','花生','奶类','芝麻','木本坚果']
const legacyChickenKeys=['chicken_leg','chicken_breast','chicken_wing']
const legacyFishKeys=['bass','fish_fillet']
const newChickenKeys=['chicken','chicken_feet']
const newFishKeys=['fish']
export const ingredientGroups=[
 {label:'猪肉',keys:['pork','pork_mince','pork_belly','pork_ribs']},{label:'牛肉',keys:['beef','beef_braise']},
 {label:'鸡肉',keys:[...legacyChickenKeys,...newChickenKeys]},{label:'鸭肉',keys:['duck']},
 {label:'鱼',keys:[...legacyFishKeys,...newFishKeys]},{label:'虾',keys:['shrimp','whole_shrimp']},
 {label:'芹菜',keys:['celery','western_celery']},{label:'青椒',keys:['pepper']},
 {label:'香菇',keys:['shiitake']},{label:'茄子',keys:['eggplant']},{label:'海带',keys:['kelp']}
]
export const defaultPreferences={excludedAllergens:[],excludedIngredientKeys:[],maxSpice:0,preferSoft:true}
export function normalizePreferences(input={}){
 const v=input&&typeof input==='object'?input:{}
 const allergens=Array.isArray(v.excludedAllergens)?v.excludedAllergens:[]
 const ingredients=Array.isArray(v.excludedIngredientKeys)?v.excludedIngredientKeys:[]
 const excludedIngredients=new Set(ingredients.filter(k=>typeof k==='string'&&/^[a-z][a-z0-9_]{0,50}$/.test(k)))
 // 旧版按组保存全部食材键。读到原有整组时补齐新键，保留家庭原先选择的忌口。
 if(legacyChickenKeys.every(k=>excludedIngredients.has(k)))newChickenKeys.forEach(k=>excludedIngredients.add(k))
 if(legacyFishKeys.every(k=>excludedIngredients.has(k)))newFishKeys.forEach(k=>excludedIngredients.add(k))
 return {excludedAllergens:[...new Set(allergens.filter(a=>allergenOptions.includes(a)))].sort(),excludedIngredientKeys:[...excludedIngredients].sort(),maxSpice:v.maxSpice===1?1:0,preferSoft:v.preferSoft!==false}
}
const spicyKeys=new Set(['chili','dried_chili','chili_oil','chili_paste','doubanjiang','chili_flakes','pickled_chili'])
export function recipeSpice(recipe){return Number.isInteger(recipe.spiceLevel)?recipe.spiceLevel:recipe.ingredients.some(i=>spicyKeys.has(i.key))?1:0}
export function blockedReasons(recipe,preferences){
 const p=normalizePreferences(preferences),reasons=[]
 const allergens=new Set([...(recipe.allergens||[]),...recipe.ingredients.flatMap(i=>i.allergens||[])])
 for(const a of p.excludedAllergens)if(allergens.has(a))reasons.push(a)
 for(const i of recipe.ingredients)if(p.excludedIngredientKeys.includes(i.key))reasons.push(i.name)
 if(recipeSpice(recipe)>p.maxSpice)reasons.push('带辣味')
 return [...new Set(reasons)]
}
export function isRecipeAllowed(recipe,preferences){return ['editorial_reviewed','approved'].includes(recipe.status)&&blockedReasons(recipe,preferences).length===0}
export function preferenceSignature(p){return JSON.stringify(normalizePreferences(p))}
