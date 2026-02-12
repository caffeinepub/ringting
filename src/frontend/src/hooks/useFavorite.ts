import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { BackendClient } from '../api/backendClient';

export function useFavoritePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      if (!actor) throw new Error('Actor not available');
      const client = new BackendClient(actor);
      return client.favoritePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['isFavorite'] });
    },
  });
}

export function useIsFavorite(postId: string) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ['isFavorite', postId, identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return false;
      const client = new BackendClient(actor);
      return client.isFavorite(postId, identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}
