import {reactive,ref} from 'vue'
import {defaultHousehold,normalizeHousehold} from '../domain/household.mjs'
import type {Household} from '../domain/household.mjs'
import {defaultPreferences,normalizePreferences} from '../domain/preferences.mjs'
import type {Preferences} from '../domain/preferences.mjs'
import type {Meal} from '../domain/recommendation.mjs'
const defaults=reactive({lunch:{...defaultHousehold},dinner:{...defaultHousehold}})
const preferences=reactive<Preferences>(normalizePreferences(defaultPreferences))
const saveError=ref('')
let restored=false
function persist(){try{uni.setStorageSync('familymenu:household:v2',JSON.parse(JSON.stringify({...defaults,preferences})));saveError.value=''}catch{saveError.value='暂时未能保存家庭设置，刷新后可能丢失。'}}
export function useHousehold(){
 if(!restored){
  try{
   const saved=uni.getStorageSync('familymenu:household:v2')
   const legacy=uni.getStorageSync('familymenu:household:v1')
   Object.assign(defaults.lunch,normalizeHousehold(saved?.lunch||legacy||defaultHousehold))
   Object.assign(defaults.dinner,normalizeHousehold(saved?.dinner||legacy||defaultHousehold))
   Object.assign(preferences,normalizePreferences(saved?.preferences))
  }catch{saveError.value='家庭设置读取失败，请重新设置。'}
  restored=true
 }
 function updateMealDefault(meal:Meal,household:Household){Object.assign(defaults[meal],normalizeHousehold(household));persist()}
 function updatePreferences(next:Partial<Preferences>){Object.assign(preferences,normalizePreferences({...preferences,...next}));persist()}
 return {defaults,preferences,updateMealDefault,updatePreferences,saveError}
}
