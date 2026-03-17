import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI } from '@/api/admin';
import { vehicleAPI } from '@/api/vehicles';
import { cityAPI } from '@/api/cities';
import { categoryAPI } from '@/api/categories';
import { promoAPI } from '@/api/promo';
import { bookingAPI } from '@/api/bookings';

export const useAdminStats = () => {
  return useQuery('admin-stats', () => adminAPI.getDashboard().then(res => res.data), {
    staleTime: 5 * 60 * 1000,
  });
};

export const useAdminVehicles = () => {
  return useQuery({
    queryKey: ['admin-vehicles'],
    queryFn: () => adminAPI.getVehicles().then(res => res.data),
  });
};

export const useAdminBookings = () => {
  return useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => adminAPI.getBookings().then(res => res.data),
  });
};

export const useAdminPayments = () => {
  return useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => adminAPI.getPayments().then(res => res.data),
  });
};

export const useAdminUsers = () => {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminAPI.getUsers().then(res => res.data),
  });
};

export const useAdminOffers = () => {
  return useQuery({
    queryKey: ['admin-offers'],
    queryFn: () => promoAPI.getAll().then(res => res.data),
  });
};

export const useCustomerActivities = () => {
  return useQuery({
    queryKey: ['customer-activities'],
    queryFn: () => bookingAPI.getAll().then(res => res.data),
  });
};

export const useAdminActions = () => {
  const queryClient = useQueryClient();

  const deleteUser = useMutation({
    mutationFn: (id: number) => adminAPI.deleteUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const updateUserStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => adminAPI.updateUserStatus(id, isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const updateBookingStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => adminAPI.updateBookingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
  });

  return { deleteUser, updateUserStatus, updateBookingStatus };
};

export const useVehicleManagement = () => {
  const queryClient = useQueryClient();

  const createVehicle = useMutation({
    mutationFn: (data: any) => vehicleAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  const updateVehicle = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => vehicleAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  const deleteVehicle = useMutation({
    mutationFn: (id: number) => vehicleAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  return { createVehicle, updateVehicle, deleteVehicle };
};

export const useCityManagement = () => {
  const queryClient = useQueryClient();

  const createCity = useMutation({
    mutationFn: (data: any) => cityAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  const updateCity = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => cityAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  const deleteCity = useMutation({
    mutationFn: (id: number) => cityAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  return { createCity, updateCity, deleteCity };
};

export const useCategories = () => {
  return useQuery('categories', () => categoryAPI.getAll().then(res => res.data));
};

export const useCategoryManagement = () => {

  const queryClient = useQueryClient();

  const createCategory = useMutation({
    mutationFn: (data: any) => categoryAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const updateCategory = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => categoryAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) => categoryAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  return { createCategory, updateCategory, deleteCategory };
};

export const useOfferManagement = () => {
  const queryClient = useQueryClient();

  const createOffer = useMutation({
    mutationFn: (data: any) => promoAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-offers'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
  });

  const deleteOffer = useMutation({
    mutationFn: (id: number) => promoAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-offers'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
  });

  return { createOffer, deleteOffer };
};
