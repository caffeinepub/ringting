import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { BackendClient } from '../api/backendClient';
import { ExternalBlob } from '../backend';

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ caption, videoFile }: { caption: string; videoFile: File }) => {
      if (!actor) throw new Error('Actor not available');
      
      const arrayBuffer = await videoFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const videoBlob = ExternalBlob.fromBytes(uint8Array);
      
      const client = new BackendClient(actor);
      return client.createPost(caption, videoBlob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}
