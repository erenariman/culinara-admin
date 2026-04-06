import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  type ActionType,
  DrawerForm,
  type ProColumns,
  ProFormDigit,
  ProFormGroup,
  ProFormList,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { Button, message, Popconfirm, Tag, Tooltip } from 'antd';
import React, { useRef, useState } from 'react';
import {
  addRecipe,
  deleteRecipe,
  queryRecipeList,
  updateRecipe,
  updateRecipeStatus,
} from '@/services/culinara/recipe';
import type { CulinaraAPI } from '@/services/culinara/typings';

const RecipeList: React.FC = () => {
  const actionRef = useRef<ActionType>(undefined);
  const [createModalVisible, handleModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<CulinaraAPI.RecipeItem>();
  const formRef = useRef<any>(undefined);

  const handleStatusChange = async (
    record: CulinaraAPI.RecipeItem,
    newStatus: string,
  ) => {
    try {
      await updateRecipeStatus(record.id, newStatus);
      message.success(`Recipe ${newStatus} successfully`);
      actionRef.current?.reload();
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Failed to update status';
      message.error(errorMsg);
    }
  };

  const handleDelete = async (recipeId: string) => {
    try {
      await deleteRecipe(recipeId);
      message.success('Recipe deleted successfully');
      actionRef.current?.reload();
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || 'Failed to delete recipe';
      message.error(errorMsg);
    }
  };

  const handleAddOrUpdate = async (fields: any) => {
    const hide = message.loading('Processing...');
    try {
      if (currentRow) {
        await updateRecipe(currentRow.id, fields);
        message.success('Updated successfully');
      } else {
        await addRecipe(fields);
        message.success('Added successfully');
      }
      hide();
      handleModalVisible(false);
      setCurrentRow(undefined);
      actionRef.current?.reload();
      return true;
    } catch (error: any) {
      hide();
      console.error('Operation Error:', error);
      let errorMsg = 'Operation failed, please try again!';
      if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }
      message.error(errorMsg);
      return false;
    }
  };

  const columns: ProColumns<CulinaraAPI.RecipeItem>[] = [
    {
      title: 'Image',
      dataIndex: 'image_url',
      search: false,
      render: (_, record) => (
        <img
          src={record.image_url || 'https://placehold.co/50'}
          alt="recipe"
          style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4 }}
        />
      ),
      width: 70,
    },
    {
      title: 'Title',
      dataIndex: 'title',
      copyable: true,
      width: 200,
      render: (dom: React.ReactNode, entity: CulinaraAPI.RecipeItem) => (
        <a
          onClick={() => {
            setCurrentRow(entity);
            handleModalVisible(true);
            setTimeout(() => {
              formRef.current?.setFieldsValue({
                ...entity,
                instructions: entity.instructions?.map((i: any) => ({
                  text: i.text,
                })) || [{ text: '' }],
              });
            }, 0);
          }}
        >
          {dom}
        </a>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      ellipsis: true,
      search: false,
      width: 200,
    },
    {
      title: 'Ingredients',
      dataIndex: 'items',
      search: false,
      render: (_, record) => (
        <>
          {record.items?.slice(0, 3).map((item, index) => (
            <Tag key={`${item.ingredient_name}-${index}`} color="blue">
              {item.ingredient_name} ({item.amount} {item.unit})
            </Tag>
          ))}
          {record.items?.length > 3 && (
            <Tag>+{record.items.length - 3} more</Tag>
          )}
        </>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      valueEnum: {
        draft: { text: 'Draft', status: 'Default' },
        published: { text: 'Published', status: 'Success' },
        archived: { text: 'Archived', status: 'Error' },
      },
      width: 100,
    },
    {
      title: 'Calories',
      dataIndex: 'total_calories',
      search: false,
      render: (text) => `${text} kcal`,
      width: 100,
      sorter: (a, b) => a.total_calories - b.total_calories,
    },
    {
      title: 'Action',
      key: 'action',
      valueType: 'option',
      width: 180,
      render: (
        _text: React.ReactNode,
        record: CulinaraAPI.RecipeItem,
        _: any,
        _action: any,
      ) => [
        <Tooltip key="edit" title="Edit">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setCurrentRow(record);
              handleModalVisible(true);
              setTimeout(() => {
                formRef.current?.setFieldsValue({
                  ...record,
                  instructions: record.instructions?.map((i: any) => ({
                    text: i.text,
                  })) || [{ text: '' }],
                });
              }, 0);
            }}
          />
        </Tooltip>,
        <Popconfirm
          key="approve"
          title="Publish this recipe?"
          onConfirm={() => handleStatusChange(record, 'published')}
          disabled={record.status === 'published'}
        >
          <Tooltip title="Publish">
            <Button
              type="text"
              icon={
                <CheckOutlined
                  style={{
                    color: record.status === 'published' ? undefined : 'green',
                  }}
                />
              }
              disabled={record.status === 'published'}
            />
          </Tooltip>
        </Popconfirm>,
        <Popconfirm
          key="reject"
          title="Archive this recipe?"
          onConfirm={() => handleStatusChange(record, 'archived')}
          disabled={record.status === 'archived'}
        >
          <Tooltip title="Archive">
            <Button
              type="text"
              danger
              icon={<CloseOutlined />}
              disabled={record.status === 'archived'}
            />
          </Tooltip>
        </Popconfirm>,
        <Popconfirm
          key="delete"
          title="Are you sure to delete this recipe?"
          onConfirm={() => handleDelete(record.id)}
          okText="Yes"
          cancelText="No"
        >
          <Tooltip title="Delete">
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Tooltip>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <>
      <ProTable<CulinaraAPI.RecipeItem>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        request={async (params: any = {}, _sort: any, _filter: any) => {
          console.log('Requesting recipes with:', params);
          const msg = await queryRecipeList({
            current: params.current,
            pageSize: params.pageSize,
            status: params.status,
          });
          console.log('Recipe API response:', msg);
          // ProTable expects an object with { data, success, total } or similar array
          // if msg is already an array or wrapped object, we should return properly.
          // CulinaraAPI queryRecipeList returns an ApiResponse wrapper now
          return {
            data: msg.data,
            success: msg.success !== false,
            total: msg.total || msg.data?.length,
          };
        }}
        rowKey="id"
        search={{
          labelWidth: 'auto',
        }}
        pagination={{
          pageSize: 10,
        }}
        dateFormatter="string"
        headerTitle="Recipe Management"
        toolBarRender={() => [
          <Button
            key="button"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              handleModalVisible(true);
              setTimeout(() => {
                formRef.current?.resetFields();
              }, 0);
            }}
            type="primary"
          >
            New Recipe
          </Button>,
        ]}
      />
      <DrawerForm
        title={currentRow ? 'Edit Recipe' : 'New Recipe'}
        width="600px"
        formRef={formRef}
        open={createModalVisible}
        onOpenChange={handleModalVisible}
        onFinish={async (value) => {
          return await handleAddOrUpdate(value);
        }}
      >
        <ProFormText
          name="title"
          label="Title"
          placeholder="Recipe Title"
          rules={[{ required: true, message: 'Please enter the title' }]}
        />
        <ProFormTextArea
          name="description"
          label="Description"
          placeholder="Short description of the recipe"
          rules={[{ required: true, message: 'Please enter a description' }]}
        />
        <ProFormText
          name="image_url"
          label="Image URL"
          placeholder="https://example.com/image.jpg"
        />

        <ProFormGroup title="Categorization">
          <ProFormSelect
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select a category' }]}
            valueEnum={{
              Breakfast: 'Breakfast',
              Lunch: 'Lunch',
              Dinner: 'Dinner',
              Snack: 'Snack',
              Dessert: 'Dessert',
              Beverage: 'Beverage',
              Appetizer: 'Appetizer',
            }}
            width="sm"
          />
          <ProFormSelect
            name="difficulty"
            label="Difficulty"
            rules={[{ required: true, message: 'Please select a difficulty' }]}
            valueEnum={{
              Easy: 'Easy',
              Medium: 'Medium',
              Hard: 'Hard',
            }}
            width="sm"
          />
          <ProFormSelect
            name="diet_type"
            label="Diet Type"
            rules={[{ required: true, message: 'Please select a diet type' }]}
            valueEnum={{
              None: 'None',
              Vegan: 'Vegan',
              Vegetarian: 'Vegetarian',
              Keto: 'Keto',
              Paleo: 'Paleo',
              'Gluten-Free': 'Gluten-Free',
            }}
            width="sm"
          />
        </ProFormGroup>

        <ProFormGroup title="Preparation Details">
          <ProFormDigit
            name="prep_time_minutes"
            label="Prep Time (mins)"
            rules={[{ required: true, message: 'Please enter prep time' }]}
            min={0}
            width="sm"
          />
          <ProFormDigit
            name="cook_time_minutes"
            label="Cook Time (mins)"
            rules={[{ required: true, message: 'Please enter cook time' }]}
            min={0}
            width="sm"
          />
          <ProFormDigit
            name="servings"
            label="Servings"
            rules={[{ required: true, message: 'Please enter servings' }]}
            min={1}
            width="sm"
          />
        </ProFormGroup>

        <ProFormText
          name="video_url"
          label="Video URL"
          placeholder="https://youtube.com/watch?v=..."
        />

        <ProFormList
          name="items"
          label="Ingredients"
          initialValue={[{ ingredient_name: '', amount: 1, unit: 'gram' }]}
          itemRender={({ listDom, action }) => {
            return (
              <ProFormGroup key="group">
                {listDom}
                {action}
              </ProFormGroup>
            );
          }}
        >
          <ProFormGroup key="group">
            <ProFormSelect
              name="ingredient_name"
              label="Ingredient"
              placeholder="Select Ingredient"
              width="md"
              rules={[{ required: true }]}
              showSearch
              request={async () => {
                const msg = await request<{
                  data: { id: string; name: string }[];
                }>('/api/v1/ingredients/', {
                  method: 'GET',
                });
                return (msg.data || []).map((item) => ({
                  label: item.name,
                  value: item.name,
                }));
              }}
            />
            <ProFormDigit
              name="amount"
              label="Amount"
              placeholder="100"
              width="xs"
              min={0}
              rules={[{ required: true }]}
            />
            <ProFormSelect
              name="unit"
              label="Unit"
              width="sm"
              valueEnum={{
                piece: 'Piece',
                gram: 'Gram (g)',
                kg: 'Kilogram (kg)',
                ml: 'Milliliter (ml)',
                l: 'Liter (l)',
                tablespoon: 'Tablespoon',
                teaspoon: 'Teaspoon',
                glass_water: 'Glass (Water)',
                glass_tea: 'Glass (Tea)',
              }}
              placeholder="Unit"
              rules={[{ required: true }]}
            />
          </ProFormGroup>
        </ProFormList>

        <ProFormList
          name="instructions"
          label="Instructions"
          initialValue={[{ text: '' }]}
        >
          <ProFormTextArea
            name="text"
            label="Step"
            placeholder="Describe this step..."
            width="lg"
            rules={[{ required: true }]}
          />
        </ProFormList>
      </DrawerForm>
    </>
  );
};

export default RecipeList;
