import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { validateRecipes } from './recipes.mjs'
const raw=await readFile('data/catalog/recipes.json','utf8')
const recipes=JSON.parse(raw), report=JSON.parse(await readFile('data/catalog/source-review.json','utf8'))
const errors=validateRecipes(recipes)
if(recipes.length<50 || recipes.length!==report.recipeCount || report.entries.length!==recipes.length || new Set(report.entries.map(e=>e.recipeId)).size!==recipes.length) errors.push('目录数量、来源记录数量或唯一性不符')
if(createHash('sha256').update(raw.replace(/\r\n/g,'\n')).digest('hex')!==report.recipeSha256Lf) errors.push('目录与来源报告哈希不符')
for(const r of recipes) {
 const evidence=report.entries.find(e=>e.recipeId===r.id && e.revision===r.revision)
 if(!evidence || !evidence.editorialNotes || !evidence.references?.length || r.status!=='editorial_reviewed') errors.push(`${r.id} 缺编辑校核记录`)
 if(r.review.trialPerformed!==false || evidence?.actualCookTestPerformed!==false) errors.push(`${r.id} 不可冒充实际试做`)
 for(const ref of r.references || []) {
  if(!ref.url.includes(report.referenceCommit) || !evidence?.references.includes(ref.url) || !report.references.some(v=>v.url===ref.url&&/^[a-f0-9]{64}$/.test(v.sha256))) errors.push(`${r.id} 来源版本或引用不一致`)
 }
 if([...r.steps.map(s=>s.text),...r.tips,...r.safetyNotes].some(t=>/审核|试做|试作|候选|修订/.test(t))) errors.push(`${r.id} 使用说明残留内部流程文案`)
 const used=new Set(r.steps.flatMap(s=>s.ingredientKeys||[])),keys=r.ingredients.map(i=>i.key)
 if(keys.some(k=>!used.has(k))||[...used].some(k=>!keys.includes(k)))errors.push(`${r.id} 步骤食材对应不完整`)
 if(r.ingredients.flatMap(i=>i.allergens||[]).some(a=>!r.allergens.includes(a)))errors.push(`${r.id} 缺过敏原汇总`)
}
if(errors.length) throw new Error(errors.join('\n'))
console.log(`常用目录通过：${recipes.length}道及对应AI编辑和来源对照；不要求逐道人工试做，未冒充试做证据。`)
if(process.argv.includes('--export')) {
 await mkdir('work/import',{recursive:true})
 const output=`work/import/catalog-${recipes.length}-${report.recipeSha256Lf.slice(0,8)}.json`
 await writeFile(output,JSON.stringify(recipes,null,2)+'\n',{flag:'wx'})
 console.log(`已离线导出来源校核目录：${output}；未上传云端。`)
}
