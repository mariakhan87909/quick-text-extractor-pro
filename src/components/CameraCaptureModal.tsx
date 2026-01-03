import React, { useEffect, useRef, useState } from "react";
import { Camera, X, RotateCcw, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

type CameraCaptureModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
};

export default function CameraCaptureModal({
  open,
  onOpenChange,
  onCapture,
}: CameraCaptureModalProps) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    try {
      setIsStarting(true);
      setCapturedImage(null);
      setCapturedFile(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        toast({
          title: "Camera not supported",
          description: "Your browser does not support camera access.",
          variant: "destructive",
        });
        onOpenChange(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
        },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (video) {
        video.setAttribute("playsinline", "true");
        (video as HTMLVideoElement & { srcObject?: MediaStream }).srcObject = stream;
        await video.play();
      }
    } catch (err) {
      console.error("Camera start failed", err);
      toast({
        title: "Could not open camera",
        description: "Please allow camera permission and try again.",
        variant: "destructive",
      });
      onOpenChange(false);
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => {
    if (!open) {
      stopStream();
      setCapturedImage(null);
      setCapturedFile(null);
      return;
    }

    startCamera();

    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      setIsCapturing(true);

      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      ctx.drawImage(video, 0, 0, width, height);

      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Failed to capture"))),
          "image/jpeg",
          0.92
        );
      });

      const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
        type: blob.type,
      });

      // Stop camera and show preview
      stopStream();
      setCapturedImage(canvas.toDataURL("image/jpeg", 0.92));
      setCapturedFile(file);
    } catch (err) {
      console.error("Capture failed", err);
      toast({
        title: "Capture failed",
        description: "Could not capture photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedFile(null);
    startCamera();
  };

  const handleUsePhoto = () => {
    if (capturedFile) {
      onCapture(capturedFile);
      toast({
        title: "Photo selected",
        description: "Image captured successfully.",
      });
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{capturedImage ? "Preview" : "Camera"}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
          <DialogDescription>
            {capturedImage ? "Review your photo before using it." : "Take a photo and use it for OCR."}
          </DialogDescription>
        </DialogHeader>

        <div className="relative overflow-hidden rounded-md border bg-muted">
          <div className="aspect-video">
            {capturedImage ? (
              <img
                src={capturedImage}
                alt="Captured"
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            )}
          </div>
          {isStarting && !capturedImage && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground bg-background/50">
              Opening camera...
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2">
          {capturedImage ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={handleRetake}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Retake
              </Button>
              <Button
                type="button"
                onClick={handleUsePhoto}
                className="gap-2 bg-green-600 hover:bg-green-700"
              >
                <Check className="h-4 w-4" />
                Use Photo
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleCapture}
                disabled={isStarting || isCapturing}
                className="gap-2"
              >
                <Camera className="h-4 w-4" />
                Capture
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
