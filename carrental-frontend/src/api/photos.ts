import client from './client';

export const photoAPI = {
  uploadVehiclePhoto: (vehicleId: number, file: File, isPrimary: boolean = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPrimary', String(isPrimary));
    return client.post(`/photos/vehicle/${vehicleId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadRentalPhoto: (bookingId: number, file: File, photoType: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('photoType', photoType);
    return client.post(`/photos/rental/${bookingId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getVehiclePhotos: (vehicleId: number) => client.get(`/photos/vehicle/${vehicleId}`),
  getRentalPhotos: (bookingId: number) => client.get(`/photos/rental/${bookingId}`),
};
