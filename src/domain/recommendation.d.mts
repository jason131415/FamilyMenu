import type { Recipe } from './recipe'
export type Meal='lunch'|'dinner'
export interface RecommendationOptions {seed?:string; meal?:Meal; round?:number; people?:number; seniors?:number; children?:number; manualIds?:string[]; currentIds?:string[]; shownIds?:string[]; otherMealIds?:string[]; recentIds?:string[]; excludedIngredientKeys?:string[]; excludedAllergens?:string[];maxSpice?:number;preferSoft?:boolean;month?:number}
export function menuStructure(people?:number):{main:number;vegetable:number;soup:number}
export function mealRole(recipe:Recipe):'main'|'vegetable'|'soup'|'staple'
export function recommendMenu(catalog:Recipe[],options?:RecommendationOptions):{generatedIds:string[];manualIds:string[];complete:boolean;missingRoles:string[];shownIds:string[]}
export function defaultMeal(hour:number):Meal
