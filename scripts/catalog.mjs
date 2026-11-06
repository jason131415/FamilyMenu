import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { validateRecipes } from './recipes.mjs'
const raw=await readFile('data/catalog/recipes.json','utf8')
const recipes=JSON.parse(raw), report=JSON.parse(await readFile('data/catalog/source-review.json','utf8'))
const errors=validateRecipes(recipes)
if(recipes.length!==50 || report.entries.length!==50) errors.push('当前目录须为50道及50条来源核对记录')
if(createHash('sha256').update(raw.replace(/\r\n/g,'\n')).digest('hex')!==report.recipeSha256Lf) errors.push('目录与来源报告哈希不符')
for(const r of recipes) {
 const evidence=report.entries.find(e=>e.recipeId===r.id && e.revision===r.revision)
 if(!evidence || !evidence.editorialNotes || !evidence.references?.length || r.status!=='editorial_reviewed') errors.push(`${r.id} 缺编辑校核记录`)
 if(r.review.trialPerformed!==false || evidence?.actualCookTestPerformed!==false) errors.push(`${r.id} 不可冒充实际试做`)
 for(const ref of r.references || []) {
  if(!ref.url.includes(report.referenceCommit) || !evidence?.references.includes(ref.url)) errors.push(`${r.id} 来源版本或引用不一致`)
 }
 if([...r.steps.map(s=>s.text),...r.tips,...r.safetyNotes].some(t=>/审核|试做|试作|候选|修订/.test(t))) errors.push(`${r.id} 使用说明残留内部流程文案`)
}
if(errors.length) throw new Error(errors.join('\n'))
console.log('常用目录通过：50道，50条AI编辑及来源对照；不要求逐道人工试做，未冒充试做证据。')
if(process.argv.includes('--export')) {
 await mkdir('work/import',{recursive:true})
 await writeFile('work/import/catalog-50.json',JSON.stringify(recipes,null,2)+'\n',{flag:'wx'})
 console.log('已离线导出来源校核目录：work/import/catalog-50.json；未上传云端。')
}
