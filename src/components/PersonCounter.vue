<script setup lang="ts">
defineProps<{ label:string; description?:string; value:number; min:number; max:number }>()
defineEmits<{ (event:'change',delta:number):void }>()
</script>
<template><view class="counter-row"><view class="counter-copy"><view class="counter-label">{{ label }}</view><view v-if="description" class="counter-description">{{ description }}</view></view><view class="counter-actions"><button class="counter-button" :aria-label="'减少' + label + '人数'" :disabled="value <= min" @click="$emit('change',-1)">−</button><text class="counter-value">{{ value }}</text><button class="counter-button" :aria-label="'增加' + label + '人数'" :disabled="value >= max" @click="$emit('change',1)">+</button></view></view></template>
<style scoped>
.counter-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px 0; }
.counter-row + .counter-row { border-top:1px solid #eee8df; }
.counter-copy { flex:1; min-width:0; }.counter-label { font-size:17px; font-weight:600; }.counter-description { font-size:12px; color:#8d8171; margin-top:3px; }
.counter-actions { display:flex; align-items:center; gap:10px; }.counter-button { width:44px; height:44px; min-height:44px; padding:0; border-radius:13px; background:#f8e9dd; color:#ad502d; font-size:24px; display:flex; align-items:center; justify-content:center; }.counter-button[disabled] { color:#c1b8ab; background:#f3f0ea; }.counter-value { width:24px; text-align:center; font-size:20px; font-weight:650; }
</style>
