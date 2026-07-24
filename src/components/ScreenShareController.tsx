import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Monitor,
  Camera,
  Upload,
  Play,
  Square,
  RefreshCw,
  Sparkles,
  FileText,
  AlertTriangle,
  Smartphone,
  CheckCircle2,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import { AssistantSettings, SampleChartPreset } from '../types';
import { SAMPLE_PRESETS } from '../data/samplePresets';
import { drawSampleChart } from '../utils/chartGenerator';

interface ScreenShareControllerProps {
  isMonitoring: boolean;
  isAnalyzing: boolean;
  settings: AssistantSettings;
  onStartMonitoring: () => void;
  onStopMonitoring: () => void;
  onAnalyzeFrame: (base64Image: string, userNotes?: string) => Promise<void>;
  onSelectPreset: (preset: SampleChartPreset) => void;
}

export const ScreenShareController: React.FC<ScreenShareControllerProps> = ({
  isMonitoring,
  isAnalyzing,
  settings,
  onStartMonitoring,
  onStopMonitoring,
  onAnalyzeFrame,
  onSelectPreset,
}) => {
  const [activeSource, setActiveSource] = useState<'screen' | 'camera' | 'upload' | 'preset' | 'demo'>('demo');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [currentImagePreview, setCurrentImagePreview] = useState<string | null>(null);
  const [userNotes, setUserNotes] = useState<string>('');
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [demoTick, setDemoTick] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const demoIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Render Live Demo Chart on canvas
  const renderLiveDemoChart = useCallback((tickOffset = 0) => {
    const canvas = hiddenCanvasRef.current || document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 700;

    const scenarios: Array<'liquidity_sweep' | 'fake_breakout' | 'clean_bullish_bos' | 'ranging_chop'> = [
      'fake_breakout',
      'liquidity_sweep',
      'clean_bullish_bos',
      'ranging_chop',
    ];
    const chosenScenario = scenarios[tickOffset % scenarios.length];

    const dataUrl = drawSampleChart(canvas, {
      pair: tickOffset % 2 === 0 ? 'EUR/USD' : 'BTC/USDT',
      timeframe: 'M15',
      theme: 'TradingViewDark',
      scenario: chosenScenario,
    });

    setCurrentImagePreview(dataUrl);
    return dataUrl;
  }, []);

  // Live Demo tick simulator
  useEffect(() => {
    if (activeSource === 'demo') {
      renderLiveDemoChart(demoTick);
    }
  }, [activeSource, demoTick, renderLiveDemoChart]);

  // Capture current video frame or canvas preview to base64
  const captureFrame = useCallback((): string | null => {
    if (activeSource === 'upload' || activeSource === 'preset') {
      return currentImagePreview;
    }

    if (activeSource === 'demo') {
      return renderLiveDemoChart(demoTick);
    }

    if (!videoRef.current || !hiddenCanvasRef.current) return null;
    const video = videoRef.current;
    if (video.readyState < 2) return null; // Not ready

    const canvas = hiddenCanvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCurrentImagePreview(dataUrl);
    return dataUrl;
  }, [activeSource, currentImagePreview, demoTick, renderLiveDemoChart]);

  // Handle periodic screen analysis
  useEffect(() => {
    if (isMonitoring && settings.monitoringInterval > 0) {
      intervalRef.current = setInterval(() => {
        if (!isAnalyzing) {
          const frame = captureFrame();
          if (frame) {
            onAnalyzeFrame(frame, userNotes);
          }
        }
      }, settings.monitoringInterval * 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isMonitoring, settings.monitoringInterval, isAnalyzing, captureFrame, onAnalyzeFrame, userNotes]);

  // Stop media stream tracks on unmount or source change
  const stopMediaStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  // Request Screen Share (getDisplayMedia)
  const handleStartScreenShare = async () => {
    setPermissionError(null);
    stopMediaStream();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen Share API is restricted or not supported in this browser environment/iframe.');
      }

      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor',
          width: { max: 1920 },
          height: { max: 1080 },
          frameRate: { max: 15 },
        },
        audio: false,
      });

      setStream(mediaStream);
      setActiveSource('screen');

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }

      // Automatically stop monitoring if user ends screen share from browser UI
      mediaStream.getVideoTracks()[0].onended = () => {
        onStopMonitoring();
        stopMediaStream();
      };

      onStartMonitoring();

      // Trigger initial analysis after video mounts
      setTimeout(() => {
        const frame = captureFrame();
        if (frame) onAnalyzeFrame(frame, userNotes);
      }, 800);
    } catch (err: any) {
      console.error('Screen share error:', err);
      if (
        err.name === 'NotAllowedError' ||
        err.name === 'SecurityError' ||
        err.name === 'InvalidStateError' ||
        err.message?.includes('not supported')
      ) {
        setPermissionError(
          'Screen Share is restricted inside embedded iframe previews or denied. Open the app in a new browser tab for full native screen sharing, or test with sample preset charts below!'
        );
      } else {
        setPermissionError(err.message || 'Permission to share screen was denied.');
      }
    }
  };

  // Request Camera Stream (for pointing phone at screen)
  const handleStartCamera = async () => {
    setPermissionError(null);
    stopMediaStream();

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      setStream(mediaStream);
      setActiveSource('camera');

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }

      onStartMonitoring();

      setTimeout(() => {
        const frame = captureFrame();
        if (frame) onAnalyzeFrame(frame, userNotes);
      }, 800);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setPermissionError(err.message || 'Camera access denied or unavailable.');
    }
  };

  // Handle Image File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    stopMediaStream();
    setActiveSource('upload');

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setCurrentImagePreview(base64);
      onAnalyzeFrame(base64, userNotes);
    };
    reader.readAsDataURL(file);
  };

  // Handle Preset Chart Render
  const handleSelectPresetChart = (preset: SampleChartPreset) => {
    stopMediaStream();
    setActiveSource('preset');
    onSelectPreset(preset);

    // Render Canvas
    const canvas = hiddenCanvasRef.current || document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 700;

    let scenario: any = 'fake_breakout';
    if (preset.id.includes('sweep')) scenario = 'liquidity_sweep';
    if (preset.id.includes('fvg')) scenario = 'clean_bullish_bos';
    if (preset.id.includes('chop')) scenario = 'ranging_chop';

    const dataUrl = drawSampleChart(canvas, {
      pair: preset.pair,
      timeframe: preset.timeframe,
      theme: preset.platform === 'MT5' ? 'MT5Dark' : preset.platform === 'Binance' ? 'BinanceDark' : 'TradingViewDark',
      scenario,
    });

    setCurrentImagePreview(dataUrl);
    onAnalyzeFrame(dataUrl, `Analyzing sample preset: ${preset.title}. ${preset.description}`);
  };

  // Manual Trigger
  const handleManualScan = () => {
    const frame = captureFrame();
    if (frame) {
      onAnalyzeFrame(frame, userNotes);
    }
  };

  return (
    <div className="glass rounded-2xl p-4 sm:p-5 shadow-2xl text-zinc-100 flex flex-col gap-4">
      {/* Source Selector Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-1.5 bg-zinc-950/80 p-1 rounded-xl border border-zinc-800 text-xs font-semibold">
          <button
            onClick={() => {
              stopMediaStream();
              setActiveSource('demo');
              setPermissionError(null);
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSource === 'demo'
                ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-blue-300" />
            <span>Live Demo Stream</span>
          </button>

          <button
            onClick={handleStartScreenShare}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSource === 'screen' && isMonitoring
                ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Mobile / Screen</span>
          </button>

          <button
            onClick={handleStartCamera}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSource === 'camera' && isMonitoring
                ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Camera</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSource === 'upload'
                ? 'bg-blue-600 text-white font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {isMonitoring ? (
            <button
              onClick={() => {
                onStopMonitoring();
                stopMediaStream();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Watch</span>
            </button>
          ) : (
            <button
              onClick={() => {
                if (activeSource === 'screen') {
                  handleStartScreenShare();
                } else if (activeSource === 'camera') {
                  handleStartCamera();
                } else {
                  onStartMonitoring();
                  const frame = captureFrame();
                  if (frame) onAnalyzeFrame(frame, userNotes);
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-500/20 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Watch</span>
            </button>
          )}

          <button
            onClick={handleManualScan}
            disabled={isAnalyzing || !currentImagePreview}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 border border-zinc-700 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin text-blue-400' : ''}`} />
            <span>Scan Now</span>
          </button>
        </div>
      </div>

      {/* Permission Error Banner */}
      {permissionError && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400 mt-0.5 sm:mt-0" />
            <span className="leading-relaxed">{permissionError}</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => window.open(window.location.href, '_blank')}
              className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 text-xs transition-colors shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in New Tab</span>
            </button>

            <button
              onClick={() => handleSelectPresetChart(SAMPLE_PRESETS[0])}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold flex items-center gap-1.5 text-xs transition-colors border border-zinc-700"
            >
              <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>Load Sample Chart</span>
            </button>
          </div>
        </div>
      )}

      {/* Display Stage / Video / Image Preview */}
      <div className="relative w-full aspect-video max-h-[360px] bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center group">
        {/* Video feed for Screen or Camera */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-contain ${
            stream && (activeSource === 'screen' || activeSource === 'camera') ? 'block' : 'hidden'
          }`}
        />

        {/* Static Image Preview for Uploads or Presets or last frame */}
        {(!stream || activeSource === 'upload' || activeSource === 'preset') && currentImagePreview && (
          <img
            src={currentImagePreview}
            alt="Chart Screen Frame"
            className="w-full h-full object-contain"
          />
        )}

        {/* Placeholder if no stream or preview */}
        {!stream && !currentImagePreview && (
          <div className="flex flex-col items-center justify-center text-center p-6 text-zinc-500 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 shadow-inner">
              <Monitor className="w-8 h-8" />
            </div>
            <div>
              <p className="font-semibold text-zinc-300 text-sm">No Active Screen Stream</p>
              <p className="text-xs text-zinc-500 max-w-sm mt-1">
                Enable screen sharing from your mobile or browser, or pick a sample chart preset below to start AI chart vision analysis.
              </p>
            </div>
          </div>
        )}

        {/* Overlay Scanner Laser Line when Analyzing */}
        {isAnalyzing && (
          <div className="absolute inset-0 pointer-events-none bg-blue-500/5 flex flex-col justify-between">
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_15px_#3b82f6] animate-[bounce_2s_infinite]" />
            <div className="p-3 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-800 flex items-center justify-between text-xs text-blue-400 font-semibold font-mono">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-blue-400" />
                GEMINI 3.6 VISION ANALYZING MARKET STRUCTURE & LIQUIDITY...
              </span>
              <span className="text-[10px] text-zinc-400">0.1 TEMP</span>
            </div>
          </div>
        )}
      </div>

      {/* User Optional Note & Quick Presets Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Notes Input */}
        <div className="md:col-span-2 flex items-center gap-2 bg-zinc-950/80 p-2 rounded-xl border border-zinc-800">
          <FileText className="w-4 h-4 text-zinc-500 ml-1 flex-shrink-0" />
          <input
            type="text"
            value={userNotes}
            onChange={(e) => setUserNotes(e.target.value)}
            placeholder="Add context for AI (e.g. 'Looking for London session breakout on EURUSD')..."
            className="w-full bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none"
          />
        </div>

        {/* Preset Selector Button Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {SAMPLE_PRESETS.slice(0, 2).map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPresetChart(preset)}
              className="flex-1 py-1.5 px-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-[11px] font-medium text-zinc-300 truncate flex items-center justify-center gap-1 transition-colors"
            >
              <ImageIcon className="w-3 h-3 text-blue-400 flex-shrink-0" />
              <span className="truncate">{preset.pair}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Hidden canvas for capturing frame snapshots */}
      <canvas ref={hiddenCanvasRef} className="hidden" />
    </div>
  );
};
