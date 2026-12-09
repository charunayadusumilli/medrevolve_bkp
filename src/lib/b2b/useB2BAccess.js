import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// Signed-in state plus wholesale access, synced server-side from the review decision.
export default function useB2BAccess() {
  return useQuery({
    queryKey: ['b2b-access'],
    queryFn: async () => {
      const signedIn = await base44.auth.isAuthenticated();
      if (!signedIn) return { signed_in: false, access: 'none', request: null, is_admin: false };
      const res = await base44.functions.invoke('b2bMyAccess', {});
      return res.data;
    },
    staleTime: 30_000,
  });
}
