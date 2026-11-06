export interface Ingredient { key: string; name: string; amount: number; unit: string }
export interface Recipe {
  id: string; name: string; category: string; servings: number; minutes: number;
  ingredients: Ingredient[]; steps: { order: number; text: string }[];
  allergens: string[]; tips: string[]; safetyNotes: string[]; status: string;
}
