import type {Recipe} from './recipe'
import type {Household} from './household.mjs'
import type {Preferences} from './preferences.mjs'
import type {Meal} from './recommendation.mjs'
export interface MealPlan {generatedIds:string[];manualIds:string[];shownIds:string[];confirmed:boolean;round:number;missingRoles:string[];household:Household}
interface DishEdit {meal:Meal;anchorId:string|null;message:string;previousNotice:string;plan:MealPlan;mealChecks:string[];dayChecks:string[]}
export interface MealBook {schemaVersion:3;date:string;activeMeal:Meal;shoppingScope:Meal|'day';lunch:MealPlan;dinner:MealPlan;checked:Record<Meal|'day',string[]>;preferenceSignature:string;notice:string;saveError:string;dishUndo:DishEdit|null}
export function createEmptyMealBook():MealBook
export function createMealPlanner(options:{state?:MealBook;catalog:Recipe[];read:(key:string)=>any;write:(key:string,value:any)=>void;getDefaults?:(meal:Meal)=>Household;getPreferences?:()=>Preferences;now?:()=>Date}):{
state:MealBook;restore:()=>void;mealRecipes:(meal:Meal)=>Recipe[];selectMeal:(meal:Meal)=>void;selectShoppingScope:(scope:Meal|'day')=>void;updateHousehold:(meal:Meal,patch:Partial<Household>)=>Household;expectedCount:(meal?:Meal)=>number;resetPlan:()=>number;regenerate:()=>void;addRecipe:(id:string)=>boolean;removeRecipe:(id:string)=>boolean;changeDish:(id:string)=>boolean;undoDishEdit:()=>boolean;confirm:()=>void;toggleChecked:(key:string)=>void;applyPreferences:()=>void
}
