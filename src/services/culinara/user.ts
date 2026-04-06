import { request } from '@umijs/max';
import { CulinaraAPI } from './typings';

export async function queryUserList(params: CulinaraAPI.PaginatedParams) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.UserItem[]>>('/api/v1/users/', {
    method: 'GET',
    params: {
      ...params,
    },
  });
}

export async function updateUserStatus(userId: string, isActive: boolean) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.UserItem>>(`/api/v1/users/${userId}/status`, {
    method: 'PATCH',
    params: { is_active: isActive },
  });
}

export async function addUser(fields: any) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.UserItem>>('/api/v1/users/register', {
    method: 'POST',
    data: {
      ...fields,
    },
  });
}

export async function updateUser(userId: string, fields: any) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.UserItem>>(`/api/v1/users/${userId}`, {
    method: 'PATCH',
    data: fields,
  });
}

export async function deleteUser(userId: string) {
  return request<CulinaraAPI.ApiResponse<any>>(`/api/v1/users/${userId}`, {
    method: 'DELETE',
  });
}
