<script setup lang="ts">
import type { Recipe } from '../domain/recipe'
import {useTodayMenu} from '../services/menu'
defineProps<{ recipe: Recipe; showAdd?:boolean; showRemove?:boolean; selected?:boolean; compact?:boolean; mealRole?:string }>()
defineEmits<{ (event: 'open'): void; (event:'add'):void; (event:'remove'):void }>()
const {total,seasonOf}=useTodayMenu()
const seasonTag=(recipe:Recipe)=>{const s=seasonOf(recipe);if(s.kind==='off')return 'off';return s.kind==='in'?'in':''}
const art: Record<string, string> = { 'fm-001': 'egg', 'fm-002': 'lettuce', 'fm-003': 'soup' }
const categoryArt: Record<string,string> = { '猪牛羊肉类':'meat','鸡鸭类':'chicken','鱼虾海鲜类':'fish','蔬菜类':'lettuce','鸡蛋豆制品':'tofu','汤羹类':'soup','主食类':'rice' }
</script>
<template>
  <view class="recipe-row" :class="{compact,picked:selected}"><button class="recipe-open" :aria-label="'查看' + recipe.name + '做法'" @click="$emit('open')">
    <image class="dish-art" :src="'/static/ui/dish-' + (art[recipe.id] || categoryArt[recipe.category] || 'rice') + '.png'" mode="aspectFit" />
    <view class="recipe-row-copy">
      <view class="recipe-title-line">
        <view class="recipe-row-title">{{ recipe.name }}</view>
        <text v-if="compact" class="row-detail">看做法 ›</text>
      </view>
      <view class="recipe-row-meta"><template v-if="mealRole">{{ mealRole }} <text class="meta-dot">·</text> <text class="recipe-time">约 {{ recipe.minutes }} 分钟</text></template><template v-else>{{ recipe.minutes }} 分钟 <text class="meta-dot">·</text> 按 {{ total }} 人准备</template><text v-if="seasonTag(recipe)==='off'" class="season-tag off">反季</text><text v-else-if="seasonTag(recipe)==='in'&&!compact" class="season-tag">当季</text><text v-if="recipe.minutes>45" class="slow-tag">慢炖 · 手动加</text></view>
    </view>
    <text v-if="!compact" class="row-arrow">›</text>
  </button><button v-if="showAdd" class="recipe-select" :class="{selected}" :aria-label="selected ? '把' + recipe.name + '从今日菜单去掉' : '将' + recipe.name + '加入今日菜单'" @click="selected ? $emit('remove') : $emit('add')">{{ selected ? '✓' : '+' }}</button><button v-if="showRemove" class="recipe-remove" :aria-label="'从今日菜单移除'+recipe.name" @click="$emit('remove')">×</button></view>
</template>
<style scoped>
.recipe-row { width: 100%; display: flex; align-items: center; text-align: left; gap: 8px; padding: 12px; background: #fff; border: 1px solid #eee8df; border-radius: 19px; margin-top: 11px; }
.recipe-open { flex:1; min-width:0; display:flex; align-items:center; gap:12px; background:transparent; padding:0; text-align:left; }
.recipe-select,.recipe-remove { width:44px; min-width:44px; height:44px; padding:0; border-radius:13px; background:#fae8db; color:#b4512f; display:flex; align-items:center; justify-content:center; font-size:25px; }.recipe-select.selected { background:#edf1e3; color:#758557; }.recipe-select.selected:active { background:#e0e8d2; }.recipe-row.picked { background:#fbfdf6; border-color:#e3e9d2; }.recipe-remove { background:#f4efe8; color:#a18a72; font-size:23px; }
.dish-art { width: 69px; height: 69px; flex-shrink: 0; border-radius: 14px; }
.recipe-row-copy { flex: 1; min-width: 0; }
.recipe-row-title { font-size: 18px; font-weight: 650; line-height: 1.5; }
.recipe-row-meta { font-size: 13px; color: #82796f; margin-top: 5px; }
.meta-dot { padding: 0 6px; color: #c1b6a7; }
.slow-tag { margin-left: 8px; padding: 2px 7px; border-radius: 6px; background: #f6ece0; color: #a0673c; font-size: 12px; }
.season-tag { margin-left: 8px; padding: 2px 7px; border-radius: 6px; background: #eaf0e2; color: #63764a; font-size: 12px; }
.season-tag.off { background: #f1ece6; color: #8d8171; }
.row-arrow { font-size: 25px; color: #b6a38e; padding-right: 6px; font-weight: 400; }
.recipe-row.compact { margin:0; border:0; border-radius:0; padding:10px 0 5px; background:transparent; }
.compact .dish-art { width:var(--menu-dish-icon, 60px); height:var(--menu-dish-icon, 60px); }
.compact .recipe-title-line { display:flex; align-items:baseline; justify-content:space-between; gap:8px; }
.compact .recipe-row-title { min-width:0; font-size:20px; overflow-wrap:anywhere; }
.compact .recipe-row-meta { font-size:14px; }
.compact .recipe-open { min-height:var(--menu-dish-icon, 60px); gap:var(--menu-dish-gap, 12px); }
.recipe-time { white-space:nowrap; }
.row-detail { flex-shrink:0; color:#754927; font-size:15px; font-weight:650; white-space:nowrap; }
</style>
