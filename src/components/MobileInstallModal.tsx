import React from 'react';
import { Smartphone, X, Download, Share, PlusSquare, CheckCircle, ExternalLink } from 'lucide-react';

interface MobileInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileInstallModal: React.FC<MobileInstallModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const currentUrl = window.location.href;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg p-5 sm:p-6 text-zinc-100 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                ফোনে অ্যাপ হিসেবে ইনস্টল করুন (Install Guide)
              </h2>
              <p className="text-xs text-zinc-400">
                মোবাইল ফোনের হোম স্ক্রিনে অ্যাপের মত সরাসরি চালান
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instructions Container */}
        <div className="space-y-4 text-xs">
          {/* Android / Chrome Instructions */}
          <div className="p-3.5 bg-zinc-900/90 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
              <Download className="w-4 h-4" />
              <span>Android (Chrome Browser) নিয়ম:</span>
            </div>
            <ol className="list-decimal list-inside text-zinc-300 space-y-1.5 pl-1 leading-relaxed">
              <li>আপনার ফোনের **Chrome** ব্রাউজারে এই ওয়েবসাইট লিংকটি ওপেন করুন।</li>
              <li>উপরে ডান কোণায় **থ্রি ডট (⋮)** মেনু বাটনে চাপ দিন।</li>
              <li>**"Add to Home screen"** অথবা **"Install app"** অপশনটিতে চাপ দিন।</li>
              <li>এখন আপনার ফোনের অ্যাপ তালিকার মধ্যে ট্রেডিং অ্যাসিস্ট্যান্ট অ্যাপটি যুক্ত হয়ে যাবে!</li>
            </ol>
          </div>

          {/* iPhone / Safari Instructions */}
          <div className="p-3.5 bg-zinc-900/90 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
              <Share className="w-4 h-4" />
              <span>iPhone / iOS (Safari Browser) নিয়ম:</span>
            </div>
            <ol className="list-decimal list-inside text-zinc-300 space-y-1.5 pl-1 leading-relaxed">
              <li>আইফোনের **Safari** ব্রাউজারে এই লিংকটি ওপেন করুন।</li>
              <li>নিচের মেনু বারের **Share (শেয়ার)** আইকন বাটনে চাপ দিন।</li>
              <li>স্ক্রোল করে **"Add to Home Screen" (✚)** সিলেক্ট করুন।</li>
              <li>উপরে **Add** বাটন চাপলে আইফোনের স্ক্রিনে অ্যাপ আইকন চলে আসবে!</li>
            </ol>
          </div>

          {/* App URL Share Box */}
          <div className="p-3 bg-blue-950/30 border border-blue-500/30 rounded-xl flex items-center justify-between gap-2">
            <div className="truncate text-[11px] text-zinc-300 font-mono">
              {currentUrl}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(currentUrl);
                alert('লিংক কপি করা হয়েছে! এখন ফোনের ব্রাউজারে পেস্ট করুন।');
              }}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shrink-0 transition-colors"
            >
              লিংক কপি করুন
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors"
          >
            বন্ধ করুন (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
