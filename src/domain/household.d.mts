export interface Household { adults: number; children: number; seniors: number; males: number; females: number; appetite: number }
export const defaultHousehold: Household
export function normalizeHousehold(input?: unknown): Household
export function householdTotal(profile: Household): number
export function targetServings(profile: Household, role?: 'main'|'vegetable'|'soup'|'staple'|'dish'): number
export function ingredientAmount(amount: number, unit: string, baseServings: number, profile: Household, role?: string): number
export function scaledStep(text: string, baseServings: number, profile: Household, role?: string): string
