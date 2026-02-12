import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { BackendClient } from '../api/backendClient';
import { Principal } from '@dfinity/principal';

export function useFollowCreator() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (creator: Principal) => {
      if (!actor) throw new Error('Actor not available');
      const client = new BackendClient(actor);
      return client.followCreator(creator);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isFollowing'] });
      queryClient.invalidateQueries({ queryKey: ['creatorStats'] });
    },
  });
}

export function useIsFollowing(creator: Principal) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ['isFollowing', creator.toString(), identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return false;
      const client = new BackendClient(actor);
      return client.isFollower(creator, identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}
