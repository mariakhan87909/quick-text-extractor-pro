import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Pencil, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface RichTextDisplayProps {
  text: string;
  onChange: (text: string) => void;
  className?: string;
  style?: React.CSSProperties;
  isHighlighted?: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
  placeholder?: string;
}

// Combined regex: URLs (with or without protocol), and email addresses
const LINK_REGEX = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+|www\.[^\s<>"{}|\\^`\[\]]+\.[a-z]{2,}[^\s<>"{}|\\^`\[\]]*|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,})/gi;

const renderTextWithLinks = (text: string) => {
  const parts = text.split(LINK_REGEX);
  return parts.map((part, i) => {
    LINK_REGEX.lastIndex = 0;
    if (LINK_REGEX.test(part)) {
      LINK_REGEX.lastIndex = 0;
      // Determine href
      let href = part;
      if (part.includes('@') && !part.startsWith('http')) {
        href = `mailto:${part}`;
      } else if (!part.startsWith('http')) {
        href = `https://${part}`;
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:text-blue-600 underline underline-offset-2 break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

const RichTextDisplay: React.FC<RichTextDisplayProps> = ({
  text,
  onChange,
  className = '',
  style,
  isHighlighted = false,
  textareaRef,
  placeholder = 'Extracted text will appear here...',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const ref = textareaRef || internalRef;

  const hasLinks = URL_REGEX.test(text || '');
  // Reset regex
  URL_REGEX.lastIndex = 0;

  const handleToggle = useCallback(() => {
    setIsEditing((prev) => !prev);
  }, []);

  useEffect(() => {
    if (isEditing && ref.current) {
      ref.current.focus();
    }
  }, [isEditing, ref]);

  return (
    <div className="relative">
      {/* Toggle button */}
      {text && (
        <div className="absolute top-2 right-2 z-10">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 bg-background/80 backdrop-blur-sm border border-border shadow-sm hover:shadow-md"
            onClick={handleToggle}
            title={isEditing ? 'View mode' : 'Edit mode'}
          >
            {isEditing ? <Eye className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
          </Button>
        </div>
      )}

      {isEditing ? (
        <Textarea
          ref={ref as any}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          style={style}
          className={`font-mono text-sm resize-none focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none ${className} ${isHighlighted ? 'selection:bg-blue-500 selection:text-white' : ''}`}
          placeholder={placeholder}
        />
      ) : (
        <div
          style={style}
          className={`font-mono text-sm whitespace-pre-wrap overflow-auto border rounded-md bg-background p-3 ${className} cursor-text`}
          onClick={() => !hasLinks && setIsEditing(true)}
        >
          {text ? (
            renderTextWithLinks(text)
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(RichTextDisplay);
