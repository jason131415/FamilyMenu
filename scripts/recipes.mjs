import { readFile, mkdir, writeFile, access } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const categories = ['猪牛羊肉类','鸡鸭类','鱼虾海鲜类','蔬菜类','鸡蛋豆制品','汤羹类','主食类']
export const quotas = [[10,6,6,12,7,6,3],[10,6,6,11,6,7,4],[10,6,6,11,6,6,5],[10,7,7,11,6,6,3]]
const checks = ['structure','quantity','steps','safety','allergens','rights']
const units = ['g','ml','个','根','片','只','块']
const nonempty = value => typeof value === 'string' && value.trim().length > 0
const date = value => nonempty(value) && Number.isFinite(Date.parse(value))
const positive = value => typeof value === 'number' && Number.isFinite(value) && value > 0

export function validateRecipes(data) {
  const errors = []
  if (!Array.isArray(data) || !data.length) return ['菜谱必须为非空数组']
  const ids = new Set(), names = new Set()
  data.forEach((r, index) => {
    const fail = message => errors.push(`第${index + 1}道 ${r?.id ?? '?'}: ${message}`)
    if (!r || typeof r !== 'object') { fail('必须为对象'); return }
    if (!nonempty(r.id) || ids.has(r.id)) fail('id 缺失或重复')
    ids.add(r.id)
    const nameKey = typeof r.name === 'string' ? r.name.trim() : ''
    if (!nameKey || names.has(nameKey)) fail('名称缺失或重复')
    names.add(nameKey)
    if (r.schemaVersion !== 1 || !Number.isInteger(r.revision) || r.revision < 1) fail('版本无效')
    if (!categories.includes(r.category)) fail('分类无效')
    if (!Number.isInteger(r.servings) || r.servings < 1 || r.servings > 12) fail('人数须为1–12整数')
    if (!positive(r.minutes) || r.minutes > 720) fail('烹饪时间无效')
    if (!['简单','中等','较难'].includes(r.difficulty)) fail('难度无效')
    if (!['draft','in_review','editorial_reviewed','approved','rejected','withdrawn'].includes(r.status)) fail('审核状态无效')
    if (!Array.isArray(r.ingredients) || !r.ingredients.length) fail('缺少食材')
    else {
      const keys = new Set()
      r.ingredients.forEach(i => {
        if (!i || !nonempty(i.key) || !nonempty(i.name) || !positive(i.amount) || !units.includes(i.unit)) fail('食材需稳定key、名称、正数用量和标准单位')
        if (keys.has(i?.key)) fail('同一道菜食材key重复')
        keys.add(i?.key)
      })
    }
    if (!Array.isArray(r.steps) || r.steps.length < 3) fail('至少三步详细做法')
    else r.steps.forEach((s,i) => { if (!s || s.order !== i+1 || !nonempty(s.text) || s.text.trim().length < 12) fail('步骤需连续、有详细文字') })
    for (const key of ['allergens','tips','safetyNotes']) {
      if (!Array.isArray(r[key]) || r[key].some(v => !nonempty(v))) fail(`${key} 须为文字数组`)
    }
    if (!r.safetyNotes?.length) fail('缺少安全提示')
    if (!r.source || !['original-draft','repository','authorized'].includes(r.source.kind) || !nonempty(r.source.reference) || !nonempty(r.source.license)) fail('来源与许可记录缺失')
    if (r.source?.kind === 'repository' && !/^[0-9a-f]{40}$/i.test(r.source.commit ?? '')) fail('仓库来源必须固定40位commit')
    if (r.requiresTrial !== undefined && typeof r.requiresTrial !== 'boolean') fail('requiresTrial须为布尔值')
    if (r.status === 'approved') {
      if (!nonempty(r.review?.reviewer) || !date(r.review?.reviewedAt) || !Array.isArray(r.review?.checks) || !checks.every(c=>r.review.checks.includes(c))) fail('approved 需完整人工审核记录')
      if (r.source?.license?.includes('待')) fail('approved 不得保留待确认许可')
    }
    if(r.status === 'editorial_reviewed' && (!r.review?.method || !Array.isArray(r.references) || !r.references.length)) fail('编辑校核状态需标明方法和来源对照')
  })
  return errors
}

export function checkRelease(data, count, evidence, batches) {
  const errors = validateRecipes(data)
  if (errors.length) return errors
  if (![50,100,150,200].includes(count)) return ['累计数量须为50/100/150/200']
  if (data.length !== count) errors.push(`累计数量应为${count}，实际${data.length}`)
  if (data.some(r => r.status !== 'approved')) errors.push('正式导出拒绝未审核菜谱')
  const n = count/50
  for (let b=0;b<n;b++) {
    const record = batches?.batches?.[b]
    if (record?.batch !== b+1 || record.size !== 50 || record.status !== 'approved' || !nonempty(record.approvedBy) || !date(record.approvedAt) || !nonempty(record.evidence)) errors.push(`第${b+1}批缺少负责人签字与证据路径`)
    const part = data.slice(b*50,(b+1)*50)
    categories.forEach((category,c) => { if (part.filter(r=>r.category===category).length !== quotas[b][c]) errors.push(`第${b+1}批${category}配额不符`) })
    const tested = part.filter(r=>Array.isArray(evidence) && evidence.some(e => e?.recipeId === r.id && e.revision === r.revision && e.result === 'pass' && nonempty(e.cook) && date(e.testedAt) && nonempty(e.notes)))
    if (b===0 && tested.length !== 50) errors.push('第一批50道必须逐道有实际试做通过记录')
    if (b>0 && tested.length < 10) errors.push(`第${b+1}批至少10道试做通过`)
    if (part.some(r=>r.requiresTrial && !tested.includes(r))) errors.push(`第${b+1}批必试做菜缺证据`)
  }
  return errors
}

async function main() {
  const [command, file, rawCount, evidenceFile] = process.argv.slice(2)
  if (!['validate','export'].includes(command) || !file) throw new Error('用法: recipes.mjs validate <file> 或 export <file> <50|100|150|200> <evidence>')
  const input = await readFile(file,'utf8')
  const data = JSON.parse(input)
  let errors = validateRecipes(data)
  if (command==='export') {
    if (!evidenceFile) throw new Error('正式导出需要实际试做证据文件')
    errors = checkRelease(data,Number(rawCount),JSON.parse(await readFile(evidenceFile,'utf8')),JSON.parse(await readFile('data/batches.json','utf8')))
  }
  if (errors.length) throw new Error(errors.join('\n'))
  if (command==='validate') { console.log(`结构校验通过：${data.length}道；审核通过${data.filter(r=>r.status==='approved').length}道。结构通过不代表试做审核。`); return }
  const out = resolve('work/import',`recipes-${rawCount}.json`)
  const report = out.replace('.json','.report.json')
  // 两个文件均存在检查，并使用独占创建，防止覆盖既有审核证据。
  for (const path of [out,report]) {
    try { await access(path); throw new Error(`目标已存在，拒绝覆盖：${path}`) }
    catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  await mkdir(resolve('work/import'),{recursive:true})
  const output = JSON.stringify(data,null,2)+'\n'
  await writeFile(out,output,{flag:'wx'})
  await writeFile(report,JSON.stringify({count:data.length,sha256:createHash('sha256').update(output).digest('hex'),inputSha256:createHash('sha256').update(input).digest('hex'),generatedAt:new Date().toISOString(),cloudImported:false},null,2)+'\n',{flag:'wx'})
  console.log(`仅本地导出：${out}；未上传云端`)
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main().catch(error=>{ console.error(error.message); process.exitCode=1 })
