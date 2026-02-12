import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="p-4 space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search videos and creators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>

        {/* Search results placeholder */}
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? `Searching for "${searchQuery}"...` : 'Enter a search term to find videos and creators'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
