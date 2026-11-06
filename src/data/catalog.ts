import catalog from '../../data/catalog/recipes.json'
import type { Recipe } from '../domain/recipe'
// 来源对照与编辑校核记录随目录保留；不冒充实际下厨试做。
export const recipes: Recipe[] = catalog
export const featuredRecipes = ['fm-001','fm-002','fm-003'].map(id=>recipes.find(r=>r.id===id)!).filter(Boolean)
