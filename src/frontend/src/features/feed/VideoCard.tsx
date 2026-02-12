import { useState, useRef, useEffect } from 'react';
import { Post } from '../../backend';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useLikePost, useUnlikePost } from '../../hooks/useLike';
import { useFollowCreator, useIsFollowing } from '../../hooks/useFollow';
import { useFavoritePost, useIsFavorite } from '../../hooks/useFavorite';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, Play, Pause, Loader2, UserPlus, Star, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { requireSignIn } from '../../utils/requireSignIn';
import CommentsPanel from '../comments/CommentsPanel';

interface VideoCardProps {
  post: Post;
}

export default function VideoCard({ post }: VideoCardProps) {
  const { identity } = useInternetIdentity();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoadingVideo, setIsLoadingVideo] = useState(true);
  const [showComments, setShowComments] = useState(false);
  
  const likeMutation = useLikePost();
  const unlikeMutation = useUnlikePost();
  const followMutation = useFollowCreator();
  const favoriteMutation = useFavoritePost();

  const { data: isFollowing, isLoading: isFollowingLoading } = useIsFollowing(post.creator);
  const { data: isFavorited, isLoading: isFavoritedLoading } = useIsFavorite(post.id);
  const [hasLiked, setHasLiked] = useState(false);

  const isOwnPost = identity?.getPrincipal().toString() === post.creator.toString();

  useEffect(() => {
    const url = post.storageAsset.getDirectURL();
    setVideoUrl(url);
    setIsLoadingVideo(false);
  }, [post.storageAsset]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleLike = async () => {
    if (!requireSignIn(identity)) return;

    if (isOwnPost) {
      toast.error('You cannot like your own post');
      return;
    }

    try {
      if (hasLiked) {
        await unlikeMutation.mutateAsync(post.id);
        setHasLiked(false);
      } else {
        await likeMutation.mutateAsync(post.id);
        setHasLiked(true);
      }
    } catch (error: any) {
      if (error.message.includes('already liked')) {
        setHasLiked(true);
      } else if (error.message.includes('has not liked')) {
        setHasLiked(false);
      } else {
        toast.error(error.message || 'Failed to update like');
      }
    }
  };

  const handleFollow = async () => {
    if (!requireSignIn(identity)) return;

    if (isOwnPost) {
      toast.error('You cannot follow yourself');
      return;
    }

    try {
      await followMutation.mutateAsync(post.creator);
      toast.success(isFollowing ? 'Unfollowed' : 'Following!');
    } catch (error: any) {
      if (!error.message.includes('Already following')) {
        toast.error(error.message || 'Failed to follow');
      }
    }
  };

  const handleFavorite = async () => {
    if (!requireSignIn(identity)) return;

    try {
      await favoriteMutation.mutateAsync(post.id);
      toast.success('Added to favorites!');
    } catch (error: any) {
      if (!error.message.includes('already favorited')) {
        toast.error(error.message || 'Failed to favorite');
      }
    }
  };

  const handleComments = () => {
    if (!requireSignIn(identity)) return;
    setShowComments(true);
  };

  const creatorInitial = post.creator.toString().charAt(0).toUpperCase();
  const creatorShort = post.creator.toString().slice(0, 8) + '...';

  return (
    <>
      <Card className="overflow-hidden border-2 relative">
        <CardContent className="p-0">
          {/* Video container with overlays */}
          <div className="relative aspect-[9/16] bg-black rounded-lg overflow-hidden">
            {isLoadingVideo ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-white" />
              </div>
            ) : videoUrl ? (
              <>
                <video
                  ref={videoRef}
                  src={videoUrl}
                  className="w-full h-full object-contain"
                  loop
                  playsInline
                  onClick={togglePlay}
                />
                
                {/* Play/Pause overlay */}
                {!isPlaying && (
                  <div 
                    className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer"
                    onClick={togglePlay}
                  >
                    <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center">
                      <Play className="h-10 w-10 text-black ml-1" />
                    </div>
                  </div>
                )}

                {/* Bottom left: Creator info and caption */}
                <div className="absolute bottom-0 left-0 right-16 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar className="h-10 w-10 border-2 border-white">
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {creatorInitial}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-white text-sm">{creatorShort}</span>
                  </div>
                  <p className="text-white text-sm line-clamp-2">{post.caption}</p>
                </div>

                {/* Right side: Action stack */}
                <div className="absolute right-2 bottom-20 flex flex-col gap-4">
                  {/* Follow */}
                  {!isOwnPost && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleFollow}
                      disabled={followMutation.isPending || isFollowingLoading}
                      className="h-12 w-12 rounded-full bg-white/90 hover:bg-white flex flex-col gap-0.5"
                    >
                      <UserPlus className={`h-6 w-6 ${isFollowing ? 'text-primary' : 'text-black'}`} />
                    </Button>
                  )}

                  {/* Favorite */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleFavorite}
                    disabled={favoriteMutation.isPending || isFavoritedLoading}
                    className="h-12 w-12 rounded-full bg-white/90 hover:bg-white flex flex-col gap-0.5"
                  >
                    <Star className={`h-6 w-6 ${isFavorited ? 'fill-yellow-500 text-yellow-500' : 'text-black'}`} />
                    <span className="text-xs text-black font-semibold">{Number(post.favorites)}</span>
                  </Button>

                  {/* Like */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLike}
                    disabled={likeMutation.isPending || unlikeMutation.isPending || isOwnPost}
                    className="h-12 w-12 rounded-full bg-white/90 hover:bg-white flex flex-col gap-0.5"
                  >
                    <Heart className={`h-6 w-6 ${hasLiked ? 'fill-red-500 text-red-500' : 'text-black'}`} />
                    <span className="text-xs text-black font-semibold">{Number(post.likes)}</span>
                  </Button>

                  {/* Comments */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleComments}
                    className="h-12 w-12 rounded-full bg-white/90 hover:bg-white flex flex-col gap-0.5"
                  >
                    <MessageCircle className="h-6 w-6 text-black" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-white">
                Video unavailable
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <CommentsPanel 
        postId={post.id}
        open={showComments}
        onOpenChange={setShowComments}
      />
    </>
  );
}
