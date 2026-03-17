import { useQuery } from 'react-query';
import { cityAPI } from '@/api/cities';
import { City } from '@/types';

export const useCities = () => {
  const {
    data: cities = [],
    isLoading,
    error,
    refetch,
  } = useQuery<City[]>('cities', () => cityAPI.getAll().then(res => res.data), {
    staleTime: 5 * 60 * 1000, // Cities rarely change; cache for 5 min
  });

  const getCityById = (id: number) => cities.find(city => city.id === id);

  return {
    cities,
    isLoading,
    error,
    refetch,
    getCityById,
  };
};
