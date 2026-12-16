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
test('肉禽鱼虾类菜按荤菜占位，第二批新食材不会被分进素菜',()=>{
 const categories=new Set(['猪牛羊肉类','鸡鸭类','鱼虾海鲜类'])
 const meatRecipes=recipes.filter(r=>categories.has(r.category))
 assert.ok(meatRecipes.length>=44)
 for(const recipe of meatRecipes)assert.equal(mealRole(recipe),'main',recipe.name)
 assert.equal(mealRole(recipes.find(r=>r.name==='肉末豆腐')),'main')
 const fish=recipes.find(r=>r.name==='红烧鱼')
 const tofu=recipes.find(r=>r.name==='肉末豆腐')
 const soup=recipes.find(r=>r.category==='汤羹类'&&r.minutes<=45)
 const menu=recommendMenu([fish,tofu,soup],{people:2})
 assert.deepEqual(menu.missingRoles,['vegetable'])
 assert.equal(menu.generatedIds.length,2)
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
 for(const [people,expected] of [[1,2],[2,3],[3,3],[4,4],[5,4],[6,6],[8,6],[9,7],[12,7]]){
  const result=recommendMenu(recipes,{seed:'family-size',people,seniors:1})
  assert.equal(result.generatedIds.length,expected)
  assert.equal(new Set(result.generatedIds).size,expected)
  const structure=menuStructure(people)
  for(const role of ['main','vegetable','soup'])assert.equal(result.generatedIds.filter(id=>mealRole(recipes.find(r=>r.id===id))===role).length,structure[role])
 }
})
test('连续换12套不会因另一餐占用一种汤而落入两汤来回循环',()=>{
 const original=recipes.filter(r=>r.batch===1)
 const lunch=recommendMenu(original,{seed:'2026-11-06',meal:'lunch',people:2})
 let current=[],shown=[]
 const soups=[]
 for(let round=0;round<12;round++){
  const next=recommendMenu(original,{seed:'2026-11-06',meal:'dinner',people:2,round,currentIds:current,shownIds:shown,otherMealIds:lunch.generatedIds})
  assert.equal(next.complete,true)
  current=next.generatedIds
  shown=JSON.parse(JSON.stringify(next.shownIds))
  soups.push(current.find(id=>mealRole(recipes.find(r=>r.id===id))==='soup'))
 }
 for(let start=0;start<12;start+=3)assert.equal(new Set(soups.slice(start,start+3)).size,3)
 for(let i=1;i<soups.length;i++)assert.notEqual(soups[i],soups[i-1])
})
test('轮换不会为了凑第三种而放宽45分钟范围、过敏原或人工保留项',()=>{
 let current=[],shown=[]
 for(let round=0;round<8;round++){
  const next=recommendMenu(recipes.filter(r=>r.batch===1),{seed:'constrained',round,manualIds:['fm-047'],excludedAllergens:['鸡蛋'],shownIds:shown,currentIds:current})
  assert.ok(next.missingRoles.includes('soup'))
  assert.deepEqual(next.manualIds,['fm-047'])
  assert.ok(next.generatedIds.every(id=>{const r=recipes.find(r=>r.id===id);return r.minutes<=45&&!r.allergens.includes('鸡蛋')&&id!=='fm-047'}))
  current=next.generatedIds;shown=next.shownIds
 }
})
test('多人同类菜候选数不整除时，尾部未出现的候选仍必须被轮到',()=>{
 const mains=recipes.filter(r=>mealRole(r)==='main'&&r.minutes<=45).slice(0,3)
 const vegetables=recipes.filter(r=>mealRole(r)==='vegetable').slice(0,3)
 const soups=recipes.filter(r=>mealRole(r)==='soup'&&r.minutes<=45)
 const catalog=[...mains,...vegetables,...soups]
 let current=[],shown=[]
 const observed=new Set()
 for(let round=0;round<2;round++){
  const next=recommendMenu(catalog,{people:6,round,currentIds:current,shownIds:shown})
  assert.equal(next.complete,true)
  next.generatedIds.filter(id=>mains.some(r=>r.id===id)).forEach(id=>observed.add(id))
  current=next.generatedIds;shown=next.shownIds
 }
 assert.equal(observed.size,3)
})

test('扩充后10种快手汤先轮完再重复，忌口仍为硬限制',()=>{
 const pool=recipes.filter(r=>mealRole(r)==='soup'&&r.minutes<=45)
 assert.equal(pool.length,10)
 let current=[],shown=[];const sequence=[]
 const other=recommendMenu(recipes,{meal:'lunch',seed:'expanded'}).generatedIds
 for(let round=0;round<30;round++){
  const result=recommendMenu(recipes,{seed:'expanded',meal:'dinner',round,currentIds:current,shownIds:shown,otherMealIds:other,maxSpice:0})
  assert.equal(result.complete,true);current=result.generatedIds;shown=result.shownIds
  sequence.push(current.find(id=>pool.some(r=>r.id===id)))
 }
 for(let offset=0;offset<30;offset+=10)assert.equal(new Set(sequence.slice(offset,offset+10)).size,10)
 for(let i=1;i<sequence.length;i++)assert.notEqual(sequence[i],sequence[i-1])
 const blocked=recommendMenu(recipes,{excludedAllergens:['鸡蛋','大豆','甲壳类']})
 assert.equal(blocked.complete,true)
 assert.ok(blocked.generatedIds.every(id=>!recipes.find(r=>r.id===id).allergens.some(a=>['鸡蛋','大豆','甲壳类'].includes(a))))
})
