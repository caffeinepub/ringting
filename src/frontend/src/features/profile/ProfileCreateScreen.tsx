import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { BarChart3, Video, LogIn } from 'lucide-react';
import { requireSignIn } from '../../utils/requireSignIn';
import { toast } from 'sonner';

type View = 'feed' | 'search' | 'profile' | 'stats' | 'create';

interface ProfileCreateScreenProps {
  onNavigate: (view: View) => void;
}

export default function ProfileCreateScreen({ onNavigate }: ProfileCreateScreenProps) {
  const { identity, login, loginStatus } = useInternetIdentity();

  const handleStats = () => {
    if (!requireSignIn(identity)) return;
    onNavigate('stats');
  };

  const handleCreate = () => {
    if (!requireSignIn(identity)) return;
    onNavigate('create');
  };

  const handleSignIn = async () => {
    try {
      await login();
      toast.success('Logged in successfully');
    } catch (error: any) {
      toast.error('Failed to log in');
    }
  };

  if (!identity) {
    return (
      <div className="w-full h-full flex items-center justify-center p-4">
        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <LogIn className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Sign in to continue</CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleSignIn}
              disabled={loginStatus === 'logging-in'}
              className="w-full h-12 gap-2"
              size="lg"
            >
              <LogIn className="h-5 w-5" />
              {loginStatus === 'logging-in' ? 'Signing in...' : 'Sign in'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const principalInitial = identity.getPrincipal().toString().charAt(0).toUpperCase();
  const principalShort = identity.getPrincipal().toString().slice(0, 12) + '...';

  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Profile header */}
        <Card>
          <CardContent className="pt-6 text-center space-y-4">
            <Avatar className="h-24 w-24 mx-auto border-4">
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
                {principalInitial}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold">{principalShort}</h2>
              <p className="text-sm text-muted-foreground">Your Profile</p>
            </div>
          </CardContent>
        </Card>

        {/* Statistics button */}
        <Button
          onClick={handleStats}
          variant="outline"
          className="w-full h-16 gap-3 text-lg"
          size="lg"
        >
          <BarChart3 className="h-6 w-6" />
          Statistics
        </Button>

        {/* Large RT Create button */}
        <Card className="border-4 border-primary bg-primary/5">
          <CardContent className="p-6">
            <Button
              onClick={handleCreate}
              className="w-full h-20 gap-3 text-2xl font-black"
              size="lg"
            >
              <div className="text-3xl">RT</div>
              <Video className="h-8 w-8" />
              Create Video
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
