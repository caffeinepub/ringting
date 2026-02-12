import { ReactNode } from 'react';
import { useGetAppBranding } from '../state/appBranding';
import BottomNav from './BottomNav';
import SettingsMenuRT from './SettingsMenuRT';
import { Heart } from 'lucide-react';

type View = 'feed' | 'search' | 'profile' | 'stats' | 'create';

interface AppShellProps {
  children: ReactNode;
  currentView: View;
  onNavigate: (view: View) => void;
}

export default function AppShell({ children, currentView, onNavigate }: AppShellProps) {
  const { appName } = useGetAppBranding();
  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(window.location.hostname || 'unknown-app');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header with RT settings */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img 
              src="/assets/generated/brand-icon.dim_512x512.png" 
              alt="App icon"
              className="h-8 w-8 rounded-lg"
            />
            <span className="text-lg font-bold">{appName}</span>
          </div>
          
          <SettingsMenuRT />
        </div>
      </header>

      {/* Main content - centered phone-like rectangle */}
      <main className="flex-1 relative flex items-center justify-center bg-muted/20">
        <div className="w-full max-w-md h-full">
          {children}
        </div>
      </main>

      {/* Bottom navigation */}
      <BottomNav currentView={currentView} onNavigate={onNavigate} />

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-4">
        <div className="container px-4">
          <p className="text-center text-sm text-muted-foreground flex items-center justify-center gap-1.5">
            Built with <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
