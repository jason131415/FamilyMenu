import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { validateRecipes, categories, quotas, checkRelease } from './recipes.mjs'

const requiredAllergens = {
  egg:['鸡蛋'], firm_tofu:['大豆'], soft_tofu:['大豆'], tofu_skin:['大豆'],
  light_soy:['大豆','小麦'], dark_soy:['大豆','小麦'], noodle:['小麦'],
  bass:['鱼类'], fish_fillet:['鱼类'], shrimp:['甲壳类'], whole_shrimp:['甲壳类'],
}
const validDate = v => typeof v === 'string' && Number.isFinite(Date.parse(v))
const filled = v => typeof v === 'string' && v.trim().length > 0

// 本工具验证结构和记录一致性；不能验证真实下厨、口味、实际品牌过敏原和权利归属。
export function auditBatch(data, trials, human) {
  const errors = validateRecipes(data)
  if (errors.length) return errors
  if(data.length !== 50) errors.push('首批必须为50道')
  categories.forEach((c,i)=>{if(data.filter(r=>r.category===c).length!==quotas[0][i]) errors.push(`${c} 配额错误`)})
  for(const r of data) {
    const used = new Set()
    const available = new Set(r.ingredients.map(i=>i.key))
    const inferred = new Set()
    for(const i of r.ingredients) {
      for(const a of requiredAllergens[i.key] ?? []) {
        inferred.add(a)
        if(!Array.isArray(i.allergens) || !i.allergens.includes(a)) errors.push(`${r.id}: ${i.name} 缺过敏原${a}`)
      }
      if(!Array.isArray(i.allergens)) errors.push(`${r.id}: 食材${i.key} 缺过敏原字段`)
      else i.allergens.forEach(a=>inferred.add(a))
    }
    if([...inferred].some(a=>!r.allergens.includes(a)) || r.allergens.some(a=>!inferred.has(a))) errors.push(`${r.id}: 菜谱与食材过敏原不一致`)
    r.steps.forEach(s=>{
      if(!Array.isArray(s.ingredientKeys) || !s.ingredientKeys.length) errors.push(`${r.id}: 第${s.order}步缺食材引用`)
      else s.ingredientKeys.forEach(k=>{if(!available.has(k)) errors.push(`${r.id}: 步骤引用不存在食材${k}`); used.add(k)})
    })
    for(const k of available) if(!used.has(k)) errors.push(`${r.id}: 食材${k}未关联任何步骤`)
    if(r.batch!==1 || r.servings!==2 || r.requiresTrial!==true) errors.push(`${r.id}: 批次、基准份量或试做标记错误`)
  }
  for (const [name,records] of [['试做',trials],['人工审核',human]]) {
    if(!Array.isArray(records)) { errors.push(`${name}记录须为数组`); continue }
    const keys=new Set()
    for(const record of records) {
      const key=`${record?.recipeId}@${record?.revision}`
      if(keys.has(key)) errors.push(`${name}记录重复：${key}`)
      keys.add(key)
      if(!data.some(r=>r.id===record?.recipeId && r.revision===record?.revision)) errors.push(`${name}记录不对应当前菜谱版本：${key}`)
      if(!['pending','pass','fail'].includes(record?.result)) errors.push(`${name}状态无效：${key}`)
      if(record?.result==='pass') {
        const actor = name==='试做' ? record.cook : record.reviewer
        const at = name==='试做' ? record.testedAt : record.reviewedAt
        if(!filled(actor)||!validDate(at)||!filled(record.notes)) errors.push(`${name}通过记录缺姓名、时间或说明：${key}`)
        if(name==='试做' && (!(record.actualServings>0)||!(record.actualMinutes>0)||record.safetyObserved!==true)) errors.push(`试做通过缺实测份量、时间或安全观察：${key}`)
        if(name==='人工审核' && !['structure','quantity','steps','safety','allergens','rights'].every(c=>record.checks?.includes(c))) errors.push(`人工审核通过缺六项检查：${key}`)
      }
      if(record?.result==='pending' && (record.cook || record.testedAt || record.reviewer || record.reviewedAt)) errors.push(`${name}待填记录不应混入已完成签字：${key}`)
    }
    for(const r of data) if(!keys.has(`${r.id}@${r.revision}`)) errors.push(`${name}缺少待填或完成记录：${r.id}`)
  }
  if(Array.isArray(human)) for(const r of data.filter(r=>r.status==='approved')) {
    const record=human.find(e=>e?.recipeId===r.id && e.revision===r.revision)
    if(record?.result!=='pass' || record.reviewer!==r.review?.reviewer || record.reviewedAt!==r.review?.reviewedAt) errors.push(`${r.id}: approved 与独立人工审核记录不一致`)
  }
  return errors
}

