import client from './client';

export const promoAPI = {
  getAll: () => client.get('/promo-codes'),
  create: (data: any) => client.post('/promo-codes', data),
  delete: (id: number) => client.delete(`/promo-codes/${id}`),
  validate: (code: string, userId?: number) => client.post('/promo-codes/validate', { code, userId }),
};
