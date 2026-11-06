import { computed, reactive, ref } from 'vue'
import { defaultHousehold, normalizeHousehold, householdTotal, ingredientAmount, scaledStep } from '../domain/household.mjs'
import type { Household } from '../domain/household.mjs'
const profile = reactive<Household>({ ...defaultHousehold })
const saveError = ref('')
let restored = false
export function useHousehold() {
  if (!restored) {
    try { const saved = uni.getStorageSync('familymenu:household:v1'); if (saved) Object.assign(profile, normalizeHousehold(saved)) }
    catch { saveError.value = '家庭设置读取失败，请重新设置。' }
    restored = true
  }
  const total = computed(() => householdTotal(profile))
  const summary = computed(() => [profile.adults ? `${profile.adults}位大人` : '', profile.children ? `${profile.children}位儿童` : '',profile.seniors ? `${profile.seniors}位老人` : ''].filter(Boolean).join(' · '))
  function update(next: Partial<Household>) {
    Object.assign(profile, normalizeHousehold({ ...profile, ...next }))
    try { uni.setStorageSync('familymenu:household:v1', { ...profile }); saveError.value = '' }
    catch { saveError.value = '暂时未能保存；当前设置可使用，刷新后可能丢失。' }
  }
  function change(key: 'adults'|'children'|'seniors'|'males'|'females', delta: number) {
    const next = profile[key]+delta
    if(next<0) return
    if(['adults','children','seniors'].includes(key) && (total.value+delta<1 || total.value+delta>12)) return
    if(['males','females'].includes(key) && (next+(key==='males'?profile.females:profile.males)>total.value)) return
    update({[key]:next})
  }
  const quantity = (amount:number, unit:string, baseServings:number) => ingredientAmount(amount,unit,baseServings,profile)
  const stepText = (text:string, baseServings:number) => scaledStep(text,baseServings,profile)
  return { profile, total, summary, update, change, quantity, stepText, saveError }
}
