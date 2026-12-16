import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createMealPlanner} from '../src/domain/meal-book.mjs'
import {mealRole} from '../src/domain/recommendation.mjs'
import {defaultHousehold} from '../src/domain/household.mjs'
import {normalizePreferences,isRecipeAllowed,blockedReasons,preferenceSignature} from '../src/domain/preferences.mjs'
import {shoppingForContexts} from '../src/domain/menu.mjs'
const catalog=JSON.parse(readFileSync(new URL('../data/catalog/recipes.json',import.meta.url),'utf8'))
function fixture(){
 const storage=new Map(),defaults={lunch:{...defaultHousehold},dinner:{...defaultHousehold}}
 let prefs=normalizePreferences(),date='2026-11-06T10:00:00'
 const open=()=>createMealPlanner({catalog,read:k=>structuredClone(storage.get(k)),write:(k,v)=>storage.set(k,structuredClone(v)),getDefaults:m=>defaults[m],getPreferences:()=>prefs,now:()=>new Date(date)})
 return {open,storage,defaults,setPrefs:p=>prefs=normalizePreferences({...prefs,...p}),nextDay:()=>date='2026-11-07T10:00:00',prefs:()=>prefs}
}
test('修改晚餐人数保留已确认午餐、午餐勾选；重开后分别记住两餐',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('lunch');p.confirm();p.toggleChecked('test-lunch');p.selectShoppingScope('day');p.toggleChecked('test-day')
 const lunch=structuredClone(p.state.lunch),checks=structuredClone(p.state.checked.lunch)
 p.updateHousehold('dinner',{adults:4});assert.deepEqual(p.state.lunch,lunch);assert.deepEqual(p.state.checked.lunch,checks);assert.deepEqual(p.state.checked.day,[])
 assert.equal(p.state.dinner.generatedIds.length,4);assert.equal(p.state.dinner.household.adults,4)
 const reloaded=f.open();reloaded.restore();assert.deepEqual(reloaded.state.lunch,lunch);assert.equal(reloaded.state.dinner.household.adults,4);assert.deepEqual(reloaded.state.checked.lunch,checks)
})
test('饭量只变当前餐用量；全天采购等于两餐各自计算之和',()=>{
 const f=fixture(),p=f.open();p.restore();const dinner=structuredClone(p.state.dinner),ids=[...p.state.lunch.generatedIds]
 p.updateHousehold('lunch',{appetite:1.2});assert.deepEqual(p.state.dinner,dinner);assert.deepEqual(p.state.lunch.generatedIds,ids)
 p.updateHousehold('dinner',{adults:4})
 const contexts=['lunch','dinner'].map(m=>({recipes:p.mealRecipes(m),household:p.state[m].household}))
 const day=shoppingForContexts(contexts),singles=contexts.flatMap(c=>shoppingForContexts([c]))
 for(const row of day)assert.equal(row.amount,singles.filter(s=>s.key===row.key&&s.unit===row.unit).reduce((sum,s)=>sum+s.amount,0))
})
test('V2迁移保留手动添加和确认；次日沿用两餐各自的默认人数',()=>{
 const f=fixture();f.storage.set('familymenu:plans:v2:2026-11-06',{activeMeal:'lunch',lunch:{generatedIds:['fm-001'],manualIds:['fm-003'],confirmed:true,people:3},dinner:{generatedIds:['fm-044'],manualIds:[],people:4}})
 const p=f.open();p.restore();assert.equal(p.state.lunch.confirmed,true);assert.deepEqual(p.state.lunch.manualIds,['fm-003']);assert.equal(p.state.lunch.household.adults,3);assert.equal(p.state.dinner.household.adults,4)
 f.defaults.lunch.adults=3;f.defaults.dinner.adults=5;f.nextDay();p.restore();assert.equal(p.state.lunch.household.adults,3);assert.equal(p.state.dinner.household.adults,5);assert.equal(p.state.lunch.confirmed,false)
})
test('过敏原同时核对原料和汇总，手动加菜不能绕过；已确认不安全菜单重搭配',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('lunch');p.addRecipe('fm-003');p.confirm();p.toggleChecked('old')
 f.setPrefs({excludedAllergens:['鸡蛋']});p.applyPreferences();assert.equal(p.state.lunch.confirmed,false);assert.equal(p.addRecipe('fm-003'),false);assert.deepEqual(p.state.checked.lunch,[])
 for(const meal of ['lunch','dinner'])assert.ok(p.mealRecipes(meal).every(r=>isRecipeAllowed(r,f.prefs())))
 const egg={...catalog.find(r=>r.id==='fm-003'),allergens:[]};assert.ok(blockedReasons(egg,f.prefs()).includes('鸡蛋'))
})
test('旧鸡肉和鱼忌口自动涵盖新食材，重开时替换旧菜单中的忌口菜',()=>{
 const f=fixture()
 const chickenKeys=['chicken_breast','chicken_leg','chicken_wing']
 const fishKeys=['bass','fish_fillet']
 const legacy={...f.prefs(),excludedIngredientKeys:[...fishKeys,...chickenKeys].sort()}
 f.setPrefs(legacy)
 const fish=catalog.find(r=>r.name==='红烧鱼')
 const chicken=catalog.find(r=>r.name==='姜葱捞鸡')
 const seed=f.open();seed.restore()
 const saved=f.storage.get('familymenu:plans:v3:2026-11-06')
 Object.assign(saved.lunch,{generatedIds:[fish.id],manualIds:[chicken.id],confirmed:true})
 saved.checked.lunch=['fish:g']
 saved.preferenceSignature=JSON.stringify(legacy)
 f.storage.set('familymenu:plans:v3:2026-11-06',saved)
 const reopened=f.open();reopened.restore()
 assert.ok(['fish','chicken','chicken_feet'].every(k=>f.prefs().excludedIngredientKeys.includes(k)))
 assert.deepEqual(blockedReasons(fish,legacy),['鲜鱼'])
 assert.deepEqual(blockedReasons(chicken,legacy),['带骨鸡块'])
 assert.equal(reopened.state.preferenceSignature,preferenceSignature(f.prefs()))
 assert.equal(reopened.state.lunch.confirmed,false)
 assert.deepEqual(reopened.state.checked.lunch,[])
 assert.equal(reopened.addRecipe(fish.id),false)
 assert.equal(reopened.addRecipe(chicken.id),false)
 for(const meal of ['lunch','dinner']){
  assert.ok(reopened.mealRecipes(meal).length)
  assert.ok(reopened.mealRecipes(meal).every(r=>isRecipeAllowed(r,legacy)))
 }
})
test('只改软硬偏好不打乱已定好安全菜单，未定菜单更新；冷启动也应用新偏好',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('lunch');p.confirm();const lunch=structuredClone(p.state.lunch),round=p.state.dinner.round
 f.setPrefs({preferSoft:false});p.applyPreferences();assert.deepEqual(p.state.lunch,lunch);assert.ok(p.state.dinner.round>round)
 f.setPrefs({preferSoft:true});const restored=f.open();restored.restore();assert.deepEqual(restored.state.lunch,lunch);assert.ok(restored.state.dinner.round>p.state.dinner.round)
})
test('所有原料都忌口时不放宽限制、不误确认空菜单，保存失败明确提示',()=>{
 const f=fixture();f.setPrefs({excludedIngredientKeys:[...new Set(catalog.flatMap(r=>r.ingredients.map(i=>i.key)))]})
 const p=f.open();p.restore();assert.equal(p.mealRecipes('lunch').length,0);p.confirm();assert.equal(p.state.lunch.confirmed,false);assert.ok(p.state.lunch.missingRoles.length)
 const broken=createMealPlanner({catalog,read:()=>undefined,write:()=>{throw Error('full')}});broken.restore();assert.ok(broken.state.saveError)
})
test('辣味只认显式标注，青椒不判辣，忌口食材仍是硬条件',()=>{
 const pepper=catalog.find(r=>r.ingredients.some(i=>i.key==='pepper'))
 assert.equal(isRecipeAllowed(pepper,normalizePreferences()),true)
 assert.equal(isRecipeAllowed({...pepper,spiceLevel:1},normalizePreferences()),false)
 assert.equal(isRecipeAllowed({...pepper,spiceLevel:1},normalizePreferences({maxSpice:1,preferSoft:false})),true)
 assert.equal(isRecipeAllowed(pepper,normalizePreferences({maxSpice:1,excludedIngredientKeys:['pork']})),false)
})
test('这道不做就是去掉，不偷偷补一道；差几道如实说，加回来缺口就消掉',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('dinner')
 const before=p.mealRecipes('dinner')
 const target=before.find(r=>mealRole(r)==='vegetable')
 assert.ok(target)
 assert.equal(p.removeRecipe(target.id),true)
 const after=p.mealRecipes('dinner')
 assert.equal(after.length,before.length-1,'删一道就少一道，不能被同类顶上来')
 assert.ok(!after.some(r=>r.id===target.id))
 assert.equal(after.filter(r=>mealRole(r)==='vegetable').length,0)
 assert.deepEqual(p.state.dinner.missingRoles,['vegetable'])
 assert.ok(p.state.notice.includes('少1道'),'要告诉用户比人数少了一道')
 // 重新加回来，缺口随之消失，不会一直挂着“少一道”
 assert.equal(p.addRecipe(target.id),true)
 assert.equal(p.mealRecipes('dinner').length,before.length)
 assert.deepEqual(p.state.dinner.missingRoles,[])
})
test('换一道才替换同类，和这道不做是两条路',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('dinner')
 const before=p.mealRecipes('dinner'),target=before.find(r=>mealRole(r)==='main')||before[0]
 assert.equal(p.changeDish(target.id),true)
 const after=p.mealRecipes('dinner')
 assert.equal(after.length,before.length,'换一道数量不变')
 assert.ok(!after.some(r=>r.id===target.id))
 assert.equal(after.filter(r=>mealRole(r)===mealRole(target)).length,before.filter(r=>mealRole(r)===mealRole(target)).length)
})

