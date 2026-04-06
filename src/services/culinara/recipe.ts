import { request } from '@umijs/max';
import { CulinaraAPI } from './typings';

export async function queryRecipeList(params: CulinaraAPI.PaginatedParams) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.RecipeItem[]>>('/api/v1/recipes', {
    method: 'GET',
    params: {
      ...params,
      status_filter: params.status,
    },
  });
}

export async function updateRecipeStatus(recipeId: string, status: string) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.RecipeItem>>(`/api/v1/recipes/admin/${recipeId}/status`, {
    method: 'PATCH',
    params: { status },
  });
}

export async function addRecipe(fields: any) {
  const instructions = fields.instructions ? fields.instructions.map((i: any) => i.text || i) : [];
  const items = fields.items ? fields.items.map((i: any) => ({
    ingredient_name: i.ingredient_name,
    amount: Number(i.amount) || 0,
    unit: i.unit || 'gram'
  })) : [];

  const payload: any = {
    title: fields.title,
    description: fields.description || "",
    image_url: fields.image_url,
    difficulty: fields.difficulty,
    category: fields.category,
    diet_type: fields.diet_type,
    prep_time_minutes: Number(fields.prep_time_minutes) || 0,
    cook_time_minutes: Number(fields.cook_time_minutes) || 0,
    servings: Number(fields.servings) || 1,
    instructions,
    items,
  };
  if (fields.video_url) {
    payload.video_url = fields.video_url;
  }

  return request<CulinaraAPI.ApiResponse<CulinaraAPI.RecipeItem>>('/api/v1/recipes', {
    method: 'POST',
    data: payload,
  });
}

export async function updateRecipe(id: string, fields: any) {
  const instructions = fields.instructions ? fields.instructions.map((i: any) => i.text || i) : [];
  const items = fields.items ? fields.items.map((i: any) => ({
    ingredient_name: i.ingredient_name,
    amount: Number(i.amount),
    unit: i.unit
  })) : [];

  return request<CulinaraAPI.ApiResponse<CulinaraAPI.RecipeItem>>(`/api/v1/recipes/${id}`, {
    method: 'PUT',
    data: {
      title: fields.title,
      description: fields.description,
      image_url: fields.image_url,
      status: fields.status,
      difficulty: fields.difficulty,
      category: fields.category,
      diet_type: fields.diet_type,
      prep_time_minutes: Number(fields.prep_time_minutes) || 0,
      cook_time_minutes: Number(fields.cook_time_minutes) || 0,
      servings: Number(fields.servings) || 1,
      instructions,
      items,
      ...(fields.video_url ? { video_url: fields.video_url } : {})
    },
  });
}

export async function deleteRecipe(id: string) {
  return request<CulinaraAPI.ApiResponse<any>>(`/api/v1/recipes/${id}`, {
    method: 'DELETE',
  });
}
