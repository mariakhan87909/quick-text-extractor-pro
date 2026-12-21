import React, { useState, useRef, useCallback } from 'react';
import { Pencil, Eye, Undo2 } from 'lucide-react';

interface RichTextDisplayProps {
  text: string;
  onChange: (text: string) => void;
  className?: string;
  style?: React.CSSProperties;
  isHighlighted?: boolean;
  reviewImage?: string;
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
  placeholder?: string;
}

const LINK_PATTERN = 'https?:\\/\\/[^\\s<>"{}|\\\\^`\\[\\]*]+|www\\.[^\\s<>"{}|\\\\^`\\[\\]*]+\\.[a-z]{2,}[^\\s<>"{}|\\\\^`\\[\\]*]*|[a-zA-Z0-9-]+\\.[a-z]{2,}(?:\\/[^\\s<>"{}|\\\\^`\\[\\]*]*)?';
const EMAIL_PATTERN = '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
const LINK_REGEX = new RegExp(`^(?:${LINK_PATTERN})$`, 'i');
const EMAIL_REGEX = new RegExp(`^(?:${EMAIL_PATTERN})$`, 'i');
const COMBINED_REGEX = new RegExp(`(?:${EMAIL_PATTERN})|(?:${LINK_PATTERN})`, 'gi');

const isLikelyURL = (text: string): boolean => {
  if (/^https?:\/\//i.test(text) || /^www\./i.test(text)) return true;
  if (/^[a-zA-Z0-9-]+\.(com|org|net|io|co|info|biz|me|app|dev|edu|gov|xyz|tech|online|store|shop|site|us|uk|ca|au|de|fr|es|it|nl|ru|br|in|jp|kr|cn|za|ng|pk|bd|ph|vn|id|mx|ar|cl|co\.uk|co\.in|com\.br|com\.au|com\.pk)(\/[^\s]*)?$/i.test(text)) return true;
  return false;
};

const isEmail = (text: string): boolean => {
  return EMAIL_REGEX.test(text) && text.includes('@');
};

const getTextSegments = (text: string) => {
  const segments: Array<{ text: string; isMatch: boolean }> = [];
  let lastIndex = 0;

  for (const match of text.matchAll(COMBINED_REGEX)) {
    const matchText = match[0];
    const start = match.index ?? 0;

    if (start > lastIndex) {
      segments.push({ text: text.slice(lastIndex, start), isMatch: false });
    }

    segments.push({ text: matchText, isMatch: true });
    lastIndex = start + matchText.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isMatch: false });
  }

  return segments;
};

const renderTextWithLinks = (text: string) => {
  const parts = getTextSegments(text);
  return parts.filter((part) => part.text).map((part, i) => {
    if (!part.isMatch) {
      return <span key={i}>{part.text}</span>;
    }

    if (isEmail(part.text)) {
      return (
        <a
          key={i}
          href={`mailto:${part.text}`}
          className="text-green-600 hover:text-green-700 underline break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {part.text}
        </a>
      );
    }
    if (LINK_REGEX.test(part.text) && isLikelyURL(part.text)) {
      let href = part.text;
      if (!part.text.startsWith('http')) {
        href = `https://${part.text}`;
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-500 hover:text-violet-600 break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {part.text}
        </a>
      );
    }
    return <span key={i}>{part.text}</span>;
  });
};

const RichTextDisplay: React.FC<RichTextDisplayProps> = ({
  text,
  onChange,
  reviewImage,
  className = '',
  style,
  placeholder = 'Extracted text will appear here...',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const originalTextRef = useRef<string | null>(null);
  const hasChanges = isEditing && originalTextRef.current !== null && text !== originalTextRef.current;

  const handleToggleEdit = useCallback(() => {
    if (!isEditing) {
      // Entering edit mode - save original
      originalTextRef.current = text;
    } else {
      // Leaving edit mode
      originalTextRef.current = null;
    }
    setIsEditing(!isEditing);
  }, [isEditing, text]);

  const handleUndo = useCallback(() => {
    if (originalTextRef.current !== null) {
      onChange(originalTextRef.current);
    }
  }, [onChange]);

  return (
    <div className={`relative ${className}`}>
      {reviewImage && (
        <div className="mb-2 rounded-md border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950">
          <p role="status" className="text-sm text-amber-900 dark:text-amber-100">
            Check the letters and digits against the original. Use the pencil to edit before copying.
          </p>
          <img src={reviewImage} alt="Original for comparison" className="mt-2 max-h-36 w-full object-contain" />
        </div>
      )}
      {isEditing ? (
        <div className="relative">
          <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
            {hasChanges && (
              <button
                onClick={handleUndo}
                className="p-1 sm:p-1.5 rounded-md transition-colors bg-destructive/10 hover:bg-destructive/20 text-destructive"
                title="Undo changes"
              >
                <Undo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            )}
            <button
              onClick={handleToggleEdit}
              className="p-1 sm:p-1.5 rounded-md transition-colors bg-foreground text-background hover:bg-foreground/90"
              title="View mode"
            >
              <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          style={style}
            className="font-mono text-sm whitespace-pre-wrap w-full border rounded-md bg-background p-3 pr-16 sm:pr-20 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
          placeholder={placeholder}
        />
        </div>
      ) : (
        <div className="relative">
          {text && (
            <div className="absolute top-2 right-2 z-10">
              <button
                onClick={handleToggleEdit}
                className="p-1 sm:p-1.5 rounded-md transition-colors bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground"
                title="Edit mode"
              >
                <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>
          )}
          <div
            style={style}
            className="font-mono text-sm whitespace-pre-wrap overflow-auto border rounded-md bg-background p-3 pr-12 sm:pr-14"
          >
            {text ? (
              reviewImage ? <span className="break-all">{text}</span> : renderTextWithLinks(text)
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(RichTextDisplay);
