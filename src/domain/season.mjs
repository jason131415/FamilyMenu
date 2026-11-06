// 季节性：只标真正有门槛的蔬菜——反季时味道和价格都差得明显。
// 番茄、青椒、包菜、胡萝卜、土豆、洋葱、香菇、金针菇现在常年有大棚货或储藏货，
// 家里也常备，按全年处理；不因为它们把番茄炒鸡蛋、青椒肉丝这类家常菜整年挡掉。
const windows = {
  cucumber: [6, 7, 8, 9],
  eggplant: [6, 7, 8, 9],
  zucchini: [5, 6, 7, 8, 9],
  winter_melon: [7, 8, 9, 10],
  corn_cob: [7, 8, 9],
  pea: [4, 5, 6],
  pumpkin: [8, 9, 10, 11, 12, 1],
  yam: [9, 10, 11, 12, 1, 2, 3, 4, 5],
  napa_cabbage: [11, 12, 1, 2],
  radish: [10, 11, 12, 1, 2],
  spinach: [10, 11, 12, 1, 2, 3, 4],
  pakchoi: [3, 4, 5, 9, 10, 11],
  lettuce: [3, 4, 5, 9, 10],
  celery: [10, 11, 12, 1, 2, 3],
  western_celery: [10, 11, 12, 1, 2, 3],
  cauliflower: [10, 11, 12, 1, 2, 3, 4, 5],
  broccoli: [10, 11, 12, 1, 2, 3, 4, 5]
}
export const seasonalKeys = Object.keys(windows)
export function monthSeason(month) {
  const m = Math.max(1, Math.min(12, Math.round(month) || 1))
  if (m >= 3 && m <= 5) return 'spring'
  if (m >= 6 && m <= 8) return 'summer'
  if (m >= 9 && m <= 11) return 'autumn'
  return 'winter'
}
export const seasonLabels = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
const seasonMonthsOf = { spring: [3, 4, 5], summer: [6, 7, 8], autumn: [9, 10, 11], winter: [12, 1, 2] }
export function seasonMonths(month) {
  return seasonMonthsOf[monthSeason(month)]
}
// 一道菜只有一味季节性主料时按它判；有两味以上时，只要有一味正当季就算当季。
export function recipeSeason(recipe, month) {
  if (!recipe || !Array.isArray(recipe.ingredients) || !month) return { kind: 'all', inSeason: [], offSeason: [] }
  const inSeason = [], offSeason = []
  for (const item of recipe.ingredients) {
    const months = windows[item.key]
    if (!months) continue
    ;(months.includes(month) ? inSeason : offSeason).push(item.name)
  }
  if (!inSeason.length && !offSeason.length) return { kind: 'all', inSeason, offSeason }
  return { kind: inSeason.length ? 'in' : 'off', inSeason, offSeason }
}
export function seasonNote(recipe, month) {
  const result = recipeSeason(recipe, month)
  if (result.kind === 'in') return `当季：${result.inSeason.join('、')}正当季。`
  if (result.kind === 'off') return `${result.offSeason.join('、')}现在不是时候，反季味道和价格都差一些。`
  return ''
}
