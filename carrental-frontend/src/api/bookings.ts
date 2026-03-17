import client from './client';
import { Booking } from '@/types';

export const bookingAPI = {
  create: (data: any) => client.post<Booking>('/bookings', data),
  getById: (id: number) => client.get<Booking>(`/bookings/${id}`),
  getAll: () => client.get<Booking[]>('/bookings'),
  getCustomerBookings: (customerId: number) => client.get<Booking[]>(`/bookings/customer/${customerId}`),
  getUserBookings: () => client.get<Booking[]>('/bookings/user'),
  update: (id: number, data: any) => client.put(`/bookings/${id}`, data),
  delete: (id: number) => client.delete(`/bookings/${id}`),
  updateStatus: (id: number, status: string) =>
    client.put(`/bookings/${id}/status`, { status }),
  confirm: (id: number) => client.post(`/bookings/${id}/confirm`),
  start: (id: number) => client.post(`/bookings/${id}/start`),
  complete: (id: number, returnMileage: number) =>
    client.post(`/bookings/${id}/complete`, {}, { params: { returnMileage } }),
  cancel: (id: number) => client.post(`/bookings/${id}/cancel`),

  // Legacy names for compatibility
  createBooking: (data: any) => client.post<Booking>('/bookings', data),
  getBookingById: (id: number) => client.get<Booking>(`/bookings/${id}`),
  confirmBooking: (id: number) => client.post(`/bookings/${id}/confirm`, {}),
  startRental: (id: number) => client.post(`/bookings/${id}/start`, {}),
  completeRental: (id: number, returnMileage: number) =>
    client.post(`/bookings/${id}/complete`, {}, { params: { returnMileage } }),
  cancelBooking: (id: number) => client.post(`/bookings/${id}/cancel`, {}),
};
