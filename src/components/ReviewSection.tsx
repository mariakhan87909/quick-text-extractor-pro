
import { SITE_URL } from "@/lib/site";
import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface ReviewSectionProps {
  className?: string;
}

// Type definition for a review
interface Review {
  rating: number;
  text: string;
  date: Date;
}

const ReviewSection = ({ className }: ReviewSectionProps) => {
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>('');
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const { toast } = useToast();

  // Load stored reviews from localStorage on component mount
  useEffect(() => {
    try {
      const storedReviews = localStorage.getItem('appReviews');
      if (storedReviews) {
        const parsedReviews = JSON.parse(storedReviews);
        // Convert string dates back to Date objects
        const reviewsWithDates = parsedReviews.map((review: any) => ({
          ...review,
          date: new Date(review.date)
        }));
        setReviews(reviewsWithDates);
      }
    } catch (error) {
      console.error('Error loading reviews from localStorage:', error);
    }
  }, []);

  // Calculate average rating from all reviews
  const averageRating = reviews.length > 0 
    ? parseFloat((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
    : 0;

  // Total number of reviews
  const totalReviews = reviews.length;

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

    // Create new review
    const newReview: Review = {
      rating: userRating,
      text: reviewText,
      date: new Date()
    };

    // Add review to state
    const updatedReviews = [...reviews, newReview];
    setReviews(updatedReviews);

    // Save to localStorage
    try {
      localStorage.setItem('appReviews', JSON.stringify(updatedReviews));
    } catch (error) {
      console.error('Error saving reviews to localStorage:', error);
    }
    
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
            "url": SITE_URL,
            "applicationCategory": "Utility",
            "operatingSystem": "Web Browser",
            ...(totalReviews > 0
              ? {
                  "aggregateRating": {
                    "@type": "AggregateRating",
                    "ratingValue": averageRating,
                    "reviewCount": totalReviews,
                    "bestRating": 5,
                    "worstRating": 1
                  }
                }
              : {}),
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

            {/* Only show overall rating if there are reviews */}
            {totalReviews > 0 && (
              <div className="mt-8 pt-6 border-t border-border">
                <div className="flex justify-center items-center space-x-2 mb-2">
                  {renderStars(averageRating)}
                  <span className="text-lg font-semibold ml-2">{averageRating}</span>
                </div>
                <p className="text-muted-foreground">
                  ({totalReviews.toLocaleString()} {totalReviews === 1 ? 'review' : 'reviews'})
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default ReviewSection;
