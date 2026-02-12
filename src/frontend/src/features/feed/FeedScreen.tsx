import { useFeed } from '../../hooks/useFeed';
import VideoCard from './VideoCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Video } from 'lucide-react';

export default function FeedScreen() {
  const { data, isLoading, error } = useFeed(20);

  if (isLoading) {
    return (
      <div className="w-full h-full px-4 py-6 space-y-6 overflow-y-auto">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="w-full aspect-[9/16] rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full px-4 py-12 overflow-y-auto">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error loading feed</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : 'Something went wrong'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!data?.posts || data.posts.length === 0) {
    return (
      <div className="w-full h-full px-4 py-12 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center">
            <Video className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold">No videos yet</h2>
          <p className="text-muted-foreground">
            Be the first to share a video!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="px-4 py-6 space-y-8">
        {data.posts.map((post) => (
          <VideoCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
