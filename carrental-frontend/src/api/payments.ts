import client from './client';
import { Payment } from '@/types';

export const paymentAPI = {
  processPayment: (data: { bookingId: number; paymentMethod: string }) =>
    client.post('/payments/process', data),
  processAdvance: (bookingId: number, data: any) => client.post(`/payments/advance/${bookingId}`, data),
  processRental: (bookingId: number, data: any) => client.post(`/payments/rental/${bookingId}`, data),
  processExtraCharges: (bookingId: number, extraCharges: number, data: any) =>
    client.post(`/payments/extra-charges/${bookingId}`, data, { params: { extraCharges } }),
  getBookingPayments: (bookingId: number) => client.get<Payment[]>(`/payments/booking/${bookingId}`),
  getCustomerPayments: (customerId: number) => client.get<Payment[]>(`/payments/customer/${customerId}`),
  create: (data: any) => client.post('/payments', data),
  getById: (id: number) => client.get<Payment>(`/payments/${id}`),
  getAll: () => client.get<Payment[]>('/payments'),
  verify: (id: number) => client.post(`/payments/${id}/verify`),

  // Legacy names for compatibility
  processAdvancePayment: (bookingId: number, data: any) =>
    client.post(`/payments/advance/${bookingId}`, data),
  processRentalPayment: (bookingId: number, data: any) =>
    client.post(`/payments/rental/${bookingId}`, data),
  processExtraChargesPayment: (bookingId: number, extraCharges: number, data: any) =>
    client.post(`/payments/extra-charges/${bookingId}`, data, { params: { extraCharges } }),
};
