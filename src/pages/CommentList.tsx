import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  DrawerForm,
  type ProColumns,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tooltip } from 'antd';
import React, { useRef, useState } from 'react';
import {
  addComment,
  deleteComment,
  queryCommentList,
  updateComment,
} from '@/services/culinara/comment';
import type { CulinaraAPI } from '@/services/culinara/typings';

const CommentList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, handleModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<CulinaraAPI.CommentItem>();

  const handleDelete = async (commentId: string) => {
    const hide = message.loading('Deleting...');
    try {
      await deleteComment(commentId);
      hide();
      message.success('Deleted successfully');
      actionRef.current?.reload();
    } catch (_error) {
      hide();
      message.error('Delete failed, please try again');
    }
  };

  const handleAdd = async (fields: any) => {
    const hide = message.loading('Adding...');
    try {
      await addComment(fields);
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
      await updateComment(fields);
      hide();
      message.success('Updated successfully');
      return true;
    } catch (_error) {
      hide();
      message.error('Update failed, please try again!');
      return false;
    }
  };

  const columns: ProColumns<CulinaraAPI.CommentItem>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 48,
      search: false,
    },
    {
      title: 'User ID',
      dataIndex: 'user_id',
      width: 100,
      ellipsis: true,
    },
    {
      title: 'Recipe ID',
      dataIndex: 'recipe_id',
      width: 100,
      ellipsis: true,
    },
    {
      title: 'Comment',
      dataIndex: 'text',
      copyable: true,
      ellipsis: true,
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      valueType: 'dateTime',
      width: 150,
      search: false,
    },
    {
      title: 'Action',
      valueType: 'option',
      key: 'option',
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
          title="Are you sure to delete this comment?"
          onConfirm={() => handleDelete(record.id)}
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
      <ProTable<CulinaraAPI.CommentItem>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        request={async (params = {}, _sort, _filter) => {
          const msg = await queryCommentList(params);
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
        headerTitle="Comment List"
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
            New Comment
          </Button>,
        ]}
      />
      <DrawerForm
        title={currentRow ? 'Edit Comment' : 'New Comment'}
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
        {!currentRow && (
          <ProFormText
            name="recipe_id"
            label="Recipe ID"
            placeholder="Enter Recipe ID"
            rules={[{ required: true, message: 'Please enter Recipe ID' }]}
          />
        )}
        <ProFormTextArea
          name="text"
          label="Comment Text"
          placeholder="Enter comment content"
          rules={[{ required: true, message: 'Please enter comment text' }]}
        />
      </DrawerForm>
    </>
  );
};

export default CommentList;
