import { useState } from 'react';
import { useComments, useAddComment } from '../../hooks/useComments';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Send, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface CommentsPanelProps {
  postId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CommentsPanel({ postId, open, onOpenChange }: CommentsPanelProps) {
  const [newComment, setNewComment] = useState('');
  const { data: comments, isLoading } = useComments(postId);
  const addCommentMutation = useAddComment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      await addCommentMutation.mutateAsync({ postId, content: newComment.trim() });
      setNewComment('');
      toast.success('Comment added!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add comment');
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Comments
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100%-4rem)] mt-4">
          {/* Comments list */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {isLoading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                ))}
              </>
            ) : comments && comments.length > 0 ? (
              comments.map((comment) => {
                const commenterInitial = comment.commenter.toString().charAt(0).toUpperCase();
                const commenterShort = comment.commenter.toString().slice(0, 8) + '...';
                
                return (
                  <div key={comment.id.toString()} className="flex gap-3">
                    <Avatar className="h-10 w-10 border-2">
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                        {commenterInitial}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{commenterShort}</p>
                      <p className="text-sm text-muted-foreground">{comment.content}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No comments yet. Be the first to comment!
              </div>
            )}
          </div>

          {/* Add comment form */}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              maxLength={200}
              className="flex-1"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newComment.trim() || addCommentMutation.isPending}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
