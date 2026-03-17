import client from './client';

export const favoriteAPI = {
  add: (userId: number, vehicleId: number) => client.post(`/favorites/${userId}/${vehicleId}`),
  remove: (userId: number, vehicleId: number) => client.delete(`/favorites/${userId}/${vehicleId}`),
  getUserFavorites: (userId: number) => client.get(`/favorites/user/${userId}`),
  getUserFavoriteVehicles: (userId: number) => client.get(`/favorites/user/${userId}/vehicles`),
  check: (userId: number, vehicleId: number) => client.get(`/favorites/check/${userId}/${vehicleId}`),
};
