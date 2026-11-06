import type { Recipe } from './recipe'
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export const seasonalKeys: string[]
export function monthSeason(month: number): Season
export const seasonLabels: Record<Season, string>
export function seasonMonths(month: number): number[]
export function recipeSeason(recipe: Recipe, month?: number): { kind: 'in' | 'off' | 'all'; inSeason: string[]; offSeason: string[] }
export function seasonNote(recipe: Recipe, month?: number): string
