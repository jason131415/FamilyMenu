import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {recommendMenu,mealRole,defaultMeal,menuStructure} from '../src/domain/recommendation.mjs'
const recipes=JSON.parse(await readFile(new URL('../data/catalog/recipes.json',import.meta.url),'utf8'))
test('默认2人打开即有两菜一汤，菜谱已校核且没有重复',()=>{
 const result=recommendMenu(recipes,{seed:'2026-11-06',meal:'lunch'})
 assert.equal(result.complete,true)
 assert.equal(new Set(result.generatedIds).size,3)
 assert.deepEqual(result.generatedIds.map(id=>mealRole(recipes.find(r=>r.id===id))),['main','vegetable','soup'])
 assert.ok(result.generatedIds.every(id=>recipes.find(r=>r.id===id).minutes<=45))
})
test('同一天午晚餐尽量不同，换一套确实更换系统搭配',()=>{
 const lunch=recommendMenu(recipes,{seed:'day',meal:'lunch'})
 const dinner=recommendMenu(recipes,{seed:'day',meal:'dinner',otherMealIds:lunch.generatedIds})
 assert.ok(dinner.generatedIds.every(id=>!lunch.generatedIds.includes(id)))
 const changed=recommendMenu(recipes,{seed:'day',meal:'dinner',round:1,currentIds:dinner.generatedIds,otherMealIds:lunch.generatedIds})
 assert.ok(changed.generatedIds.every(id=>!dinner.generatedIds.includes(id)))
})
test('手动加入的菜保留，系统重搭配时不重复推荐这道菜',()=>{
 const result=recommendMenu(recipes,{seed:'day',round:2,manualIds:['fm-001']})
 assert.deepEqual(result.manualIds,['fm-001'])
 assert.ok(!result.generatedIds.includes('fm-001'))
})
test('明确的忌口条件不会为了凑齐菜单被放宽，缺项如实返回',()=>{
 const allKeys=[...new Set(recipes.flatMap(r=>r.ingredients.map(i=>i.key)))]
 const result=recommendMenu(recipes,{excludedIngredientKeys:allKeys})
 assert.equal(result.complete,false)
 assert.equal(result.generatedIds.length,0)
 assert.equal(result.missingRoles.length,3)
})
test('默认按当前时段展示午餐或晚餐，无需先做选择',()=>{
 assert.equal(defaultMeal(9),'lunch')
 assert.equal(defaultMeal(13),'lunch')
 assert.equal(defaultMeal(18),'dinner')
})
test('搭配会避开一餐里番茄或豆腐连续重复，而非只拼三个分类',()=>{
 const result=recommendMenu(recipes,{seed:'2026-11-06',meal:'lunch'})
 for(const key of ['tomato','firm_tofu','soft_tofu','egg','potato']) {
  assert.ok(result.generatedIds.map(id=>recipes.find(r=>r.id===id)).filter(r=>r.ingredients.some(i=>i.key===key)).length<=1)
 }
})
test('人数决定菜数：1人两菜、2至3人两菜一汤、4至5人三菜一汤，继续随人数增加',()=>{
 for(const [people,expected] of [[1,2],[2,3],[3,3],[4,4],[5,4],[6,5],[8,5],[9,6],[12,6]]){
  const result=recommendMenu(recipes,{seed:'family-size',people,seniors:1})
  assert.equal(result.generatedIds.length,expected)
  assert.equal(new Set(result.generatedIds).size,expected)
  const structure=menuStructure(people)
  for(const role of ['main','vegetable','soup'])assert.equal(result.generatedIds.filter(id=>mealRole(recipes.find(r=>r.id===id))===role).length,structure[role])
 }
})
