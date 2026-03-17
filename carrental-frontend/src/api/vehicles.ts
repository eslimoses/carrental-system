import client from './client';
import { Vehicle } from '@/types';

export const vehicleAPI = {
  getAll: () => client.get<Vehicle[]>('/vehicles'),
  getById: (id: number) => client.get<Vehicle>(`/vehicles/${id}`),
  create: (data: any) => client.post('/vehicles', data),
  update: (id: number, data: any) => client.put(`/vehicles/${id}`, data),
  delete: (id: number) => client.delete(`/vehicles/${id}`),
  search: (params: any) => client.get<Vehicle[]>('/vehicles/search', { params }),
  getByCity: (cityId: number) => client.get<Vehicle[]>(`/vehicles/city/${cityId}`),
  getAvailableByCity: (cityId: number) => client.get<Vehicle[]>(`/vehicles/city/${cityId}/available`),
  getAvailableByCityAndCategory: (cityId: number, categoryId: number) =>
    client.get<Vehicle[]>(`/vehicles/city/${cityId}/category/${categoryId}/available`),
  
  // Legacy names for compatibility
  getVehicleById: (id: number) => client.get<Vehicle>(`/vehicles/${id}`),
  createVehicle: (data: any) => client.post('/vehicles', data),
};

