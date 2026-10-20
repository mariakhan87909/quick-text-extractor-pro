/**
 * Scan/generate tools: QR Code Generator (free QR image API), QR Scanner and
 * Barcode Scanner (native BarcodeDetector — Chrome/Edge/Android Chrome).
 */
import React, { useState, useRef, useCallback } from 'react';
import { Download, Loader2, QrCode, ScanLine, Copy, Camera, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { downloadBlob } from './ToolCard';

// ── QR Code Generator ───────────────────────────────────────────────────────
export const QrGeneratorTool: React.FC = () => {
  const [text, setText] = useState('');
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const generate = () => {
    if (!text.trim()) return;
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=512x512&margin=16&data=${encodeURIComponent(text.trim())}`);
  };

  const download = async () => {
    if (!qrUrl) return;
    setBusy(true);
    try {
      const res = await fetch(qrUrl);
      if (!res.ok) throw new Error();
      downloadBlob(await res.blob(), 'qr-code.png');
    } catch {
      window.open(qrUrl, '_blank');
      toast({ title: 'Opened in new tab', description: 'Right-click the image to save it.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-background border border-border rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter a link, text, Wi-Fi name… anything"
            className="flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button onClick={generate} disabled={!text.trim()} className="rounded-full px-6 gap-2">
            <QrCode className="h-4 w-4" /> Generate
          </Button>
        </div>
        {qrUrl && (
          <div className="text-center mt-6">
            <img src={qrUrl} alt="Generated QR code" className="mx-auto rounded-xl border border-border" width={256} height={256} />
            <Button onClick={download} disabled={busy} className="mt-4 gap-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download QR Code (PNG)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Scanners (QR + Barcode via BarcodeDetector) ─────────────────────────────
interface ScannerKindProps {
  formats: string[];
  label: string;
}

const ScannerTool: React.FC<ScannerKindProps> = ({ formats, label }) => {
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const detectorSupported = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  const stopCamera = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  const makeDetector = async () => {
    const Detector = (window as any).BarcodeDetector;
    try {
      return new Detector({ formats });
    } catch {
      return new Detector();
    }
  };

  const detectIn = async (source: any): Promise<string | null> => {
    const detector = await makeDetector();
    const codes = await detector.detect(source);
    if (codes && codes.length) return codes[0].rawValue || null;
    return null;
  };

  const scanFile = async (file: File) => {
    setBusy(true);
    setResult(null);
    try {
      const bitmap = await createImageBitmap(file);
      const value = await detectIn(bitmap);
      if (value) {
        setResult(value);
        toast({ title: 'Code found!' });
      } else {
        toast({ title: 'No code detected', description: 'Try a clearer, closer photo of the code.', variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Scan failed', description: 'That image could not be scanned.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCameraOn(true);
      setResult(null);
      requestAnimationFrame(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        timerRef.current = window.setInterval(async () => {
          if (!videoRef.current || busy) return;
          try {
            const value = await detectIn(videoRef.current);
            if (value) {
              setResult(value);
              stopCamera();
              toast({ title: 'Code found!' });
            }
          } catch { /* keep scanning */ }
        }, 700);
      });
    } catch {
      toast({ title: 'Camera unavailable', description: 'Allow camera access, or upload a photo instead.', variant: 'destructive' });
    }
  };

  const copy = () => {
    if (result) {
      void navigator.clipboard.writeText(result);
      toast({ title: 'Copied!' });
    }
  };

  if (!detectorSupported) {
    return (
      <div className="max-w-2xl mx-auto bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-2xl p-6 text-center">
        <ScanLine className="w-10 h-10 mx-auto text-amber-500 mb-3" />
        <p className="font-semibold">Your browser does not support code scanning yet</p>
        <p className="text-sm text-muted-foreground mt-2">
          The built-in {label} scanner needs Chrome or Edge (desktop or Android). Please open this page in one of those browsers — no install or signup needed.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-background border border-border rounded-2xl p-4 sm:p-6">
        {!cameraOn ? (
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="border-2 border-dashed border-violet-400 rounded-xl p-6 text-center cursor-pointer hover:bg-accent/30 transition-all">
              <Upload className="w-8 h-8 mx-auto text-primary mb-2" />
              <span className="text-sm font-semibold block">Upload a photo</span>
              <span className="text-xs text-muted-foreground">of the {label}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void scanFile(f); e.target.value = ''; }} />
            </label>
            <button onClick={startCamera} className="border-2 border-dashed border-violet-400 rounded-xl p-6 text-center cursor-pointer hover:bg-accent/30 transition-all">
              <Camera className="w-8 h-8 mx-auto text-primary mb-2" />
              <span className="text-sm font-semibold block">Use camera</span>
              <span className="text-xs text-muted-foreground">point at the {label}</span>
            </button>
          </div>
        ) : (
          <div className="text-center">
            <video ref={videoRef} playsInline muted className="w-full rounded-xl border border-border" />
            <Button variant="outline" onClick={stopCamera} className="mt-3 rounded-full">Stop camera</Button>
          </div>
        )}
        {busy && (
          <p className="text-center text-sm text-muted-foreground mt-4 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Scanning…
          </p>
        )}
        {result && (
          <div className="mt-5 border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-1">DECODED RESULT</p>
            <p className="text-sm sm:text-base break-all font-medium">{result}</p>
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={copy} className="gap-2 rounded-full"><Copy className="h-3.5 w-3.5" /> Copy</Button>
              {/^https?:\/\//i.test(result) && (
                <Button size="sm" variant="outline" onClick={() => window.open(result, '_blank')} className="rounded-full">Open link</Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const QrScannerTool: React.FC = () => <ScannerTool formats={['qr_code']} label="QR code" />;
export const BarcodeScannerTool: React.FC = () => (
  <ScannerTool
    formats={['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'qr_code']}
    label="barcode"
  />
);
