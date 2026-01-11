
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ProcessingOptions as ProcessingOptionsType } from '@/types/ImageTypes';
import { Settings, Zap, RotateCcw, Filter, Table, Languages } from 'lucide-react';

interface ProcessingOptionsProps {
  options: ProcessingOptionsType;
  onChange: (options: ProcessingOptionsType) => void;
}

const ProcessingOptions: React.FC<ProcessingOptionsProps> = ({ options, onChange }) => {
  const handleToggle = (key: keyof ProcessingOptionsType) => {
    onChange({
      ...options,
      [key]: !options[key]
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Processing Options
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between space-x-2">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-primary" />
              <Label htmlFor="enhance-image" className="text-sm font-medium">
                Auto Enhancement
              </Label>
            </div>
            <Switch
              id="enhance-image"
              checked={options.enhanceImage}
              onCheckedChange={() => handleToggle('enhanceImage')}
            />
          </div>

          <div className="flex items-center justify-between space-x-2">
            <div className="flex items-center space-x-2">
              <RotateCcw className="h-4 w-4 text-primary" />
              <Label htmlFor="correct-rotation" className="text-sm font-medium">
                Rotation Correction
              </Label>
            </div>
            <Switch
              id="correct-rotation"
              checked={options.correctRotation}
              onCheckedChange={() => handleToggle('correctRotation')}
            />
          </div>

          <div className="flex items-center justify-between space-x-2">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-primary" />
              <Label htmlFor="reduce-noise" className="text-sm font-medium">
                Noise Reduction
              </Label>
            </div>
            <Switch
              id="reduce-noise"
              checked={options.reduceNoise}
              onCheckedChange={() => handleToggle('reduceNoise')}
            />
          </div>

          <div className="flex items-center justify-between space-x-2">
            <div className="flex items-center space-x-2">
              <Table className="h-4 w-4 text-primary" />
              <Label htmlFor="detect-tables" className="text-sm font-medium">
                Table Detection
              </Label>
            </div>
            <Switch
              id="detect-tables"
              checked={options.detectTables}
              onCheckedChange={() => handleToggle('detectTables')}
            />
          </div>

          <div className="flex items-center justify-between space-x-2">
            <div className="flex items-center space-x-2">
              <Languages className="h-4 w-4 text-primary" />
              <Label htmlFor="fix-urdu-arabic" className="text-sm font-medium">
                Fix Urdu/Arabic Spacing
              </Label>
            </div>
            <Switch
              id="fix-urdu-arabic"
              checked={options.fixUrduArabicSpacing}
              onCheckedChange={() => handleToggle('fixUrduArabicSpacing')}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProcessingOptions;
