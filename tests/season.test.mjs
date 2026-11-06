import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {monthSeason,seasonLabels,recipeSeason,seasonNote} from '../src/domain/season.mjs'
import {recommendMenu,mealRole,menuStructure} from '../src/domain/recommendation.mjs'
const recipes=JSON.parse(await readFile(new URL('../data/catalog/recipes.json',import.meta.url),'utf8'))
const find=name=>recipes.find(r=>r.name===name)

test('月份归到四季，12月和1月都算冬天',()=>{
 assert.deepEqual([1,2,3,4,5,6,7,8,9,10,11,12].map(monthSeason),['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'])
 assert.equal(seasonLabels.winter,'冬')
})

test('黄瓜夏天当季、冬天反季，菜的判断跟着主料走',()=>{
 const dish=find('黄瓜炒鸡蛋')
 assert.equal(recipeSeason(dish,7).kind,'in')
 assert.equal(recipeSeason(dish,1).kind,'off')
 assert.deepEqual(recipeSeason(dish,1).offSeason,['黄瓜'])
 assert.ok(seasonNote(dish,1).includes('不是时候'))
})

test('常年有大棚货的番茄青椒不按反季处理，家常菜不会被整年挡掉',()=>{
 for(const name of ['番茄炒鸡蛋','青椒肉丝']){
  const dish=find(name)
  assert.ok(dish,`缺少${name}`)
  for(const month of [1,4,7,10])assert.notEqual(recipeSeason(dish,month).kind,'off',`${name}在${month}月被误判为反季`)
 }
})

test('反季菜不进自动推荐，但当月菜足够时菜单仍完整',()=>{
 for(const month of [1,4,7,10]){
  const result=recommendMenu(recipes,{seed:`2026-11-06-${month}`,month,people:4})
  assert.equal(result.complete,true,`${month}月推荐不完整`)
  for(const id of result.generatedIds){
   const dish=recipes.find(r=>r.id===id)
   assert.notEqual(recipeSeason(dish,month).kind,'off',`${month}月推荐了反季的${dish.name}`)
  }
 }
})

test('不传月份时保持旧行为，反季菜也能被推荐',()=>{
 const result=recommendMenu(recipes,{seed:'2026-11-06',people:4})
 assert.equal(result.complete,true)
})

test('任何月份每个菜类都还有足够候选，不能因季节把某一类清空',()=>{
 for(let month=1;month<=12;month++){
  const ok=recipes.filter(r=>['editorial_reviewed','approved'].includes(r.status)&&r.minutes<=45&&recipeSeason(r,month).kind!=='off')
  const structure=menuStructure(12)
  for(const [role,needed] of Object.entries(structure)){
   const pool=ok.filter(r=>mealRole(r)===role).length
   assert.ok(pool>=needed+3,`${month}月${role}只剩${pool}道，离${needed}道太近`)
  }
 }
})
