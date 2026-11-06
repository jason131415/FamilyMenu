import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeHousehold, householdTotal, ingredientAmount, scaledStep } from '../src/domain/household.mjs'
test('年龄分组人数相加，性别信息不重复计入人数',()=>{
 const p=normalizeHousehold({adults:2,children:1,seniors:1,males:2,females:2,appetite:1})
 assert.equal(householdTotal(p),4)
 assert.equal(ingredientAmount(200,'g',2,p),400)
})
test('儿童或老人不被擅自按性别或年龄折算食量',()=>{
 const p=normalizeHousehold({adults:0,children:1,seniors:1,males:0,females:2,appetite:1})
 assert.equal(ingredientAmount(300,'g',2,p),300)
 assert.equal(ingredientAmount(300,'g',2,{...p,males:2,females:0}),300)
})
test('份量选择影响用量，鸡蛋等按整份向上取整',()=>{
 const p=normalizeHousehold({adults:3,appetite:.8})
 assert.equal(ingredientAmount(200,'g',2,p),240)
 assert.equal(ingredientAmount(3,'个',2,p),4)
})
test('损坏的本地设置不能造成负人数、超上限或重复性别计数',()=>{
 for(const input of [null,[],{adults:-1,children:NaN},{adults:99,children:9,seniors:4,males:20,females:20}]){
  const p=normalizeHousehold(input),total=householdTotal(p)
  assert.ok(total>=1 && total<=12)
  assert.ok(p.males+p.females<=total)
 }
})
test('步骤中的分次用量同步调整，但温度、切片厚度和分钟不放大',()=>{
 const p=normalizeHousehold({adults:4,appetite:1})
 assert.equal(scaledStep('切2厘米块，放10 ml油和2 g盐，炒3分钟，中心74℃。',2,p),'切2厘米块，放20 ml油和4 g盐，炒3分钟，中心74℃。')
})
test('多人多菜时，食材表与步骤可按同类菜数分摊，保持总量合理',()=>{
 const p=normalizeHousehold({adults:4,appetite:1})
 assert.equal(ingredientAmount(400,'g',2,p,2),400)
 assert.equal(scaledStep('加10 ml油，炒3分钟。',2,p,2),'加10 ml油，炒3分钟。')
})
