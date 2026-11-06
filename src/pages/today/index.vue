<script setup lang="ts">
import { demoRecipes } from '../../data/catalog'
function browse() { uni.switchTab({ url: '/pages/recipes/index' }) }
</script>
<template>
  <view class="page">
    <text class="eyebrow">FAMILY MENU · 好好吃饭</text>
    <text class="title">妈妈，今天
做啥菜？</text>
    <text class="subtitle">把每天的一餐，安排得轻松一点。</text>
    <view class="card hero">
      <text class="tag">一荤一素一汤 · 待开发</text>
      <view class="name">先从熟悉的家常味开始</view>
      <view class="subtitle">正式推荐会考虑家庭忌口、会做的菜和最近吃过的菜单。</view>
    </view>
    <view class="section-title">看看菜谱样例</view>
    <view v-for="recipe in demoRecipes" :key="recipe.id" class="card row">
      <view><view class="name">{{ recipe.name }}</view><text class="muted">{{ recipe.minutes }} 分钟 · {{ recipe.servings }} 人份</text></view>
      <text class="tag">待审核</text>
    </view>
    <button @click="browse">打开家常菜谱</button>
    <view class="notice">当前为基础工程演示，样例尚未试做审核，不生成正式推荐。</view>
  </view>
</template>
