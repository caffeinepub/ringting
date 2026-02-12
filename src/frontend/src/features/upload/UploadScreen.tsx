import { useState, useRef } from 'react';
import { useCreatePost } from '../../hooks/useCreatePost';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Video, X, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface UploadScreenProps {
  onSuccess: () => void;
}

export default function UploadScreen({ onSuccess }: UploadScreenProps) {
  const [caption, setCaption] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const createPostMutation = useCreatePost();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      toast.error('Please select a video file');
      return;
    }

    // Validate file size (50MB limit)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Video must be smaller than 50MB');
      return;
    }

    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoPreview(url);
  };

  const handleRemoveVideo = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    setVideoFile(null);
    setVideoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!videoFile) {
      toast.error('Please select a video');
      return;
    }

    if (!caption.trim()) {
      toast.error('Please add a caption');
      return;
    }

    try {
      await createPostMutation.mutateAsync({
        caption: caption.trim(),
        videoFile,
      });
      
      toast.success('Video posted successfully!');
      setCaption('');
      handleRemoveVideo();
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Failed to post video');
    }
  };

  const isUploading = createPostMutation.isPending;

  return (
    <div className="container max-w-2xl mx-auto px-4 py-6">
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Upload className="h-6 w-6" />
            Upload Video
          </CardTitle>
          <CardDescription>
            Share a short video with the community
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Video upload */}
            <div className="space-y-3">
              <Label htmlFor="video-upload" className="text-base font-semibold">
                Video
              </Label>
              
              {!videoFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium mb-1">Click to upload video</p>
                  <p className="text-xs text-muted-foreground">MP4, MOV, or WebM (max 50MB)</p>
                </div>
              ) : (
                <div className="relative rounded-lg overflow-hidden border-2">
                  <video
                    src={videoPreview || undefined}
                    controls
                    className="w-full aspect-video object-contain bg-black"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={handleRemoveVideo}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              
              <input
                ref={fileInputRef}
                id="video-upload"
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* Caption */}
            <div className="space-y-3">
              <Label htmlFor="caption" className="text-base font-semibold">
                Caption
              </Label>
              <Textarea
                id="caption"
                placeholder="Write a caption for your video..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={200}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground text-right">
                {caption.length}/200
              </p>
            </div>

            {/* Submit button */}
            <Button
              type="submit"
              disabled={!videoFile || !caption.trim() || isUploading}
              className="w-full h-12 text-lg font-semibold gap-2"
              size="lg"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5" />
                  Post Video
                </>
              )}
            </Button>

            {createPostMutation.isError && (
              <Alert variant="destructive">
                <AlertDescription>
                  {createPostMutation.error instanceof Error
                    ? createPostMutation.error.message
                    : 'Failed to post video'}
                </AlertDescription>
              </Alert>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