function booklet(data) {
  const lines=['# 首批50道家常菜 · 试做审核稿','',
    '版本：2026-11-06。均为2人份候选配方，未经人工试做，不是已审核菜谱库。烹调时间、份量、口味均需实测；不直接扩大为多人份。',
    '', '使用方法：每次选一道，先核对原料和过敏原，再按步骤试做。记录实际人数、实际总时间、用量改动、火候/熟度观察、口味和失败点。未熟透继续加热，不为凑时间出锅。',
    '', '洗菜、汆烫、煮面和蒸锅设备用水按锅具需要另备，不作为入口配方份量；汤汁及炖煮用水已列量，实际补水应记录。',
    '', '生抽/老抽按通常含大豆、小麦保守标注，实际以包装为准；“未列常见过敏原”不代表无过敏风险。详见 [安全依据](food-safety-basis.md)。',
    '', '本稿为新编写候选，不含第三方菜谱复制或图片；内容对外许可仍待项目权利人确认。', '', '## 目录', '']
  for(const c of categories) lines.push(`- ${c}：${data.filter(r=>r.category===c).map(r=>`${r.id} ${r.name}`).join('、')}`)
  for(const r of data) {
    lines.push('',`## ${r.id} ${r.name}`,'',`${r.category} · 2人份 · 预计总时间${r.minutes}分钟 · revision ${r.revision} · 待人工审核/试做`,'',
      `过敏原：${r.allergens.join('、') || '未列常见过敏原，仍须核对具体配料'}。`,'', '### 食材与用量','',
      '| 食材 | 用量 |','| --- | --- |',...r.ingredients.map(i=>`| ${i.name} | ${i.amount} ${i.unit} |`),'','### 详细做法','',
      ...r.steps.map(s=>`${s.order}. ${s.text}`),'','### 提示与安全','',...r.tips.map(t=>`- ${t}`),...r.safetyNotes.map(t=>`- ${t}`),'',
      '### 试做记录（留空待实际填写）','',
      '试做人：________　日期：________　实际人数：________　实际总时间：________', '',
      '用量改动/实际补水：________', '', '熟度与安全观察：________', '', '口味、口感、失败点：________', '',
      '结论（通过/需修改/不收录）：________　人工审核人：________')
  }
  return lines.join('\n')+'\n'
}

async function main() {
  const dataFile='data/batch-01/recipes.json'
  const input=await readFile(dataFile,'utf8')
  const data=JSON.parse(input)
  const trials=JSON.parse(await readFile('data/batch-01/trial-records.json','utf8'))
  const human=JSON.parse(await readFile('data/batch-01/human-review.json','utf8'))
  const batches=JSON.parse(await readFile('data/batches.json','utf8'))
  const errors=auditBatch(data,trials,human)
  if(errors.length) throw new Error(errors.join('\n'))
  const releaseErrors=checkRelease(data,50,trials,batches)
  const report={schemaVersion:1,batch:1,generatedAt:new Date().toISOString(),recipeHashEncoding:'UTF-8 with LF line endings',recipeSha256:createHash('sha256').update(input.replace(/\r\n/g,'\n')).digest('hex'),count:data.length,
    categories:Object.fromEntries(categories.map(c=>[c,data.filter(r=>r.category===c).length])),automatedChecks:'pass',
    contentStatus:releaseErrors.length===0?'release_gate_passed':'candidate_only',humanReviewed:human.filter(r=>r.result==='pass').length,trialPassed:trials.filter(r=>r.result==='pass').length,
    approvedRecipes:data.filter(r=>r.status==='approved').length,releaseEligible:releaseErrors.length===0,releaseBlockers:releaseErrors,
    limitations:['不能证明真实试做或口味','不能证明实际调味品牌全部致敏物','不能替代权利确认或人工签字'],
    entries:data.map(r=>({id:r.id,name:r.name,revision:r.revision,automatedStructure:'pass',ingredientReferences:'pass',allergenConsistency:'pass',humanReview:human.find(e=>e.recipeId===r.id)?.result,trial:trials.find(e=>e.recipeId===r.id)?.result}))}
  if(process.argv.includes('--write')) {
    await writeFile('docs/batch-01-cookbook.md',booklet(data))
    await writeFile('data/batch-01/audit-report.json',JSON.stringify(report,null,2)+'\n')
  }
  console.log(JSON.stringify({count:report.count,categories:report.categories,automatedChecks:report.automatedChecks,humanReviewed:report.humanReviewed,trialPassed:report.trialPassed,approvedRecipes:report.approvedRecipes,releaseEligible:report.releaseEligible},null,2))
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main().catch(e=>{console.error(e.message);process.exitCode=1})
