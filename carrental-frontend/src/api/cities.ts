import client from './client';

export const cityAPI = {
  getAll: () => client.get('/cities'),
  getById: (id: number) => client.get(`/cities/${id}`),
  create: (data: any) => client.post('/cities', data),
  update: (id: number, data: any) => client.put(`/cities/${id}`, data),
  delete: (id: number) => client.delete(`/cities/${id}`),
};
