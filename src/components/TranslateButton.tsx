import React, { useState, useCallback } from 'react';
import { Languages, Loader2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const LANGUAGES = [
  { code: 'en', label: 'English (English)' },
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
  inline?: boolean;
  isMobile?: boolean;
}

const TranslateButton: React.FC<TranslateButtonProps> = ({ text, onTranslated, className, inline = false, isMobile = false }) => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [originalText, setOriginalText] = useState<string | null>(null);
  const [selectKey, setSelectKey] = useState(0);
  const { toast } = useToast();

  const handleTranslate = useCallback(async (langCode: string, langLabel: string) => {
    if (!text || isTranslating) return;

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
      setSelectKey(prev => prev + 1);
      toast({ title: 'Restored original text' });
    }
  }, [originalText, onTranslated, toast]);

  if (inline) {
    return (
      <div className={`flex items-center gap-2 ${className || ''}`}>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          {isTranslating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Languages className="h-4 w-4" />
          )}
          <span className="text-sm font-medium">Translate:</span>
        </div>
        <Select
          key={selectKey}
          disabled={!text || isTranslating}
          onValueChange={(val) => {
            const lang = LANGUAGES.find(l => l.code === val);
            if (lang) handleTranslate(lang.code, lang.label);
          }}
        >
          <SelectTrigger className="w-[130px] h-8 text-sm bg-background border-border">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent side="bottom" sideOffset={6} avoidCollisions={false} className="max-h-64">
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {originalText && (
          isMobile ? (
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 shadow-sm hover:shadow-md bg-background border-border"
              onClick={handleUndo}
              title="Restore original"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2 shadow-sm hover:shadow-md bg-background border-border"
              onClick={handleUndo}
              title="Restore original"
            >
              <Undo2 className="h-3.5 w-3.5 mr-1" />
              <span className="text-xs">Undo</span>
            </Button>
          )
        )}
      </div>
    );
  }

  // Icon-only mode
  return (
    <div className={`flex items-center gap-1 ${className || ''}`}>
      <Select
        key={selectKey}
        disabled={!text || isTranslating}
        onValueChange={(val) => {
          const lang = LANGUAGES.find(l => l.code === val);
          if (lang) handleTranslate(lang.code, lang.label);
        }}
      >
        <SelectTrigger className="w-8 h-8 md:h-9 md:w-9 p-0 justify-center shadow-sm hover:shadow-md bg-background border-border [&>svg:last-child]:hidden">
          {isTranslating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
        </SelectTrigger>
        <SelectContent side="bottom" sideOffset={6} avoidCollisions={false} align="end" className="max-h-64">
          {LANGUAGES.map((lang) => (
            <SelectItem key={lang.code} value={lang.code}>
              {lang.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
