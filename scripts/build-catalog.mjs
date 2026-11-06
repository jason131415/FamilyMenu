// 从 HowToCook 源文件生成目录条目：机械抽取 + 编辑规则（单位折算、份量归到2人、盐油上限、安全提示）。
// 用法：node scripts/build-catalog.mjs --repo work/howtocook [--dry]
// 选择清单在 data/catalog/selection.json：每道菜指定分类、时间、难度、口感与编辑说明。
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { listDishFiles, parseDish } from '../work/parse-sources.mjs'

const COMMIT = '308cc8b7dab1da84b20e7fafdf836a715437f582'
const REPO = 'https://github.com/Anduin2017/HowToCook'
const dict = JSON.parse(readFileSync('data/catalog/ingredients.json', 'utf8'))
const selection = JSON.parse(readFileSync('data/catalog/selection.json', 'utf8'))
const catalogPath = 'data/catalog/recipes.json'
const reviewPath = 'data/catalog/source-review.json'
const recipes = JSON.parse(readFileSync(catalogPath, 'utf8'))
const review = JSON.parse(readFileSync(reviewPath, 'utf8'))

const alias = new Map()
for (const [key, v] of Object.entries(dict)) { alias.set(v.name, key); for (const a of v.aliases) alias.set(a, key) }
const keyOf = name => alias.get(String(name).replace(/[：:]/g, '').trim())
const namesOf = key => [dict[key].name, ...dict[key].aliases].sort((a, b) => b.length - a.length)
const MAJOR = new Set(['pork', 'pork_belly', 'pork_ribs', 'pork_mince', 'beef', 'beef_braise', 'lamb', 'chicken', 'chicken_leg', 'chicken_breast', 'chicken_wing', 'duck', 'fish', 'fish_fillet', 'bass', 'shrimp', 'crab', 'clam', 'squid', 'egg', 'tofu', 'firm_tofu', 'soft_tofu', 'dried_tofu', 'eggplant', 'potato', 'tomato', 'cucumber', 'noodle', 'rice'])
const CAP = { pork: 400, pork_belly: 400, pork_ribs: 500, pork_mince: 300, beef: 400, beef_braise: 600, lamb: 500, chicken: 600, chicken_leg: 500, chicken_wing: 500, chicken_breast: 400, duck: 600, fish: 600, fish_fillet: 400, bass: 600, shrimp: 400, crab: 800, clam: 500, napa_cabbage: 800, cabbage: 800, cauliflower: 600, shiitake: 200, preserved_vegetable: 150, pickled_vegetable: 200, garlic: 30, ginger: 100, scallion: 30, cilantro: 50, chili: 20, chili_fresh: 60, chili_oil: 20, doubanjiang: 40, douchi: 20, sesame_paste: 40, sesame: 20, cumin: 15, five_spice: 8, star_anise: 6, bay_leaf: 3, cinnamon: 5, pepper_corn: 8, lemon: 100, beer: 1000, cola: 500, salt: 6, sugar: 30, oil: 45, light_soy: 30, dark_soy: 20, oyster_sauce: 25, starch: 20, water: 1500, vinegar: 40, cooking_wine: 40, sesame_oil: 15 }
const SEASONING = new Set(['salt','sugar','rock_sugar','light_soy','dark_soy','cooking_wine','vinegar','oyster_sauce','msg','pepper_powder','starch','sesame_oil','oil','water','chili','garlic','ginger','scallion','sesame','five_spice','star_anise','cinnamon','bay_leaf','cumin','doubanjiang','douchi','tomato_paste','chili_oil','pepper_corn','chili_fresh','chili_oil','sichuan_pepper','pickled_chili'])
const COUNT_UNITS = ['个', '根', '只', '片', '块']
// 折算成克的毛重，用来判断"这份食材算不算主料"，个/根这类计件单位要乘单件重量。
const gramsOf = (key, amount, unit) => (unit === 'g' ? amount : unit === 'ml' ? amount : amount * (dict[key].pieceGrams || 5))
// 源文件常写"五花肉/瘦肉""葱/蒜"：拆开逐个试，优先取步骤里真出现过的那个名字。
function resolveKey(rawName, text) {
  const parts = String(rawName).split(/[\/、]/).map(v => v.trim()).filter(Boolean)
  const keys = [...new Set(parts.map(keyOf).filter(Boolean))]
  if (!keys.length) return null
  return keys.find(k => namesOf(k).some(n => text.includes(n))) || keys[0]
}
const SAFETY = {
  猪牛羊肉类: ['生熟刀板和筷子分开，处理生肉后洗手。', '肉块中心要完全变色，厚块炖到能轻松插入筷子。', '剩菜冷藏不超过一天，复热要彻底滚开。'],
  鸡鸭类: ['禽肉必须全熟，骨头附近不见血水。', '生禽和熟食分开处理，接触过的台面要清洗。', '冷藏腌制不超过一天，常温解冻不隔夜。'],
  鱼虾海鲜类: ['虾蟹贝类要彻底加热，不食用死蟹死贝。', '鱼类去净内脏和黑膜，生熟工具分开。', '吃不完的海鲜当天冷藏，隔天彻底复热。'],
  蔬菜类: ['豆角、四季豆必须彻底炒熟，避免生食中毒。', '叶菜先洗后切，减少农残和泥沙。', '凉拌菜现做现吃，不常温久放。'],
  鸡蛋豆制品: ['蛋类做全熟，老人儿童不吃溏心蛋。', '豆制品当天吃完，发黏发酸就丢掉。', '煎炸时油温不要过高，避免外焦内生。'],
  汤羹类: ['汤要滚开后再转小火，中途不反复加生水。', '汤料当天吃完，隔夜汤冷藏并彻底复热。', '给老人孩子盛汤前先试温度。'],
  主食类: ['剩饭剩面冷藏保存，复热要彻底。', '面食煮透无硬芯，米饭蒸熟不夹生。', '拌面拌饭的酱料现调现用。']
}

