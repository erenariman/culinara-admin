export namespace CulinaraAPI {
  export type RecipeItem = {
    id: string;
    title: string;
    description: string;
    status: 'draft' | 'published' | 'archived';
    author_id: string;
    total_calories: number;
    image_url?: string;
    items: { ingredient_name: string; amount: number; unit: string }[];
    instructions: { step_number: number; text: string }[];
    difficulty?: string;
    category?: string;
    diet_type?: string;
    prep_time_minutes?: number;
    cook_time_minutes?: number;
    servings?: number;
    video_url?: string;
  };

  export type IngredientItem = {
    id: string;
    name: string;
    calories_per_100g: number;
    protein_per_100g: number;
    fat_per_100g: number;
    carbs_per_100g: number;
    density_g_ml: number;
    avg_weight_per_piece_g?: number;
  };

  export type UserItem = {
    id: string;
    username: string;
    email: string;
    is_active: boolean;
    is_superuser: boolean;
  };

  export type CommentItem = {
    id: string;
    user_id: string;
    recipe_id: string;
    text: string;
    created_at?: string;
  };

  export type PaginatedParams = {
    current?: number;
    pageSize?: number;
    [key: string]: any;
  };

  export type ApiResponse<T> = {
    data: T;
    success?: boolean;
    total?: number;
    errorCode?: string;
    errorMessage?: string;
  };
}
