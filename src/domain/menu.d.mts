import type { Recipe } from './recipe'
import type { Household } from './household.mjs'
export interface ShoppingIngredient { key:string; name:string; amount:number; unit:string; recipeNames:string[] }
export function normalizeMenuIds(input:unknown,validIds:string[]):string[]
export function shoppingIngredients(recipes:Recipe[],household:Household):ShoppingIngredient[]
export function shoppingForMeals(menus:Recipe[][],household:Household):ShoppingIngredient[]
export function shoppingForContexts(contexts:{recipes:Recipe[];household:Household}[]):ShoppingIngredient[]
export function portionParts(recipe:Recipe,menu:Recipe[]):number
