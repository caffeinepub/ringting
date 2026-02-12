import { useState } from 'react';
import { useGetAppBranding } from '../state/appBranding';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const PRESET_NAMES = [
  'VibeClip',
  'SnapFlow',
  'ReelWave',
  'ClipVerse',
  'FlashFeed',
  'MomentHub'
];

export default function BrandingStep() {
  const { updateAppName } = useGetAppBranding();
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [customName, setCustomName] = useState('');

  const handleConfirm = () => {
    const finalName = customName.trim() || selectedPreset;
    if (finalName) {
      updateAppName(finalName);
    }
  };

  const isValid = customName.trim() || selectedPreset;

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage: 'url(/assets/generated/brand-hero-bg.dim_1600x900.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      
      <Card className="w-full max-w-2xl relative z-10 border-2">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-4xl font-bold bg-gradient-to-r from-accent-foreground to-primary bg-clip-text text-transparent">
            Name Your Platform
          </CardTitle>
          <CardDescription className="text-lg">
            Choose a name for your short-video community
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Pick a preset name</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PRESET_NAMES.map((name) => (
                <Button
                  key={name}
                  variant={selectedPreset === name ? 'default' : 'outline'}
                  className="h-12 text-base font-medium"
                  onClick={() => {
                    setSelectedPreset(name);
                    setCustomName('');
                  }}
                >
                  {name}
                </Button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="custom-name" className="text-base font-semibold">
              Create your own name
            </Label>
            <Input
              id="custom-name"
              placeholder="Enter a custom name..."
              value={customName}
              onChange={(e) => {
                setCustomName(e.target.value);
                setSelectedPreset(null);
              }}
              className="h-12 text-base"
              maxLength={30}
            />
          </div>

          <Button
            onClick={handleConfirm}
            disabled={!isValid}
            className="w-full h-12 text-lg font-semibold"
            size="lg"
          >
            Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
