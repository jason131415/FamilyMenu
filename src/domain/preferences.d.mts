import type {Recipe} from './recipe'
export interface Preferences {excludedAllergens:string[];excludedIngredientKeys:string[];maxSpice:number;preferSoft:boolean}
export const allergenOptions:string[]
export const ingredientGroups:{label:string;keys:string[]}[]
export const defaultPreferences:Preferences
export function normalizePreferences(input?:unknown):Preferences
export function recipeSpice(recipe:Recipe):number
export function blockedReasons(recipe:Recipe,preferences:Preferences):string[]
export function isRecipeAllowed(recipe:Recipe,preferences:Preferences):boolean
export function preferenceSignature(preferences:Preferences):string
