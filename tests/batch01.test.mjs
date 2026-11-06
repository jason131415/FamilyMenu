import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { auditBatch } from '../scripts/batch01.mjs'
import { checkRelease } from '../scripts/recipes.mjs'
const read=async name=>JSON.parse(await readFile(new URL(`../data/batch-01/${name}.json`,import.meta.url),'utf8'))
const original=await read('recipes'), trials=await read('trial-records'), human=await read('human-review')
test('真实候选50道满足配额和引用结构，但不具备发布资格',()=>{
  assert.deepEqual(auditBatch(original,trials,human),[])
  const errors=checkRelease(original,50,trials,{})
  assert.ok(errors.some(e=>e.includes('未审核')))
  assert.ok(errors.some(e=>e.includes('试做')))
})
test('生抽的大豆或小麦在食材与菜谱同时漏标仍被检出',()=>{
  const data=structuredClone(original)
  const r=data.find(r=>r.ingredients.some(i=>i.key==='light_soy'))
  r.ingredients.find(i=>i.key==='light_soy').allergens=[]
  r.allergens=[]
  assert.ok(auditBatch(data,trials,human).some(e=>e.includes('缺过敏原')))
})
test('无法把未使用食材和不存在原料藏在步骤引用中',()=>{
  const data=structuredClone(original)
  data[0].ingredients.push({key:'test_oil',name:'测试油',amount:1,unit:'ml',allergens:[]})
  data[0].steps[0].ingredientKeys.push('not_in_recipe')
  const errors=auditBatch(data,trials,human)
  assert.ok(errors.some(e=>e.includes('未关联')))
  assert.ok(errors.some(e=>e.includes('不存在食材')))
})
test('仅填写通过状态不算有效试做，记录不可重复或错版本',()=>{
  const records=structuredClone(trials)
  records[0].result='pass'
  records[1].revision=999
  records.push(records[0])
  const errors=auditBatch(original,records,human)
  assert.ok(errors.some(e=>e.includes('缺姓名')))
  assert.ok(errors.some(e=>e.includes('缺实测')))
  assert.ok(errors.some(e=>e.includes('不对应')))
  assert.ok(errors.some(e=>e.includes('重复')))
})
test('菜谱人工签字必须与独立审核表相符，不能只改状态',()=>{
  const data=structuredClone(original)
  data[0].status='approved'
  data[0].source.license='TEST-ONLY'
  data[0].review={reviewer:'TEST',reviewedAt:'2026-11-06T00:00:00Z',checks:['structure','quantity','steps','safety','allergens','rights']}
  assert.ok(auditBatch(data,trials,human).some(e=>e.includes('独立人工审核记录不一致')))
})
