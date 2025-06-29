
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, Trash2, PlayCircle } from 'lucide-react';
import { ImageFile } from '@/types/ImageTypes';

interface BatchControlsProps {
  images: ImageFile[];
  onExtractAll: () => void;
  onClearAll: () => void;
  onDownloadAll: () => void;
}

const BatchControls: React.FC<BatchControlsProps> = ({
  images,
  onExtractAll,
  onClearAll,
  onDownloadAll
}) => {
  const totalImages = images.length;
  const processedImages = images.filter(img => img.text && !img.isProcessing).length;
  const processingImages = images.filter(img => img.isProcessing).length;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {totalImages} image{totalImages !== 1 ? 's' : ''} uploaded
              </span>
            </div>
            {processedImages > 0 && (
              <div className="text-sm text-green-600">
                {processedImages} processed
              </div>
            )}
            {processingImages > 0 && (
              <div className="text-sm text-blue-600">
                {processingImages} processing...
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={onExtractAll}
              disabled={processingImages > 0}
              className="bg-black hover:bg-gray-800 text-white"
              size="sm"
            >
              <PlayCircle className="h-4 w-4 mr-2" />
              Extract All
            </Button>

            {processedImages > 0 && (
              <Button
                onClick={onDownloadAll}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Download All
              </Button>
            )}

            <Button
              onClick={onClearAll}
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BatchControls;
