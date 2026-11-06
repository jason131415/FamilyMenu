// 候选池体检：把「当季 + 45分钟 + 去骨 + 忌口 + 辣度」逐层叠加后，
// 看每个菜类在各月份还剩多少道可推荐。数字用于决定先加内容还是先加功能。
import { readFileSync } from 'node:fs'
import { mealRole, boneHeavyIds } from '../src/domain/recommendation.mjs'
import { recipeSeason } from '../src/domain/season.mjs'
import { recipeSpice, ingredientGroups } from '../src/domain/preferences.mjs'
import { menuStructure } from '../src/domain/recommendation.mjs'

const catalog = JSON.parse(readFileSync(new URL('../data/catalog/recipes.json', import.meta.url), 'utf8'))
const groupKeys = label => ingredientGroups.find(g => g.label === label)?.keys || []
const meat = [...groupKeys('猪肉'), ...groupKeys('牛肉'), ...groupKeys('鱼'), ...groupKeys('虾')]

const scenarios = [
  { name: '无额外忌口', ingredients: [], allergens: [], maxSpice: 1 },
  { name: '大豆过敏（其他照常）', ingredients: [], allergens: ['大豆'], maxSpice: 1 },
  { name: '鸡蛋过敏（其他照常）', ingredients: [], allergens: ['鸡蛋'], maxSpice: 1 },
  { name: '不吃猪肉', ingredients: groupKeys('猪肉'), allergens: [], maxSpice: 1 },
  { name: '不吃猪肉+牛肉', ingredients: [...groupKeys('猪肉'), ...groupKeys('牛肉')], allergens: [], maxSpice: 1 },
  { name: '不吃猪牛羊+鱼虾', ingredients: meat, allergens: ['鱼类', '甲壳类'], maxSpice: 1 },
  { name: '再加大豆过敏', ingredients: meat, allergens: ['鱼类', '甲壳类', '大豆'], maxSpice: 1 },
  { name: '再加鸡蛋过敏', ingredients: meat, allergens: ['鱼类', '甲壳类', '大豆', '鸡蛋'], maxSpice: 1 }
]

function pool(month, s) {
  return catalog.filter(r =>
    ['editorial_reviewed', 'approved'].includes(r.status) &&
    !boneHeavyIds.has(r.id) &&
    r.minutes <= 45 &&
    recipeSeason(r, month).kind !== 'off' &&
    recipeSpice(r) <= s.maxSpice &&
    !r.ingredients.some(i => s.ingredients.includes(i.key)) &&
    ![...r.allergens, ...r.ingredients.flatMap(i => i.allergens || [])].some(a => s.allergens.includes(a))
  )
}

const roles = ['main', 'vegetable', 'soup', 'staple']
const need = menuStructure(12)
const worst = { month: 0, scenario: '', main: 0, vegetable: 0, soup: 0, risk: 99 }

console.log('候选池体检 · 8–12人需要 3荤3素1汤（下表为每类可推荐的菜数）\n')
for (const month of [1, 4, 7, 10]) {
  const rows = []
  for (const s of scenarios) {
    const list = pool(month, s)
    const count = { main: 0, vegetable: 0, soup: 0, staple: 0 }
    for (const r of list) count[mealRole(r)]++
    const total = list.filter(r => mealRole(r) !== 'staple').length
    rows.push({ scenario: s.name, ...count, total })
    const risk = Math.min(count.main - need.main, count.vegetable - need.vegetable, count.soup - need.soup)
    if (risk < worst.risk) Object.assign(worst, { month, scenario: s.name, ...count, risk })
  }
  console.log(`【${month} 月】`)
  for (const r of rows) console.log(`  ${r.scenario.padEnd(16)} 荤${r.main}  素${r.vegetable}  汤${r.soup}  主食${r.staple}  合计${r.total}`)
  console.log('')
}

console.log(`最紧的一格：${worst.month} 月 · ${worst.scenario} → 荤${worst.main} 素${worst.vegetable} 汤${worst.soup}（距需求量 ${worst.risk}）`)
console.log(`12 人一桌要 ${need.main} 荤 ${need.vegetable} 素 ${need.soup} 汤；同类候选越接近需求量，轮换越快重复。`)
console.log('这是内容排期的依据，不是报错。要跑详细分组请改 scenarios。')
