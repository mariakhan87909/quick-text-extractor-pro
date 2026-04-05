import React, { useState } from 'react';
import { X } from 'lucide-react';

interface ShareGateModalProps {
  open: boolean;
  onClose: () => void;
  onSkip: () => void;
}

const SHARE_URL = 'https://www.advimagetotext.com/pdf-to-word';
const SHARE_TEXT = 'Convert PDF to Word for free — try this amazing tool!';

const ShareGateModal: React.FC<ShareGateModalProps> = ({ open, onClose, onSkip }) => {
  const [shared, setShared] = useState(false);

  if (!open) return null;

  const handleShare = (platform: 'twitter' | 'facebook' | 'linkedin') => {
    let url = '';
    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(SHARE_URL)}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SHARE_URL)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SHARE_URL)}`;
        break;
    }
    window.open(url, '_blank', 'width=600,height=400');
    setShared(true);
    // Mark as shared in localStorage
    localStorage.setItem('pdf2word_shared', 'true');
    setTimeout(() => onClose(), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="relative bg-background rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-8 text-center animate-in fade-in zoom-in-95 duration-200">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">Share to Continue</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Share this tool on social media to unlock access and continue converting your files.
        </p>

        {/* Social buttons */}
        <div className="bg-muted/30 rounded-xl p-5 flex items-center justify-center gap-5 mb-5">
          {/* X / Twitter */}
          <button
            onClick={() => handleShare('twitter')}
            className="w-14 h-14 rounded-xl bg-black text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md"
          >
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </button>
          {/* Facebook */}
          <button
            onClick={() => handleShare('facebook')}
            className="w-14 h-14 rounded-xl bg-[#1877F2] text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md"
          >
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          </button>
          {/* LinkedIn */}
          <button
            onClick={() => handleShare('linkedin')}
            className="w-14 h-14 rounded-xl bg-[#0A66C2] text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md"
          >
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </button>
        </div>

        {/* Skip */}
        <button
          onClick={() => {
            localStorage.setItem('pdf2word_shared', 'true');
            onSkip();
          }}
          className="text-sm text-muted-foreground/60 hover:text-muted-foreground transition-colors"
        >
          skip
        </button>
      </div>
    </div>
  );
};

export default ShareGateModal;
