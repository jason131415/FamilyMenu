import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { validateRecipes, checkRelease, categories, quotas } from '../scripts/recipes.mjs'
const samples = JSON.parse(await readFile(new URL('../data/recipes.samples.json',import.meta.url),'utf8'))
test('待审样例结构可读，但正式导出拒绝',()=>{
  assert.deepEqual(validateRecipes(samples),[])
  assert.ok(checkRelease(samples,50,[],{}).some(e=>e.includes('未审核')))
})
test('拒绝负用量、缺步骤、重复菜名及未固定来源',()=>{
  const broken=structuredClone(samples)
  broken[0].ingredients[0].amount=-1
  broken[0].steps=[]
  broken[1].name=broken[0].name
  broken[1].source.kind='repository'
  assert.ok(validateRecipes(broken).length>=4)
})
test('不能仅修改approved状态伪装审核通过',()=>{
  const data=structuredClone(samples)
  data[0].status='approved'
  assert.ok(validateRecipes(data).some(e=>e.includes('人工审核')))
})
function fixture() {
  // 合成数据只验证门禁；不是生产菜谱或真实审核记录。
  const data=quotas[0].flatMap((count,c)=>Array.from({length:count},(_,i)=>{
    const r=structuredClone(samples[0]); r.id=`test-${c}-${i}`; r.name=r.id; r.category=categories[c]; r.status='approved'
    r.source.license='TEST-ONLY'; r.review={reviewer:'TEST',reviewedAt:'2026-11-06T00:00:00Z',checks:['structure','quantity','steps','safety','allergens','rights']}; return r
  }))
  const evidence=data.map(r=>({recipeId:r.id,revision:1,cook:'TEST',testedAt:'2026-11-06T00:00:00Z',result:'pass',notes:'synthetic fixture'}))
  const batches={batches:[{batch:1,size:50,status:'approved',approvedBy:'TEST',approvedAt:'2026-11-06T00:00:00Z',evidence:'TEST'}]}
  return {data,evidence,batches}
}
test('完整合成记录可过门禁；少一道试做或负责人签字则拒绝',()=>{
  const {data,evidence,batches}=fixture()
  assert.deepEqual(checkRelease(data,50,evidence,batches),[])
  assert.ok(checkRelease(data,50,evidence.slice(1),batches).some(e=>e.includes('试做')))
  assert.ok(checkRelease(data,50,evidence,{}).some(e=>e.includes('签字')))
})
test('试做旧版本不能通过新版，批次配额必须满足',()=>{
  const {data,evidence,batches}=fixture()
  data[0].revision=2
  data[1].category='主食类'
  const errors=checkRelease(data,50,evidence,batches)
  assert.ok(errors.some(e=>e.includes('试做')))
  assert.ok(errors.some(e=>e.includes('配额')))
})

test('实际目录按批次配额排布，id 连续，新增批次不与前批重名',async()=>{
  const catalog=JSON.parse(await readFile(new URL('../data/catalog/recipes.json',import.meta.url),'utf8'))
  assert.equal(catalog.length%50,0,'目录须按50道一批')
  const batchCount=catalog.length/50
  for(let b=0;b<batchCount;b++){
    const part=catalog.slice(b*50,(b+1)*50)
    assert.ok(part.every(r=>r.batch===b+1),`第${b+1}批 batch 字段不连续`)
    categories.forEach((category,c)=>{
      assert.equal(part.filter(r=>r.category===category).length,quotas[b][c],`第${b+1}批${category}配额不符`)
    })
  }
  const expectedId=i=>`fm-${String(i+1).padStart(3,'0')}`
  assert.deepEqual([...catalog.map(r=>r.id)].sort(),catalog.map((_,i)=>expectedId(i)),'id 须覆盖 fm-001 起的连续编号')
  assert.equal(new Set(catalog.map(r=>r.name)).size,catalog.length,'菜名不可重复')
  // 首批 50 道没有显式 spiceLevel，按原料判断（青椒不算辣）；第二批起逐道写死 0/1。
  assert.ok(catalog.every(r=>r.spiceLevel===undefined||r.spiceLevel===0||r.spiceLevel===1),'辣度只能是0或1')
  assert.ok(catalog.filter(r=>r.batch===2).every(r=>r.spiceLevel===0||r.spiceLevel===1),'第二批必须标明辣度')
})

test('第二批每道都有可下厨的完整度',async()=>{
  const catalog=JSON.parse(await readFile(new URL('../data/catalog/recipes.json',import.meta.url),'utf8'))
  const batch2=catalog.filter(r=>r.batch===2)
  assert.equal(batch2.length,50)
  for(const r of batch2){
    assert.ok(r.ingredients.length>=4,`${r.name} 食材不足4样`)
    assert.ok(r.steps.length>=4&&r.steps.length<=12,`${r.name} 步骤须在4–12步`)
    const used=new Set(r.steps.flatMap(s=>s.ingredientKeys||[]))
    r.ingredients.forEach(i=>assert.ok(used.has(i.key),`${r.name} 的${i.name}没写进任何步骤`))
    assert.ok(r.ingredients.some(i=>!['g','ml'].includes(i.unit)||i.amount>=80),`${r.name} 看不出主料`)
  }
})
