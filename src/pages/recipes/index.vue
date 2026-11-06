<script setup lang="ts">
import { computed, ref } from 'vue'
import { demoRecipes } from '../../data/catalog'
const keyword = ref('')
const selectedId = ref('')
const filtered = computed(() => demoRecipes.filter(r => r.name.includes(keyword.value.trim()) || r.ingredients.some(i => i.name.includes(keyword.value.trim()))))
</script>
<template>
  <view class="page">
    <text class="eyebrow">厨房里的小帮手</text><text class="title">家常菜谱</text>
    <text class="subtitle">找一道菜，也可以搜家里已有的食材。</text>
    <input v-model="keyword" placeholder="搜索菜名或食材，如：鸡蛋" aria-label="搜索菜名或食材" />
    <view class="notice">3 道待审样例 · 正式目标 200 道</view>
    <view v-if="!filtered.length" class="card">还没有这道菜，换个菜名或食材试试。</view>
    <view v-for="recipe in filtered" :key="recipe.id" class="card">
      <text class="tag">{{ recipe.category }} · 待审核</text>
      <view class="name">{{ recipe.name }}</view><text class="muted">{{ recipe.minutes }} 分钟 / {{ recipe.servings }} 人份</text>
      <button class="secondary" @click="selectedId = selectedId === recipe.id ? '' : recipe.id">{{ selectedId === recipe.id ? '收起做法' : '查看食材与做法' }}</button>
      <view v-if="selectedId === recipe.id">
        <view class="section-title">食材与用量</view>
        <view v-for="item in recipe.ingredients" :key="item.key">{{ item.name }}　{{ item.amount }} {{ item.unit }}</view>
        <view class="section-title">一步步来</view>
        <view v-for="step in recipe.steps" :key="step.order" class="step">{{ step.order }}. {{ step.text }}</view>
        <view class="step">过敏原：{{ recipe.allergens.join('、') || '未标注常见过敏原，仍请核对配料' }}</view>
        <view v-for="tip in recipe.tips" :key="tip" class="muted">小提示：{{ tip }}</view>
        <view v-for="note in recipe.safetyNotes" :key="note" class="notice">{{ note }}</view>
      </view>
    </view>
  </view>
</template>
