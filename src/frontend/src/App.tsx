import { useEffect, useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetAppBranding } from './state/appBranding';
import BrandingStep from './components/BrandingStep';
import AppShell from './components/AppShell';
import FeedScreen from './features/feed/FeedScreen';
import SearchScreen from './features/search/SearchScreen';
import ProfileCreateScreen from './features/profile/ProfileCreateScreen';
import StatsScreen from './features/profile/StatsScreen';
import CreateFlowScreen from './features/create/CreateFlowScreen';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

type View = 'feed' | 'search' | 'profile' | 'stats' | 'create';

export default function App() {
  const { appName } = useGetAppBranding();
  const { identity } = useInternetIdentity();
  const [currentView, setCurrentView] = useState<View>('feed');

  // Update document title when app name changes
  useEffect(() => {
    if (appName) {
      document.title = appName;
    }
  }, [appName]);

  // Show branding step if no app name is set
  if (!appName) {
    return (
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <BrandingStep />
        <Toaster />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <AppShell currentView={currentView} onNavigate={setCurrentView}>
        {currentView === 'feed' && <FeedScreen />}
        {currentView === 'search' && <SearchScreen />}
        {currentView === 'profile' && <ProfileCreateScreen onNavigate={setCurrentView} />}
        {currentView === 'stats' && <StatsScreen onBack={() => setCurrentView('profile')} />}
        {currentView === 'create' && <CreateFlowScreen onSuccess={() => setCurrentView('feed')} onCancel={() => setCurrentView('profile')} />}
      </AppShell>
      <Toaster />
    </ThemeProvider>
  );
}
