import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, DollarSign, Shield, Clock } from 'lucide-react';

interface AIProviderSelectorProps {
  onProviderSelect: (provider: 'openai' | 'huggingface') => void;
  isLoading?: boolean;
}

export const AIProviderSelector = ({ onProviderSelect, isLoading = false }: AIProviderSelectorProps) => {
  const [selectedProvider, setSelectedProvider] = useState<'openai' | 'huggingface' | null>(null);

  const handleSelect = (provider: 'openai' | 'huggingface') => {
    setSelectedProvider(provider);
    onProviderSelect(provider);
  };

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold mb-2">Choose AI Provider</h3>
        <p className="text-sm text-muted-foreground">
          Select which AI service to use for parsing your resume
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* OpenAI Option */}
        <Card 
          className={`cursor-pointer transition-all hover:shadow-md ${
            selectedProvider === 'openai' ? 'ring-2 ring-primary' : ''
          }`}
          onClick={() => !isLoading && handleSelect('openai')}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">OpenAI GPT-4o</CardTitle>
              <Badge variant="default">Recommended</Badge>
            </div>
            <CardDescription>Premium AI parsing with excellent accuracy</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Zap className="h-4 w-4 text-green-500" />
              <span>Excellent accuracy</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-blue-500" />
              <span>Fast processing</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-orange-500" />
              <span>~$0.01-0.03 per resume</span>
            </div>
          </CardContent>
        </Card>

        {/* Hugging Face Option */}
        <Card 
          className={`cursor-pointer transition-all hover:shadow-md ${
            selectedProvider === 'huggingface' ? 'ring-2 ring-primary' : ''
          }`}
          onClick={() => !isLoading && handleSelect('huggingface')}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Hugging Face</CardTitle>
              <Badge variant="secondary">Free</Badge>
            </div>
            <CardDescription>Free AI parsing for testing and development</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-green-500" />
              <span>Completely free</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4 text-blue-500" />
              <span>Open source models</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-yellow-500" />
              <span>Rate limited (~100/hour)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {selectedProvider && (
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>
              Selected: <strong>{selectedProvider === 'openai' ? 'OpenAI GPT-4o' : 'Hugging Face'}</strong>
            </span>
          </div>
          {selectedProvider === 'huggingface' && (
            <p className="text-xs text-muted-foreground mt-2">
              Note: Free tier has rate limits. If you hit limits, try again later or switch to OpenAI.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
