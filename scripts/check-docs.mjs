import { readFile, access } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
const files=['README.md','AGENTS.md','THIRD_PARTY_NOTICES.md','LICENSE-STATUS.md','cloudbase/README.md','docs/PRD.md','docs/architecture.md','docs/data-model.md','docs/recipe-pipeline.md','docs/mvp-plan.md','docs/open-source.md','docs/repository.md','docs/validation.md','docs/food-safety-basis.md','docs/batch-01-review.md','docs/batch-01-cookbook.md','docs/current-status.md','docs/content-quality.md','docs/visual-assets.md','docs/recommendation.md']
const errors=[]
for (const file of files) {
  const text=await readFile(file,'utf8')
  if (text.trim().length < 60) errors.push(`${file} 内容不足`)
  for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|#)/.test(match[1])) continue
    try { await access(resolve(dirname(file),match[1].split('#')[0])) }
    catch { errors.push(`${file}: 链接不存在 ${match[1]}`) }
  }
}
const pages=JSON.parse(await readFile('src/pages.json','utf8'))
if (pages.tabBar.list.length!==4 || pages.tabBar.list.some(tab=>!pages.pages.some(page=>page.path===tab.pagePath))) errors.push('必须有四个有效主页面与tab')
for (const page of pages.pages) await access(`src/${page.path}.vue`)
const batches=JSON.parse(await readFile('data/batches.json','utf8'))
if(batches.batches.length!==4 || batches.batches.reduce((s,b)=>s+b.size,0)!==200) errors.push('批次目标必须为4×50')
if(errors.length) throw new Error(errors.join('\n'))
console.log(`文档检查通过：${files.length}个文件，本地Markdown链接、4个主入口与页面路由、200道批次总量。未核验外链可达性或人工验收。`)