test('撤销换菜或去掉菜，恢复原菜单、确认和相关勾选，另一餐保持独立',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('dinner');p.toggleChecked('dinner-checked')
 p.selectMeal('lunch');p.confirm();p.toggleChecked('lunch-checked');p.selectShoppingScope('day');p.toggleChecked('day-checked')
 const lunch=structuredClone(p.state.lunch),dinner=structuredClone(p.state.dinner)
 const target=p.mealRecipes('lunch').find(r=>mealRole(r)==='main')
 for(const edit of [p.changeDish,p.removeRecipe]){
  assert.equal(edit(target.id),true)
  assert.equal(p.state.lunch.confirmed,false)
  assert.deepEqual(p.state.checked,{lunch:[],dinner:['dinner-checked'],day:[]})
  p.selectMeal('dinner')
  assert.equal(p.undoDishEdit(),false)
  p.selectMeal('lunch')
  assert.equal(p.undoDishEdit(),true)
  assert.deepEqual(p.state.lunch,lunch)
  assert.deepEqual(p.state.dinner,dinner)
  assert.deepEqual(p.state.checked,{lunch:['lunch-checked'],dinner:['dinner-checked'],day:['day-checked']})
  assert.equal(p.undoDishEdit(),false)
 }
 const reopened=f.open();reopened.restore()
 assert.deepEqual(reopened.state.lunch,lunch)
 assert.deepEqual(reopened.state.checked,p.state.checked)
})

