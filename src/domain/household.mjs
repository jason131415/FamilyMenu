export const defaultHousehold = { adults: 2, children: 0, seniors: 0, males: 0, females: 0, appetite: 1 }
const count = n => Number.isInteger(n) && n >= 0 ? Math.min(n, 12) : 0
export function normalizeHousehold(input = {}) {
  const value = input && typeof input === 'object' ? input : {}
  const adults = count(value.adults), children = Math.min(count(value.children), 12-adults), seniors = Math.min(count(value.seniors), 12-adults-children)
  const total = adults+children+seniors
  const males = Math.min(count(value.males), Math.max(total,1))
  const females = Math.min(count(value.females), Math.max(total,1)-males)
  return { adults: total ? adults : 1, children, seniors, males, females, appetite: [.8,1,1.2].includes(value.appetite) ? value.appetite : 1 }
}
export function householdTotal(profile) { return profile.adults+profile.children+profile.seniors }
// 一道菜的目标份量：人多靠加菜，不靠把一盘炒成两大盘。
// 普通菜封顶2人份（家常一盘），汤按人数加到6人份封顶（一锅的量），主食按人数线性。
export function targetServings(profile, role = 'dish') {
  const people = householdTotal(profile)
  if (role === 'soup') return Math.min(Math.max(people, 1), 6)
  if (role === 'staple') return Math.min(Math.max(people, 1), 12)
  return people <= 1 ? 1 : 2
}
export function ingredientAmount(amount, unit, baseServings, profile, role = 'dish') {
  if (!(amount > 0) || !(baseServings > 0)) return 0
  const scaled = amount * targetServings(profile, role) / baseServings * profile.appetite
  return ['个','根','只','片','块'].includes(unit) ? Math.max(1,Math.ceil(scaled)) : Math.round(scaled*10)/10
}
export function scaledStep(text, baseServings, profile, role = 'dish') {
  return text.replace(/(\d+(?:\.\d+)?)\s*(ml|g)\b/g, (_,amount,unit)=>`${ingredientAmount(Number(amount),unit,baseServings,profile,role)} ${unit}`)
}
