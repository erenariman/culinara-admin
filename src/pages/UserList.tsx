import { PlusOutlined } from '@ant-design/icons';
import {
  type ActionType,
  DrawerForm,
  type ProColumns,
  ProFormSwitch,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';

import type { CulinaraAPI } from '@/services/culinara/typings';
import {
  addUser,
  deleteUser,
  queryUserList,
  updateUser,
  updateUserStatus,
} from '@/services/culinara/user';

const UserList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);

  const handleStatusChange = async (record: CulinaraAPI.UserItem) => {
    try {
      await updateUserStatus(record.id, !record.is_active);
      message.success('Status updated successfully');
      actionRef.current?.reload();
    } catch (_error) {
      message.error('Failed to update status');
    }
  };

  const handleAdd = async (fields: any) => {
    const hide = message.loading('Adding...');
    try {
      await addUser(fields);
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
      await updateUser(currentRow?.id || '', fields);
      hide();
      message.success('Updated successfully');
      return true;
    } catch (_error) {
      hide();
      message.error('Update failed, please try again!');
      return false;
    }
  };

  const handleDelete = async (record: CulinaraAPI.UserItem) => {
    const hide = message.loading('Deleting...');
    try {
      await deleteUser(record.id);
      hide();
      message.success('Deleted successfully');
      actionRef.current?.reload();
    } catch (_error) {
      hide();
      message.error('Delete failed, please try again!');
    }
  };

  const columns: ProColumns<CulinaraAPI.UserItem>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 48,
    },
    {
      title: 'Username',
      dataIndex: 'username',
      copyable: true,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      copyable: true,
    },
    {
      title: 'Is Admin',
      dataIndex: 'is_superuser',
      width: 80,
      render: (_, record) => (
        <Tag color={record.is_superuser ? 'gold' : 'blue'}>
          {record.is_superuser ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      width: 100,
      valueEnum: {
        true: { text: 'Active', status: 'Success' },
        false: { text: 'Banned', status: 'Error' },
      },
    },
    {
      title: 'Action',
      valueType: 'option',
      key: 'option',
      render: (_text, record, _, _action) => [
        <a
          key="editable"
          onClick={() => {
            setCurrentRow(record);
            handleUpdateModalVisible(true);
          }}
        >
          Edit
        </a>,
        <Popconfirm
          key="ban"
          title={`Are you sure to ${record.is_active ? 'ban' : 'activate'} this user?`}
          onConfirm={() => handleStatusChange(record)}
        >
          <a key="ban_link">{record.is_active ? 'Ban' : 'Activate'}</a>
        </Popconfirm>,
        <Popconfirm
          key="delete"
          title="Are you sure to delete this user?"
          onConfirm={() => handleDelete(record)}
          okText="Yes"
          cancelText="No"
          okButtonProps={{ danger: true }}
        >
          <a key="delete_link" style={{ color: '#ff4d4f' }}>
            Delete
          </a>
        </Popconfirm>,
      ],
    },
  ];

  const [createModalVisible, handleModalVisible] = useState<boolean>(false);
  const [updateModalVisible, handleUpdateModalVisible] =
    useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<CulinaraAPI.UserItem>();

  return (
    <>
      <ProTable<CulinaraAPI.UserItem>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        request={async (params = {}, _sort, _filter) => {
          const msg = await queryUserList(params);
          return {
            data: msg.data,
            success: msg.success !== false,
            total: msg.total || msg.data?.length,
          };
        }}
        editable={{
          type: 'multiple',
        }}
        columnsState={{
          persistenceKey: 'pro-table-singe-demos',
          persistenceType: 'localStorage',
          onChange(value) {
            console.log('value: ', value);
          },
        }}
        rowKey="id"
        search={{
          labelWidth: 'auto',
        }}
        options={{
          setting: {
            listsHeight: 400,
          },
        }}
        pagination={{
          pageSize: 5,
          onChange: (page) => console.log(page),
        }}
        dateFormatter="string"
        headerTitle="User List"
        toolBarRender={() => [
          <Button
            key="button"
            icon={<PlusOutlined />}
            onClick={() => {
              handleModalVisible(true);
            }}
            type="primary"
          >
            New User
          </Button>,
        ]}
      />
      <DrawerForm
        title="New User"
        width="600px"
        open={createModalVisible}
        onOpenChange={handleModalVisible}
        onFinish={async (value) => {
          const success = await handleAdd(value);
          if (success) {
            handleModalVisible(false);
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
          return true;
        }}
      >
        <ProFormText
          name="username"
          label="Username"
          placeholder="Username"
          rules={[{ required: true, message: 'Please enter username' }]}
        />
        <ProFormText
          name="email"
          label="Email"
          placeholder="Email"
          rules={[
            { required: true, message: 'Please enter email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        />
        <ProFormText.Password
          name="password"
          label="Password"
          placeholder="Password"
          rules={[{ required: true, message: 'Please enter password' }]}
        />
      </DrawerForm>
      <DrawerForm
        title="Update User"
        width="600px"
        open={updateModalVisible}
        onOpenChange={handleUpdateModalVisible}
        onFinish={async (value) => {
          const success = await handleUpdate(value);
          if (success) {
            handleUpdateModalVisible(false);
            setCurrentRow(undefined);
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
          return true;
        }}
        initialValues={currentRow}
      >
        <ProFormText name="username" label="Username" placeholder="Username" />
        <ProFormText name="email" label="Email" placeholder="Email" disabled />
        <ProFormText.Password
          name="password"
          label="New Password (optional)"
          placeholder="Leave blank to keep current"
        />
        <ProFormSwitch name="is_superuser" label="Admin Role" />
        <ProFormSwitch name="is_active" label="Active Status" />
      </DrawerForm>
    </>
  );
};

export default UserList;
