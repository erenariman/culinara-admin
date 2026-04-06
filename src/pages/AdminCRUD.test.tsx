import { render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';
import '@testing-library/jest-dom';
import CommentList from './CommentList';
import RecipeList from './RecipeList';
import UserList from './UserList';

// Mock @umijs/max
jest.mock('@umijs/max', () => ({
  request: jest.fn(async (url, options) => {
    if (url === '/api/v1/users/' && options.method === 'GET') {
      return {
        success: true,
        data: [
          {
            id: '1',
            username: 'admin',
            email: 'admin@example.com',
            is_active: true,
            is_superuser: true,
          },
        ],
        total: 1,
      };
    }
    if (url === '/api/v1/social/admin/comments' && options.method === 'GET') {
      return {
        success: true,
        data: [
          {
            id: 'c1',
            user_id: 'u1',
            recipe_id: 'r1',
            text: 'Test Comment 1',
            created_at: '2023-01-01',
          },
        ],
        total: 1,
      };
    }
    if (url === '/api/v1/recipes' && options.method === 'GET') {
      return {
        success: true,
        data: [
          {
            id: 'r1',
            title: 'Test Recipe',
            status: 'published',
            author: { username: 'chef' },
          },
        ],
        total: 1,
      };
    }
    return { success: true, data: [] };
  }),
}));

// Mock matchMedia for Ant Design Table
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Polyfill MessageChannel
const { MessageChannel } = require('node:worker_threads');
global.MessageChannel = MessageChannel;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('Admin Panel CRUD', () => {
  test('UserList renders users', async () => {
    render(<UserList />);
    await waitFor(() => {
      expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    });
    expect(screen.getByText('New User')).toBeInTheDocument();
  });

  test('CommentList renders comments', async () => {
    render(<CommentList />);
    await waitFor(() => {
      expect(screen.getByText('Test Comment 1')).toBeInTheDocument();
    });
    expect(screen.getByText('New Comment')).toBeInTheDocument();
  });

  test('RecipeList renders recipes', async () => {
    render(<RecipeList />);
    await waitFor(() => {
      expect(screen.getByText('Test Recipe')).toBeInTheDocument();
    });
  });
});
