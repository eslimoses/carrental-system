import client from './client';

export const adminAPI = {
  getDashboard: () => client.get('/admin/dashboard'),
  getDashboardStats: () => client.get('/admin/dashboard'),
  getUsers: () => client.get('/admin/users'),
  getAllUsers: () => client.get('/admin/users'),
  updateUser: (id: number, data: any) => client.put(`/admin/users/${id}`, data),
  deleteUser: (id: number) => client.delete(`/admin/users/${id}`),
  updateUserRole: (id: number, role: string) => client.put(`/admin/users/${id}/role`, { role }),
  updateUserStatus: (id: number, isActive: boolean) => client.put(`/admin/users/${id}/status`, { isActive }),
  getBookings: () => client.get('/admin/bookings'),
  getAllBookings: () => client.get('/admin/bookings'),
  updateBookingStatus: (id: number, status: string) => client.put(`/admin/bookings/${id}/status`, { status }),
  getVehicles: () => client.get('/admin/vehicles'),
  updateVehicleStatus: (id: number, status: string) => client.put(`/admin/vehicles/${id}/status`, { status }),
  getReports: (params: any) => client.get('/admin/reports', { params }),
  getPayments: () => client.get('/admin/payments'),
};
