import React from 'react';
import { Image, Sparkles, RefreshCw, Zap, Info } from 'lucide-react';

interface NavbarProps {
  hasImage: boolean;
  onReset: () => void;
  onLoadSample: (type: 'landscape' | 'portrait' | 'square') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ hasImage, onReset, onLoadSample }) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Image className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-slate-100 leading-tight tracking-tight">
                Image Resizer
              </h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">
                <Zap className="w-2.5 h-2.5" /> 100% In-Browser
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Fast, lossless & private client-side image optimization
            </p>
          </div>
        </div>

        {/* Right action tools */}
        <div className="flex items-center gap-2">
          {hasImage ? (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg transition-all active:scale-95 shadow-sm"
              title="Upload new image or reset"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <span>Change Image</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 hidden md:inline-block">Try sample:</span>
              <button
                onClick={() => onLoadSample('landscape')}
                className="text-xs bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-md border border-slate-700/60 transition-colors"
              >
                🌄 Landscape
              </button>
              <button
                onClick={() => onLoadSample('portrait')}
                className="text-xs bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-md border border-slate-700/60 transition-colors hidden sm:inline-block"
              >
                🌆 Portrait
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
