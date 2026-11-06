import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeMenuIds,shoppingIngredients,shoppingForMeals } from '../src/domain/menu.mjs'
import { defaultHousehold } from '../src/domain/household.mjs'
test('今日菜单过滤不存在菜谱并防止重复添加',()=>{
 assert.deepEqual(normalizeMenuIds(['a','a','missing',42,'b'],['a','b']),['a','b'])
 assert.deepEqual(normalizeMenuIds(null,['a']),[])
})
test('清单按食材和单位合并，饮用水不列作买菜项',()=>{
 const recipes=[{name:'菜A',servings:2,ingredients:[{key:'egg',name:'鸡蛋',amount:2,unit:'个'},{key:'water',name:'水',amount:200,unit:'ml'}]},{name:'菜B',servings:2,ingredients:[{key:'egg',name:'鸡蛋',amount:1,unit:'个'},{key:'egg',name:'蛋液',amount:30,unit:'g'}]}]
 const result=shoppingIngredients(recipes,{...defaultHousehold,adults:4})
 assert.equal(result.length,2)
 assert.equal(result.find(i=>i.unit==='个').amount,3)
 assert.equal(result.find(i=>i.unit==='g').amount,30)
 assert.deepEqual(result.find(i=>i.unit==='个').recipeNames,['菜A','菜B'])
})
test('同餐多道素菜分摊份量，全天合并按两餐相加而非再次分摊',()=>{
 const a={name:'青菜',category:'蔬菜类',servings:2,ingredients:[{key:'lettuce',name:'生菜',amount:200,unit:'g'}]}
 const b={name:'包菜',category:'蔬菜类',servings:2,ingredients:[{key:'cabbage',name:'包菜',amount:200,unit:'g'}]}
 const household={...defaultHousehold,adults:4}
 assert.equal(shoppingIngredients([a],household)[0].amount,400)
 assert.equal(shoppingIngredients([a,b],household).reduce((n,i)=>n+i.amount,0),400)
 assert.equal(shoppingForMeals([[a],[a]],household)[0].amount,800)
})
