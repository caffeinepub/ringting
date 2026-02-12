import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { BackendClient } from '../api/backendClient';
import { FeedResponse } from '../backend';

export function useFeed(pageSize: number = 10) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FeedResponse>({
    queryKey: ['feed', pageSize],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      const client = new BackendClient(actor);
      return client.getFeed(pageSize);
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30000, // 30 seconds
  });
}
