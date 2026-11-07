<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>

<template>
  <view class="brand" :class="{ 'brand-compact': compact }">
    <view class="brand-lockup"><view class="brand-mark"><image src="/static/ui/pot-white.png" mode="aspectFit" /></view><text class="brand-name">妈妈今天做啥菜</text></view>
    <text class="brand-note">把日子过成家常</text>
  </view>
</template>

<style scoped>
.brand.brand-compact { margin-bottom: 8px; }
</style>
