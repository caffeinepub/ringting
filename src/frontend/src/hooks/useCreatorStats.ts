import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { BackendClient } from '../api/backendClient';
import { Principal } from '@dfinity/principal';

interface CreatorStatsExtended {
  followers: number;
  totalLikes: number;
  totalComments: number;
}

export function useCreatorStats(creator: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CreatorStatsExtended | null>({
    queryKey: ['creatorStats', creator?.toString()],
    queryFn: async () => {
      if (!actor || !creator) return null;
      const client = new BackendClient(actor);
      
      const [creatorStats, globalStats] = await Promise.all([
        client.getCreatorStats(creator),
        client.getStats(),
      ]);

      if (!creatorStats) {
        return {
          followers: 0,
          totalLikes: 0,
          totalComments: 0,
        };
      }

      return {
        followers: Number(creatorStats.followers),
        totalLikes: Number(creatorStats.totalLikes),
        totalComments: Number(globalStats.totalComments),
      };
    },
    enabled: !!actor && !actorFetching && !!creator,
  });
}
