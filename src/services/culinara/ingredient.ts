import { request } from '@umijs/max';
import { CulinaraAPI } from './typings';

export async function queryIngredientList(params: CulinaraAPI.PaginatedParams) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.IngredientItem[]>>('/api/v1/ingredients/', {
    method: 'GET',
    params: {
      ...params,
    },
  });
}

export async function addIngredient(fields: any) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.IngredientItem>>('/api/v1/ingredients/', {
    method: 'POST',
    data: {
      ...fields,
    },
  });
}

export async function updateIngredient(fields: any) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.IngredientItem>>(`/api/v1/ingredients/${fields.id}`, {
    method: 'PATCH',
    data: {
      ...fields,
    },
  });
}

export async function removeIngredient(id: string) {
  return request<CulinaraAPI.ApiResponse<any>>(`/api/v1/ingredients/${id}`, {
    method: 'DELETE',
  });
}
