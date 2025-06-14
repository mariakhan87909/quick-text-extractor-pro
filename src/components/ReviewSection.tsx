
import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface ReviewSectionProps {
  className?: string;
}

const ReviewSection = ({ className }: ReviewSectionProps) => {
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>('');
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const { toast } = useToast();

  // Mock data - in a real app, this would come from your backend
  const totalReviews = 5659;
  const averageRating = 4.7;

  const handleStarClick = (rating: number) => {
    setUserRating(rating);
  };

  const handleStarHover = (rating: number) => {
    setHoverRating(rating);
  };

  const handleStarLeave = () => {
    setHoverRating(0);
  };

  const submitReview = () => {
    if (userRating === 0) {
      toast({
        title: "Please select a rating",
        description: "You need to provide a star rating to submit your review.",
        variant: "destructive"
      });
      return;
    }

    // In a real app, you would send this data to your backend
    console.log('Submitting review:', { rating: userRating, text: reviewText });
    
    setHasSubmitted(true);
    toast({
      title: "Thank you for your feedback!",
      description: "Your review has been submitted successfully."
    });
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return Array.from({ length: 5 }, (_, index) => {
      const starNumber = index + 1;
      const isFilled = interactive 
        ? starNumber <= (hoverRating || userRating)
        : starNumber <= rating;

      return (
        <Star
          key={index}
          className={`h-6 w-6 ${
            interactive ? 'cursor-pointer' : ''
          } transition-colors ${
            isFilled 
              ? 'fill-yellow-400 text-yellow-400' 
              : 'text-gray-300'
          }`}
          onClick={interactive ? () => handleStarClick(starNumber) : undefined}
          onMouseEnter={interactive ? () => handleStarHover(starNumber) : undefined}
          onMouseLeave={interactive ? handleStarLeave : undefined}
        />
      );
    });
  };

  return (
    <>
      {/* JSON-LD Schema for Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "Image to Text Converter",
            "description": "Advanced AI-powered OCR tool for extracting text from images",
            "url": window.location.origin,
            "applicationCategory": "Utility",
            "operatingSystem": "Web Browser",
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": averageRating,
              "reviewCount": totalReviews,
              "bestRating": 5,
              "worstRating": 1
            },
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            }
          })
        }}
      />

      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="text-2xl font-semibold mb-2">Give Feedback</h3>
            <p className="text-muted-foreground mb-6">How would you rate your experience?</p>

            {!hasSubmitted ? (
              <div className="space-y-6">
                {/* Interactive Rating Stars */}
                <div className="flex justify-center space-x-1">
                  {renderStars(userRating, true)}
                </div>

                {/* Review Text Area */}
                <Textarea
                  placeholder="Tell us about your experience (optional)"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="max-w-md mx-auto"
                />

                {/* Submit Button */}
                <Button 
                  onClick={submitReview}
                  className="px-8"
                >
                  Submit Review
                </Button>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-green-600 mb-2">✓ Thank you for your feedback!</div>
                <p className="text-muted-foreground">Your review helps us improve our service.</p>
              </div>
            )}

            {/* Overall Rating Display */}
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex justify-center items-center space-x-2 mb-2">
                {renderStars(averageRating)}
                <span className="text-lg font-semibold ml-2">{averageRating}</span>
              </div>
              <p className="text-muted-foreground">
                ({totalReviews.toLocaleString()} reviews)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default ReviewSection;
