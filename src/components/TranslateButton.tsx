import React, { useState, useCallback } from 'react';
import { Languages, Loader2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const LANGUAGES = [
  { code: 'ur', label: 'اردو (Urdu)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'pt', label: 'Português (Portuguese)' },
  { code: 'ru', label: 'Русский (Russian)' },
  { code: 'zh', label: '中文 (Chinese)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'ko', label: '한국어 (Korean)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
  { code: 'it', label: 'Italiano (Italian)' },
  { code: 'nl', label: 'Nederlands (Dutch)' },
];

interface TranslateButtonProps {
  text: string;
  onTranslated: (translatedText: string) => void;
  className?: string;
}

const TranslateButton: React.FC<TranslateButtonProps> = ({ text, onTranslated, className }) => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [originalText, setOriginalText] = useState<string | null>(null);
  const { toast } = useToast();

  const handleTranslate = useCallback(async (langCode: string, langLabel: string) => {
    if (!text || isTranslating) return;

    // Save original before first translation
    if (!originalText) {
      setOriginalText(text);
    }

    setIsTranslating(true);
    try {
      const { data, error } = await supabase.functions.invoke('translate', {
        body: { text, targetLanguage: langLabel.split('(')[1]?.replace(')', '') || langLabel },
      });

      if (error) throw error;
      if (data?.translatedText) {
        onTranslated(data.translatedText);
        toast({ title: `Translated to ${langLabel.split('(')[1]?.replace(')', '') || langLabel}` });
      }
    } catch (err: any) {
      console.error('Translation error:', err);
      toast({ title: 'Translation failed', description: err.message || 'Please try again', variant: 'destructive' });
    } finally {
      setIsTranslating(false);
    }
  }, [text, isTranslating, originalText, onTranslated, toast]);

  const handleUndo = useCallback(() => {
    if (originalText) {
      onTranslated(originalText);
      setOriginalText(null);
      toast({ title: 'Restored original text' });
    }
  }, [originalText, onTranslated, toast]);

  return (
    <div className={`flex items-center gap-1 ${className || ''}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-8 md:h-9 w-8 md:w-9 shadow-sm hover:shadow-md bg-background border-border"
            disabled={!text || isTranslating}
          >
            {isTranslating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 max-h-64 overflow-y-auto">
          {LANGUAGES.map((lang) => (
            <DropdownMenuItem key={lang.code} onClick={() => handleTranslate(lang.code, lang.label)}>
              {lang.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {originalText && (
        <Button
          variant="outline"
          size="icon"
          className="h-8 md:h-9 w-8 md:w-9 shadow-sm hover:shadow-md bg-background border-border"
          onClick={handleUndo}
          title="Restore original"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default TranslateButton;
