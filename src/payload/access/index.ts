import type { Access } from 'payload';

export const isAdmin: Access = ({ req: { user } }) => {
  return Boolean(user && 'role' in user && user.role === 'admin');
};

export const publicRead: Access = () => true;

export const publicReadPublished: Access = ({ req: { user } }) => {
  if (user) return true;
  return {
    _status: {
      equals: 'published',
    },
  };
};
