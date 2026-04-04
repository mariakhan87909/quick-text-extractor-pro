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

// Detect URLs: with protocol, www., or domain-like patterns (e.g. pinterest.com/something)
const LINK_REGEX = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+|www\.[^\s<>"{}|\\^`\[\]]+\.[a-z]{2,}[^\s<>"{}|\\^`\[\]]*|[a-zA-Z0-9-]+\.[a-z]{2,}(?:\/[^\s<>"{}|\\^`\[\]]*)?)/gi;

// Validate that a match is actually a URL-like string (not just "word.word")
const isLikelyURL = (text: string): boolean => {
  // Has protocol or www → definitely a link
  if (/^https?:\/\//i.test(text) || /^www\./i.test(text)) return true;
  // Must have a known TLD and a path, or look like a real domain
  if (/^[a-zA-Z0-9-]+\.(com|org|net|io|co|info|biz|me|app|dev|edu|gov|xyz|tech|online|store|shop|site|us|uk|ca|au|de|fr|es|it|nl|ru|br|in|jp|kr|cn|za|ng|pk|bd|ph|vn|id|mx|ar|cl|co\.uk|co\.in|com\.br|com\.au|com\.pk)(\/[^\s]*)?$/i.test(text)) return true;
  return false;
};

const renderTextWithLinks = (text: string) => {
  const parts = text.split(LINK_REGEX);
  return parts.map((part, i) => {
    LINK_REGEX.lastIndex = 0;
    if (LINK_REGEX.test(part) && isLikelyURL(part)) {
      LINK_REGEX.lastIndex = 0;
      let href = part;
      if (!part.startsWith('http')) {
        href = `https://${part}`;
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:text-blue-600 break-all"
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

  const hasLinks = LINK_REGEX.test(text || '');
  LINK_REGEX.lastIndex = 0;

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
          style={{ ...style, minHeight: 0 }}
          className={`font-mono text-sm resize-none min-h-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none ${className} ${isHighlighted ? 'selection:bg-blue-500 selection:text-white' : ''}`}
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
