import React, { useState } from 'react';
import { Pencil, Eye } from 'lucide-react';

interface RichTextDisplayProps {
  text: string;
  onChange: (text: string) => void;
  className?: string;
  style?: React.CSSProperties;
  isHighlighted?: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
  placeholder?: string;
}

const LINK_REGEX = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+|www\.[^\s<>"{}|\\^`\[\]]+\.[a-z]{2,}[^\s<>"{}|\\^`\[\]]*|[a-zA-Z0-9-]+\.[a-z]{2,}(?:\/[^\s<>"{}|\\^`\[\]]*)?)/gi;
const EMAIL_REGEX = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
const COMBINED_REGEX = new RegExp(`(${EMAIL_REGEX.source}|${LINK_REGEX.source})`, 'gi');

const isLikelyURL = (text: string): boolean => {
  if (/^https?:\/\//i.test(text) || /^www\./i.test(text)) return true;
  if (/^[a-zA-Z0-9-]+\.(com|org|net|io|co|info|biz|me|app|dev|edu|gov|xyz|tech|online|store|shop|site|us|uk|ca|au|de|fr|es|it|nl|ru|br|in|jp|kr|cn|za|ng|pk|bd|ph|vn|id|mx|ar|cl|co\.uk|co\.in|com\.br|com\.au|com\.pk)(\/[^\s]*)?$/i.test(text)) return true;
  return false;
};

const isEmail = (text: string): boolean => {
  EMAIL_REGEX.lastIndex = 0;
  return EMAIL_REGEX.test(text) && text.includes('@');
};

const renderTextWithLinks = (text: string) => {
  const parts = text.split(COMBINED_REGEX);
  return parts.filter(Boolean).map((part, i) => {
    if (isEmail(part)) {
      return (
        <a
          key={i}
          href={`mailto:${part}`}
          className="text-green-600 hover:text-green-700 underline break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }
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
  placeholder = 'Extracted text will appear here...',
}) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className={`relative ${className}`}>
      {/* Edit toggle button - top right corner */}
      {text && (
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`absolute top-2 right-4 z-10 p-1.5 rounded-md transition-colors ${isEditing ? 'bg-foreground text-background hover:bg-foreground/90' : 'bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground'}`}
          title={isEditing ? 'View mode' : 'Edit mode'}
        >
          {isEditing ? <Eye className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
        </button>
      )}

      {isEditing ? (
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          style={style}
          className="font-mono text-sm whitespace-pre-wrap w-full border rounded-md bg-background p-3 pr-10 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
          placeholder={placeholder}
        />
      ) : (
        <div
          style={style}
          className="font-mono text-sm whitespace-pre-wrap overflow-auto border rounded-md bg-background p-3 pr-10"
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
