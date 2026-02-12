import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Home, Plus, User } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

type View = 'feed' | 'search' | 'profile' | 'stats' | 'create';

interface BottomNavProps {
  currentView: View;
  onNavigate: (view: View) => void;
}

export default function BottomNav({ currentView, onNavigate }: BottomNavProps) {
  const { identity } = useInternetIdentity();
  
  const isActive = (view: View) => currentView === view;

  return (
    <nav className="sticky bottom-0 z-50 w-full border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-around px-4 max-w-md mx-auto">
        {/* For You */}
        <Button
          variant={isActive('feed') ? 'default' : 'ghost'}
          size="lg"
          onClick={() => onNavigate('feed')}
          className="flex-col h-14 gap-1 px-6"
        >
          <Home className="h-5 w-5" />
          <span className="text-xs font-medium">For You</span>
        </Button>
        
        {/* Plus (Search) */}
        <Button
          variant={isActive('search') ? 'default' : 'ghost'}
          size="lg"
          onClick={() => onNavigate('search')}
          className="flex-col h-14 gap-1 px-6"
        >
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Plus className="h-5 w-5 text-primary-foreground" />
          </div>
        </Button>
        
        {/* Profile/Create */}
        <Button
          variant={isActive('profile') ? 'default' : 'ghost'}
          size="lg"
          onClick={() => onNavigate('profile')}
          className="flex-col h-14 gap-1 px-6"
        >
          {identity ? (
            <Avatar className="h-7 w-7 border-2">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                {identity.getPrincipal().toString().charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ) : (
            <User className="h-5 w-5" />
          )}
          <span className="text-xs font-medium">Profile</span>
        </Button>
      </div>
    </nav>
  );
}
