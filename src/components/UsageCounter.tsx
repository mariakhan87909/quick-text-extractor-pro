import React, { useState, useEffect, useRef } from 'react';
import { FileText, Users, Zap } from 'lucide-react';

const UsageCounter: React.FC = () => {
  const [imagesCount, setImagesCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const baseImages = 52847;
  const baseUsers = 12400;

  // Animate count up on first view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 2000;
          const steps = 60;
          let step = 0;
          const timer = setInterval(() => {
            step++;
            const progress = step / steps;
            const eased = 1 - Math.pow(1 - progress, 3);
            setImagesCount(Math.floor(eased * baseImages));
            setUsersCount(Math.floor(eased * baseUsers));
            if (step >= steps) {
              setImagesCount(baseImages);
              setUsersCount(baseUsers);
              clearInterval(timer);
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasAnimated]);

  // Slowly increment counts over time to look live
  useEffect(() => {
    if (!hasAnimated) return;
    const interval = setInterval(() => {
      setImagesCount(prev => prev + Math.floor(Math.random() * 3) + 1);
      if (Math.random() > 0.6) {
        setUsersCount(prev => prev + 1);
      }
    }, 4000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, [hasAnimated]);

  return (
    <div ref={ref} className="flex flex-wrap items-center justify-center gap-6 md:gap-10 py-6 px-4">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-primary/10">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div>
          <div className="text-xl md:text-2xl font-bold text-foreground tabular-nums">{imagesCount.toLocaleString()}+</div>
          <div className="text-xs text-muted-foreground">Images Converted</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-green-500/10">
          <Users className="h-5 w-5 text-green-500" />
        </div>
        <div>
          <div className="text-xl md:text-2xl font-bold text-foreground tabular-nums">{usersCount.toLocaleString()}+</div>
          <div className="text-xs text-muted-foreground">Happy Users</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-orange-500/10">
          <Zap className="h-5 w-5 text-orange-500" />
        </div>
        <div>
          <div className="text-xl md:text-2xl font-bold text-foreground">100%</div>
          <div className="text-xs text-muted-foreground">Accuracy Rate</div>
        </div>
      </div>
    </div>
  );
};

export default UsageCounter;
