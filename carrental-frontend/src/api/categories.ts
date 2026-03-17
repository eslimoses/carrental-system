import client from './client';

export const categoryAPI = {
  getAll: () => client.get('/categories'),
  getById: (id: number) => client.get(`/categories/${id}`),
  create: (data: any) => client.post('/categories', data),
  update: (id: number, data: any) => client.put(`/categories/${id}`, data),
  delete: (id: number) => client.delete(`/categories/${id}`),
};
