import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Key, ExternalLink, Check } from 'lucide-react';

const ApiKeySetup = () => {
  const [apiKey, setApiKey] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem('google_vision_api_key');
    setHasApiKey(!!storedKey);
  }, []);

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('google_vision_api_key', apiKey.trim());
      setHasApiKey(true);
      setApiKey('');
    }
  };

  const handleRemoveApiKey = () => {
    localStorage.removeItem('google_vision_api_key');
    setHasApiKey(false);
  };

  if (hasApiKey) {
    return (
      <Card className="p-4 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-green-600" />
            <span className="text-sm font-medium text-green-800 dark:text-green-200">
              Google Vision API configured
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRemoveApiKey}
            className="text-red-600 hover:text-red-700"
          >
            Remove Key
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center space-x-2">
        <Key className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Setup Google Vision API</h3>
      </div>
      
      <Alert>
        <AlertDescription>
          For best OCR accuracy, we recommend using Google Cloud Vision API. 
          <a 
            href="https://cloud.google.com/vision/docs/setup" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center ml-1 text-primary hover:underline"
          >
            Get your API key here
            <ExternalLink className="h-3 w-3 ml-1" />
          </a>
        </AlertDescription>
      </Alert>

      <div className="space-y-2">
        <Label htmlFor="api-key">Google Vision API Key</Label>
        <div className="flex space-x-2">
          <Input
            id="api-key"
            type="password"
            placeholder="Enter your Google Vision API key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="flex-1"
          />
          <Button 
            onClick={handleSaveApiKey}
            disabled={!apiKey.trim()}
          >
            Save
          </Button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        Your API key is stored locally in your browser and never sent to our servers.
      </div>
    </Card>
  );
};

export default ApiKeySetup;