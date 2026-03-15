import React, { useState, useEffect } from 'react';
import { FileText, Users, Zap } from 'lucide-react';

const UsageCounter: React.FC = () => {
  const [count, setCount] = useState(0);
  const targetCount = 52847; // Base count + real-time will be added later

  useEffect(() => {
    // Animate counter on mount
    const duration = 2000;
    const steps = 60;
    const increment = targetCount / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= targetCount) {
        setCount(targetCount);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 py-6 px-4">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-primary/10">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div>
          <div className="text-xl md:text-2xl font-bold text-foreground">{count.toLocaleString()}+</div>
          <div className="text-xs text-muted-foreground">Images Converted</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-green-500/10">
          <Users className="h-5 w-5 text-green-500" />
        </div>
        <div>
          <div className="text-xl md:text-2xl font-bold text-foreground">12,400+</div>
          <div className="text-xs text-muted-foreground">Happy Users</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-lg bg-orange-500/10">
          <Zap className="h-5 w-5 text-orange-500" />
        </div>
        <div>
          <div className="text-xl md:text-2xl font-bold text-foreground">99.2%</div>
          <div className="text-xs text-muted-foreground">Accuracy Rate</div>
        </div>
      </div>
    </div>
  );
};

export default UsageCounter;