test('撤销只保留最近一次单菜改动，重新勾选和更改忌口后不能回滚',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('lunch')
 const [first,second]=p.mealRecipes('lunch')
 p.removeRecipe(first.id)
 const priorNotice=p.state.notice
 const remaining=p.mealRecipes('lunch').map(r=>r.id)
 p.removeRecipe(second.id)
 assert.equal(p.undoDishEdit(),true)
 assert.deepEqual(p.mealRecipes('lunch').map(r=>r.id),remaining)
 assert.equal(p.state.notice,priorNotice)
 p.removeRecipe(second.id)
 const reopened=f.open();reopened.restore()
 assert.equal(reopened.undoDishEdit(),false)
 p.toggleChecked('new')
 assert.equal(p.undoDishEdit(),false)
 const last=p.mealRecipes('lunch')[0]
 p.removeRecipe(last.id)
 assert.equal(p.state.dishUndo.anchorId,null,'最后一道菜去掉后仍可撤销')
 f.setPrefs({excludedIngredientKeys:[last.ingredients[0].key]})
 assert.equal(p.undoDishEdit(),false)
 assert.ok(p.mealRecipes('lunch').every(r=>isRecipeAllowed(r,f.prefs())))
})

test('旧存档里残留的“少一道”按实际菜单重算，不会一直提示菜不够',()=>{
 const f=fixture(),seed=f.open();seed.restore()
 const saved=JSON.parse(JSON.stringify({activeMeal:'dinner',shoppingScope:'dinner',lunch:seed.state.lunch,dinner:seed.state.dinner}))
 saved.dinner.missingRoles=['vegetable','soup'] // 旧版本写死的残留
 f.storage.set('familymenu:plans:v3:2026-11-06',saved)
 const p=f.open();p.restore()
 assert.equal(p.mealRecipes('dinner').filter(r=>mealRole(r)==='vegetable').length,1)
 assert.deepEqual(p.state.dinner.missingRoles,[],'菜单齐了就该没有缺口')
 // 真的缺一道时才保留
 p.selectMeal('dinner')
 p.removeRecipe(p.mealRecipes('dinner').find(r=>mealRole(r)==='soup').id)
 assert.deepEqual(p.state.dinner.missingRoles,['soup'])
})
test('菜谱页选的能当场取消，反复加取消不留重复',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('lunch')
 const start=p.mealRecipes('lunch').length
 let pick=null
 for(const r of catalog)if(!p.state.lunch.generatedIds.includes(r.id)&&p.addRecipe(r.id)){pick=r;break}
 assert.ok(pick)
 assert.equal(p.mealRecipes('lunch').length,start+1)
 assert.ok(p.state.lunch.manualIds.includes(pick.id))
 assert.equal(p.addRecipe(pick.id),false,'同一道不能加两遍')
 p.removeRecipe(pick.id)
 assert.equal(p.mealRecipes('lunch').length,start,'取消后回到原来的道数')
 assert.ok(!p.state.lunch.manualIds.includes(pick.id))
 assert.ok(!p.state.lunch.generatedIds.includes(pick.id))
 assert.equal(p.removeRecipe(pick.id),true,'再删一次不报错')
 assert.equal(p.mealRecipes('lunch').length,start)
})
test('手动加到远超人数需要时，切人数不擅自删，可一键按人数重搭',()=>{
 const f=fixture(),p=f.open();p.restore();p.selectMeal('dinner')
 const startManual=p.state.dinner.manualIds.length,startAuto=p.state.dinner.generatedIds.length
 const added=catalog.slice(0,24).map(r=>r.id).filter(id=>p.addRecipe(id))
 assert.ok(added.length>=10,'至少要能加进十道')
 assert.equal(p.state.dinner.manualIds.length,startManual+added.length)
 assert.equal(p.mealRecipes('dinner').length,startAuto+startManual+added.length)
 p.updateHousehold('dinner',{adults:8})
 assert.equal(p.state.dinner.manualIds.length,startManual+added.length,'切人数不擅自删手动菜')
 assert.equal(p.state.dinner.generatedIds.length,6,'8人自动部分按3荤2素1汤补齐')
 assert.ok(p.state.notice.includes('重搭'),'要提示还能按人数恢复')
 const dropped=p.resetPlan()
 assert.equal(dropped,startManual+added.length)
 assert.equal(p.state.dinner.manualIds.length,0)
 assert.equal(p.mealRecipes('dinner').length,6)
 assert.ok(p.state.notice.includes('已清掉'))
 p.updateHousehold('dinner',{adults:2})
 assert.equal(p.mealRecipes('dinner').length,3,'2人回到一荤一素一汤')
})
