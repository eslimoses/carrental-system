import { useQuery } from 'react-query';
import { promoAPI } from '@/api/promo';

export const useOffers = () => {
  return useQuery({
    queryKey: ['offers'],
    queryFn: () => promoAPI.getAll().then(res => res.data),
  });
};
