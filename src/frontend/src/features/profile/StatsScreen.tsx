import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useCreatorStats } from '../../hooks/useCreatorStats';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Eye, Heart, MessageCircle, Users } from 'lucide-react';

interface StatsScreenProps {
  onBack: () => void;
}

export default function StatsScreen({ onBack }: StatsScreenProps) {
  const { identity } = useInternetIdentity();
  const { data: stats, isLoading } = useCreatorStats(identity?.getPrincipal() || null);

  if (isLoading) {
    return (
      <div className="w-full h-full overflow-y-auto">
        <div className="p-4 space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="p-4 space-y-4">
        {/* Back button */}
        <Button
          onClick={onBack}
          variant="ghost"
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {/* Stats cards */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Viewers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">Not available yet</p>
            <p className="text-sm text-muted-foreground mt-1">View tracking coming soon</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Total Likes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.totalLikes || 0}</p>
            <p className="text-sm text-muted-foreground mt-1">Likes received on your posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Total Comments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.totalComments || 0}</p>
            <p className="text-sm text-muted-foreground mt-1">Comments on your posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Followers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.followers || 0}</p>
            <p className="text-sm text-muted-foreground mt-1">People following you</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
