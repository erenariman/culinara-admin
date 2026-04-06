import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  DrawerForm,
  type ProColumns,
  ProFormDigit,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tooltip } from 'antd';
import React, { useRef, useState } from 'react';
import {
  addIngredient,
  queryIngredientList,
  removeIngredient,
  updateIngredient,
} from '@/services/culinara/ingredient';
import type { CulinaraAPI } from '@/services/culinara/typings';

const IngredientList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, handleModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<CulinaraAPI.IngredientItem>();

  const handleAdd = async (fields: any) => {
    const hide = message.loading('Adding...');
    try {
      await addIngredient(fields);
      hide();
      message.success('Added successfully');
      return true;
    } catch (_error) {
      hide();
      message.error('Adding failed, please try again!');
      return false;
    }
  };

  const handleUpdate = async (fields: any) => {
    const hide = message.loading('Updating...');
    try {
      await updateIngredient(fields);
      hide();
      message.success('Updated successfully');
      return true;
    } catch (_error) {
      hide();
      message.error('Update failed, please try again!');
      return false;
    }
  };

  const handleRemove = async (id: string) => {
    const hide = message.loading('Deleting...');
    try {
      await removeIngredient(id);
      hide();
      message.success('Deleted successfully');
      actionRef.current?.reload();
    } catch (_error) {
      hide();
      message.error('Delete failed, please try again!');
    }
  };

  const columns: ProColumns<CulinaraAPI.IngredientItem>[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      copyable: true,
    },
    {
      title: 'Calories (per 100g)',
      dataIndex: 'calories_per_100g',
      valueType: 'digit',
      search: false,
    },
    {
      title: 'Protein',
      dataIndex: 'protein_per_100g',
      valueType: 'digit',
      search: false,
    },
    {
      title: 'Fat',
      dataIndex: 'fat_per_100g',
      valueType: 'digit',
      search: false,
    },
    {
      title: 'Carbs',
      dataIndex: 'carbs_per_100g',
      valueType: 'digit',
      search: false,
    },
    {
      title: 'Density (g/ml)',
      dataIndex: 'density_g_ml',
      valueType: 'digit',
      search: false,
    },
    {
      title: 'Actions',
      valueType: 'option',
      render: (_text, record, _, _action) => [
        <Tooltip key="edit" title="Edit">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setCurrentRow(record);
              handleModalVisible(true);
            }}
          />
        </Tooltip>,
        <Popconfirm
          key="delete"
          title="Are you sure?"
          onConfirm={() => handleRemove(record.id)}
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
      <ProTable<CulinaraAPI.IngredientItem>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        request={async (params = {}, _sort, _filter) => {
          const msg = await queryIngredientList(params);
          return {
            data: msg.data || [],
            success: true,
            total: msg.total || msg.data?.length || 0,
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
        headerTitle="Ingredient List"
        toolBarRender={() => [
          <Button
            key="button"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              handleModalVisible(true);
            }}
            type="primary"
          >
            New Ingredient
          </Button>,
        ]}
      />
      <DrawerForm
        title={currentRow ? 'Edit Ingredient' : 'New Ingredient'}
        width="600px"
        open={createModalVisible}
        onOpenChange={handleModalVisible}
        initialValues={currentRow}
        onFinish={async (value) => {
          let success = false;
          if (currentRow) {
            success = await handleUpdate({ ...value, id: currentRow.id });
          } else {
            success = await handleAdd(value);
          }

          if (success) {
            handleModalVisible(false);
            setCurrentRow(undefined);
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
          return true;
        }}
        drawerProps={{
          destroyOnClose: true,
        }}
      >
        <ProFormText
          name="name"
          label="Name"
          placeholder="e.g. Olive Oil"
          rules={[{ required: true, message: 'Please enter name' }]}
        />
        <ProFormDigit
          name="calories_per_100g"
          label="Calories (per 100g)"
          min={0}
          rules={[{ required: true }]}
        />
        <ProFormDigit
          name="protein_per_100g"
          label="Protein (g)"
          min={0}
          rules={[{ required: true }]}
        />
        <ProFormDigit
          name="fat_per_100g"
          label="Fat (g)"
          min={0}
          rules={[{ required: true }]}
        />
        <ProFormDigit
          name="carbs_per_100g"
          label="Carbs (g)"
          min={0}
          rules={[{ required: true }]}
        />
        <ProFormDigit
          name="density_g_ml"
          label="Density (g/ml)"
          min={0}
          step={0.1}
          rules={[{ required: true }]}
          tooltip="Used for unit conversion (e.g. cup to grams)"
        />
        <ProFormDigit
          name="avg_weight_per_piece_g"
          label="Avg Weight per Piece (g)"
          min={0}
          placeholder="Optional"
        />
      </DrawerForm>
    </>
  );
};

export default IngredientList;
