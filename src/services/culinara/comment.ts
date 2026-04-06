import { request } from '@umijs/max';
import { CulinaraAPI } from './typings';

export async function queryCommentList(params: CulinaraAPI.PaginatedParams) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.CommentItem[]>>('/api/v1/social/admin/comments', {
    method: 'GET',
    params: {
      ...params,
    },
  });
}

export async function addComment(fields: any) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.CommentItem>>('/api/v1/social/comments', {
    method: 'POST',
    data: {
      ...fields,
    },
  });
}

export async function updateComment(fields: any) {
  return request<CulinaraAPI.ApiResponse<CulinaraAPI.CommentItem>>(`/api/v1/social/comments/${fields.id}`, {
    method: 'PATCH',
    data: {
      text: fields.text,
    },
  });
}

export async function deleteComment(commentId: string) {
  return request<CulinaraAPI.ApiResponse<any>>(`/api/v1/social/comments/${commentId}`, {
    method: 'DELETE',
  });
}