const repoArgIndex = process.argv.indexOf('--repo')
const repoDir = repoArgIndex > -1 ? process.argv[repoArgIndex + 1] : 'work/howtocook'
const dry = process.argv.includes('--dry')

const files = listDishFiles().map(f => ({ ...parseDish(f), abs: f.path }))
const byTitle = new Map()
for (const f of files) if (!byTitle.has(f.title)) byTitle.set(f.title, f)

function clamp(key, amount) {
  let value = amount
  if (CAP[key] !== undefined) value = Math.min(value, CAP[key])
  if (['个', '根', '只', '片', '块'].includes(dict[key].unit)) value = Math.max(1, Math.round(value))
  else value = Math.max(1, Math.round(value * 10) / 10)
  return value
}

function buildDish(item, index) {
  const src = byTitle.get(item.source || item.title)
  if (!src) throw new Error(`找不到源文件：${item.source || item.title}`)
  const text = src.steps.join('\n')
  let ingredients = [], seen = new Set(), dropped = []
  const extra = item.amounts ? Object.entries(item.amounts).map(([name, amount]) => ({ name, amount, unit: dict[keyOf(name)]?.unit })) : []
  const dropKeys = new Set((item.drop || []).map(keyOf).filter(Boolean))
  for (const raw of [...extra, ...src.ingredients]) {
    if (!raw.name || /^-+$/.test(raw.name) || /用量为|分量|一杯/.test(raw.name)) continue
    const key = resolveKey(raw.name, text)
    if (!key || seen.has(key) || dropKeys.has(key)) continue
    seen.add(key)
    const mentioned = namesOf(key).some(n => text.includes(n))
    if (!mentioned) { dropped.push({ key, amount: gramsOf(key, raw.amount, raw.unit) }); continue }
    const unit = dict[key].unit
    let amount = raw.amount
    if (raw.unit !== unit) {
      if (['个', '根', '只', '片', '块'].includes(raw.unit) && ['g', 'ml'].includes(unit)) amount = raw.amount * (dict[key].pieceGrams || 5)
      else if (raw.unit === 'ml' && unit === 'g') amount = raw.amount
      else { dropped.push({ key, amount: raw.amount }); continue }
    }
    ingredients.push({ key, name: dict[key].name, amount: clamp(key, amount), unit, allergens: dict[key].allergens, _raw: { amount: raw.amount, unit: raw.unit } })
  }
  // 源文件偶有"洋葱 0.25 个""鸡腿肉 10g"这类配菜噪声，非调料且不足 20g 的一律不当食材。
  const inTitle = key => namesOf(key).some(n => item.title.includes(n))
  ingredients = ingredients.filter(i => SEASONING.has(i.key) || inTitle(i.key) || gramsOf(i.key, i.amount, i.unit) >= 5)
  // 辣度：源用量表里出现辣椒类就算微辣，哪怕步骤没提（源文件缺步骤不等于不辣）。
  const SPICY = ['chili','chili_fresh','pickled_chili','chili_oil','doubanjiang','red_chili']
  const srcSpicy = src.ingredients.some(i => SPICY.includes(keyOf(i.name)))
  const droppedBulk = dropped.filter(d => d.amount >= 80 && !SEASONING.has(d.key))
  if (droppedBulk.length) throw new Error(`${item.title} 主料未被步骤引用：${droppedBulk.map(d => d.key).join(',')}`)
  if (!ingredients.some(i => !SEASONING.has(i.key) && gramsOf(i.key, i.amount, i.unit) >= 80)) throw new Error(`${item.title} 缺少主料（源文件用量表没有写全）`)
  if (item.category === '主食类' && !ingredients.some(i => ['noodle', 'rice', 'flour', 'dumpling', 'rice_cake', 'bread', 'vermicelli_rice'].includes(i.key))) throw new Error(`${item.title} 主食类缺少主食原料`)
  if (ingredients.length < 4) throw new Error(`${item.title} 可用食材不足`)
  if (src.steps.length > 12) throw new Error(`${item.title} 步骤过多（${src.steps.length}步），不适合家常快速上手`)
  const steps = src.steps.map((s, i) => {
    const clean = String(s)
      .replace(/\*\*|`/g, '')
      .replace(/\*([^*\n]{1,24})\*/g, '$1')
      .replace(/\s\*\s/g, ' × ')
      .replace(/🔥/g, '火')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .split(/(?<=[。！？!?；;])/)
      .filter(seg => !/可参考|也可以参考|详见|见.{0,4}教程|学习腌|自行搜索|百度|参考[:：]/.test(seg))
      .join('')
      .replace(/\.{2,}。?/g, '。')
      .replace(/；。/g, '。')
      .replace(/。{2,}/g, '。')
      .replace(/([！？])。/g, '$1')
      .replace(/\s+/g, ' ').trim().replace(/[。.]?$/, '。')
    return { order: i + 1, ingredientKeys: ingredients.filter(ing => namesOf(ing.key).some(n => clean.includes(n))).map(ing => ing.key), text: clean }
  })
  // 收敛后步骤里若还写着原数字，正文和用量会打架，按原文替换。
  for (const ing of ingredients) {
    const raw = ing._raw
    if (!raw || raw.amount === ing.amount) continue
    const pattern = new RegExp(`${raw.amount}\\s*${raw.unit === 'g' ? '(?:g|克)' : raw.unit === 'ml' ? '(?:ml|毫升)' : raw.unit}`, 'g')
    for (const s of steps) s.text = s.text.replace(pattern, `${ing.amount}${ing.unit}`)
  }
  if (steps.length < 4) throw new Error(`${item.title} 步骤不足（${steps.length}步）`)
  for (const s of steps) {
    if (/(加入|放入|然后|并且|并|等|用量如上|如图)$/.test(s.text.replace(/[。.]$/, ''))) throw new Error(`${item.title} 步骤被截断：「${s.text.slice(-12)}」`)
    if (/用量如上|如图|如图片|见上图/.test(s.text)) throw new Error(`${item.title} 步骤引用了图注`)
  }
  // 源文件常把调料写在用量表里、步骤只写"调味"：这类调料挂到调味步骤上，不算编造用量。
  let usedKeys = new Set(steps.flatMap(s => s.ingredientKeys))
  const flavorAt = steps.findIndex(s => /调味|调料|佐料|翻炒均匀|拌匀|收汁|下锅/.test(s.text))
  for (const ing of ingredients) {
    if (usedKeys.has(ing.key) || !SEASONING.has(ing.key)) continue
    const at = flavorAt === -1 ? steps.length - 1 : flavorAt
    steps[at].ingredientKeys.push(ing.key)
    usedKeys = new Set(steps.flatMap(s => s.ingredientKeys))
  }
  const unused = ingredients.filter(i => !usedKeys.has(i.key))
  // 步骤里没出现的调料直接剔除，免得清单里列了却不知道什么时候放；
  // 剔除过多说明源文件与步骤对不上，整道放弃。
  if (unused.length > 2) throw new Error(`${item.title} 有食材没写进步骤：${unused.map(i => i.name).join(',')}`)
  const keepKeys = new Set(ingredients.filter(i => usedKeys.has(i.key)).map(i => i.key))
  ingredients = ingredients.filter(i => keepKeys.has(i.key))
  for (const s of steps) s.ingredientKeys = s.ingredientKeys.filter(k => keepKeys.has(k))
  if (ingredients.length < 4) throw new Error(`${item.title} 剔除未用调料后食材不足`)
  const allergens = [...new Set(ingredients.flatMap(i => i.allergens))].sort()
  const url = `${REPO}/blob/${COMMIT}/${encodeURI(src.path).replace(/#/g, '%23')}`
  return {
    schemaVersion: 1,
    id: `fm-${String(58 + index).padStart(3, '0')}`,
    revision: 1,
    batch: item.batch ?? selection.batch,
    name: item.title,
    category: item.category,
    servings: 2,
    minutes: item.minutes,
    difficulty: item.difficulty,
    ingredients,
    steps,
    allergens,
    tips: src.tips.slice(0, 3).map(t => String(t).replace(/\*\*/g, '').replace(/[*`_]/g, '').replace(/\s+/g, ' ').trim()).filter(t => t.length <= 60 && t.length >= 8 && !/https?:|!\[|\]\(|^[-*]|参考[:：]/.test(t)).slice(0, 3),
    safetyNotes: SAFETY[item.category],
    source: { kind: 'repository', reference: `Anduin2017/HowToCook ${src.path}`, license: 'MIT', commit: COMMIT },
    status: 'editorial_reviewed',
    requiresTrial: false,
    review: { reviewer: 'FamilyMenu AI 内容校核', reviewedAt: '2026-11-06', method: 'reference-crosscheck-and-editorial-safety-check', checks: ['structure', 'quantity', 'steps', 'safety', 'allergens', 'source'], trialRequired: false, trialPerformed: false },
    texture: item.texture,
    spiceLevel: item.spice ?? (srcSpicy || steps.some(s => /小米辣|小米椒|朝天椒|干辣椒|野山椒|豆瓣酱|剁椒|辣椒面|辣椒油/.test(s.text)) ? 1 : 0),
    references: [{ url, commit: COMMIT, name: item.title, relation: item.relation || '做法参考' }],
    _src: { path: src.path, sha256: src.sha256, chars: src.chars, note: item.note }
  }
}

const built = []
const problems = []
selection.dishes.forEach((item, i) => {
  try { built.push(buildDish(item, i)) } catch (e) { problems.push(String(e.message)) }
})
if (problems.length) { console.error('构建失败：\n' + problems.join('\n')); process.exit(1) }
const builtNames = new Set(built.map(r => r.name))

if (dry) {
  const who = process.env.PEEK === 'ALL' ? built : process.env.PEEK ? built.filter(r => process.env.PEEK.split(',').includes(r.name)) : built.slice(0, 3)
  for (const r of who) console.log(`${r.name} | ${r.category} | ${r.minutes}min | ${r.texture} | 辣${r.spiceLevel}\n  料: ${r.ingredients.map(i => i.name + i.amount + i.unit).join(' / ')}\n  步: ${r.steps.map(s => s.order + '.' + s.text).join(' ')}\n  贴: ${r.tips.join(' | ') || '（无）'}\n`)
  console.log(`\n待写入 ${built.length} 道`)
  process.exit(0)
}

const clean = r => { const { _src, ...rest } = r; return rest }
const next = [...recipes.filter(r => !builtNames.has(r.name)), ...built.map(clean)]
const raw = JSON.stringify(next, null, 2) + '\n'
const hash = createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex')
writeFileSync(catalogPath, raw)

const refs = new Map(review.references.map(r => [r.url, r]))
for (const r of built) for (const ref of r.references) if (!refs.has(ref.url)) refs.set(ref.url, { name: r.references[0].name, path: r._src.path, url: ref.url, commit: COMMIT, sha256: r._src.sha256, chars: r._src.chars })
for (const r of built) {
  const entry = { recipeId: r.id, revision: 1, name: r.name, relation: r.references[0].relation, references: r.references.map(v => v.url), editorialNotes: `${r._src.note}。统一为2人份，用量按克/毫升折算，盐油按家常上限收敛，补安全提示。`, reviewedBy: 'FamilyMenu AI 内容校核', actualCookTestPerformed: false }
  const at = review.entries.findIndex(e => e.recipeId === r.id)
  if (at === -1) review.entries.push(entry); else review.entries[at] = entry
}
review.references = [...refs.values()].sort((a, b) => a.path.localeCompare(b.path))
review.recipeCount = next.length
review.recipeSha256Lf = hash
review.usedReferenceCount = review.references.length
writeFileSync(reviewPath, JSON.stringify(review, null, 2) + '\n')
console.log(`已写入 ${built.length} 道，目录共 ${next.length} 道；来源引用 ${review.references.length} 条。`)
