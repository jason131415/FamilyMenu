import { ingredientAmount } from './household.mjs'
import {mealRole} from './recommendation.mjs'
export function portionParts(recipe,menu){return Math.max(menu.filter(r=>mealRole(r)===mealRole(recipe)).length,1)}
export function normalizeMenuIds(input, validIds) {
 return Array.isArray(input) ? [...new Set(input.filter(id=>typeof id==='string' && validIds.includes(id)))] : []
}
export function shoppingIngredients(recipes, household) {
 const merged=new Map()
 for(const recipe of recipes) for(const item of recipe.ingredients) {
  if(item.key==='water') continue
  const key=`${item.key}:${item.unit}`
  const current=merged.get(key) || {key,name:item.name,amount:0,unit:item.unit,recipeNames:[]}
  current.amount=Math.round((current.amount+ingredientAmount(item.amount,item.unit,recipe.servings,household,portionParts(recipe,recipes)))*10)/10
  if(!current.recipeNames.includes(recipe.name)) current.recipeNames.push(recipe.name)
  merged.set(key,current)
 }
 return [...merged.values()]
}
export function shoppingForMeals(menus,household){
 return shoppingForContexts(menus.map(recipes=>({recipes,household})))
}
export function shoppingForContexts(contexts){
 const merged=new Map()
 for(const context of contexts)for(const item of shoppingIngredients(context.recipes,context.household)){
  const current=merged.get(item.key)
  if(!current)merged.set(item.key,{...item,recipeNames:[...item.recipeNames]})
  else {current.amount=Math.round((current.amount+item.amount)*10)/10;current.recipeNames=[...new Set([...current.recipeNames,...item.recipeNames])]}
 }
 return [...merged.values()]
}
