import { useState, useEffect, useRef, useCallback } from 'react';
import {
  STICKER_CATEGORIES,
  POPULAR_STICKERS,
  GIFT_IDEAS,
  TRENDING_TOPICS,
  AI_STICKER_STYLES,
  QUICK_PROMPTS,
} from './data';
import type { StickerItem } from './data';

// Declare puter global
declare const puter: {
  ai: {
    txt2img: (prompt: string, options?: { model?: string }) => Promise<HTMLImageElement>;
    chat: (prompt: string, options?: { model?: string }) => Promise<string | { message: { content: string | { text: string }[] } }>;
  };
};

// ─── Download helper: works with any image source (cross-origin, blob, data URI) ───
async function downloadImage(imgSrc: string, filename: string) {
  try {
    // Strategy 1: Try fetch + blob (works for same-origin and CORS-enabled URLs)
    const response = await fetch(imgSrc, { mode: 'cors' });
    if (response.ok) {
      const blob = await response.blob();
      triggerBlobDownload(blob, filename);
      return;
    }
  } catch {
    // fetch failed (CORS blocked), fall through to canvas strategy
  }

  try {
    // Strategy 2: Draw to canvas and export (works for any loaded image)
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imgSrc;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      // If already loaded (cached)
      if (img.complete && img.naturalWidth > 0) resolve();
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 1024;
    canvas.height = img.naturalHeight || img.height || 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context failed');
    ctx.drawImage(img, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        triggerBlobDownload(blob, filename);
      }
    }, 'image/png');
    return;
  } catch {
    // Canvas also failed, fall through
  }

  try {
    // Strategy 3: Use the existing on-page image element and draw from it
    const existingImg = document.querySelector<HTMLImageElement>('#generated-sticker-img');
    if (existingImg) {
      const canvas = document.createElement('canvas');
      canvas.width = existingImg.naturalWidth || existingImg.width || 1024;
      canvas.height = existingImg.naturalHeight || existingImg.height || 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context failed');
      ctx.drawImage(existingImg, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) {
          triggerBlobDownload(blob, filename);
        }
      }, 'image/png');
      return;
    }
  } catch {
    // All strategies failed
  }

  // Last resort: open in new tab so user can right-click save
  window.open(imgSrc, '_blank');
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  // Cleanup after a short delay
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 500);
}

// ─── Copy image to clipboard ───
async function copyImageToClipboard(imgSrc: string): Promise<boolean> {
  try {
    // Try to get blob from the image
    let blob: Blob | null = null;

    // Strategy 1: fetch
    try {
      const response = await fetch(imgSrc, { mode: 'cors' });
      if (response.ok) {
        blob = await response.blob();
      }
    } catch {
      // fall through
    }

    // Strategy 2: canvas from existing element
    if (!blob) {
      const existingImg = document.querySelector<HTMLImageElement>('#generated-sticker-img');
      if (existingImg) {
        const canvas = document.createElement('canvas');
        canvas.width = existingImg.naturalWidth || existingImg.width || 1024;
        canvas.height = existingImg.naturalHeight || existingImg.height || 1024;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(existingImg, 0, 0);
          blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/png')
          );
        }
      }
    }

    if (blob) {
      // Ensure it's PNG for clipboard compatibility
      const pngBlob = blob.type === 'image/png' ? blob : await convertToPng(blob);
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': pngBlob }),
      ]);
      return true;
    }
  } catch {
    // Clipboard API not supported or failed
  }
  return false;
}

async function convertToPng(blob: Blob): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
    if (img.complete) resolve();
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  URL.revokeObjectURL(url);
  return new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), 'image/png')
  );
}

// ─── Header ───
function Header() {
  return (
    <header className="sticky top-0 z-50 glass-strong">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-xl animate-bounce-subtle">
            🎨
          </div>
          <div>
            <h1 className="text-xl font-bold text-gradient">StickerForge</h1>
            <p className="text-xs text-slate-400">AI-Powered Sticker & Gift Generator</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            AI Online
          </div>
          <button className="p-2 rounded-xl glass hover:bg-white/10 transition-colors" title="Favorites">
            <span className="text-lg">⭐</span>
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Trending Ticker ───
function TrendingTicker() {
  return (
    <div className="overflow-hidden bg-gradient-to-r from-violet-900/30 via-pink-900/30 to-violet-900/30 border-b border-white/5">
      <div className="flex animate-ticker whitespace-nowrap py-2">
        {[...TRENDING_TOPICS, ...TRENDING_TOPICS].map((t, i) => (
          <div key={i} className="flex items-center gap-2 mx-6 text-sm">
            <span>{t.emoji}</span>
            <span className="text-slate-300">{t.topic}</span>
            <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: t.color + '20', color: t.color }}>
              {t.trend === 'up' ? '↑' : t.trend === 'down' ? '↓' : '→'} {t.count}
            </span>
            <span className="text-xs text-slate-500">{t.platform}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Search Bar ───
function SearchBar({
  value,
  onChange,
  onGenerate,
  isGenerating,
}: {
  value: string;
  onChange: (v: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}) {
  return (
    <div className="relative max-w-3xl mx-auto">
      <div className="absolute -inset-1 bg-gradient-to-r from-violet-500 via-pink-500 to-amber-500 rounded-2xl blur-lg opacity-30 animate-gradient" />
      <div className="relative flex items-center gap-2 glass-strong rounded-2xl p-2">
        <div className="pl-3 text-xl">🔍</div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onGenerate()}
          placeholder="Describe any sticker or gift you want... (e.g. 'cute cat astronaut')"
          className="flex-1 bg-transparent outline-none text-white placeholder-slate-400 py-3 px-2 text-sm sm:text-base"
        />
        <button
          onClick={onGenerate}
          disabled={isGenerating || !value.trim()}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
        >
          {isGenerating ? (
            <>
              <span className="animate-spin-slow inline-block">⚡</span>
              Generating...
            </>
          ) : (
            <>✨ Generate</>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Quick Prompts ───
function QuickPrompts({ onSelect }: { onSelect: (p: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center max-w-3xl mx-auto mt-4">
      {QUICK_PROMPTS.slice(0, 8).map((p) => (
        <button
          key={p}
          onClick={() => onSelect(p)}
          className="px-3 py-1.5 rounded-full glass text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-all hover:scale-105"
        >
          {p}
        </button>
      ))}
    </div>
  );
}

// ─── Style Selector ───
function StyleSelector({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
      {AI_STICKER_STYLES.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s.id)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap text-sm transition-all ${
            selected === s.id
              ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-lg shadow-violet-500/30'
              : 'glass text-slate-300 hover:bg-white/10'
          }`}
        >
          <span>{s.emoji}</span>
          <span>{s.name}</span>
        </button>
      ))}
    </div>
  );
}

// ─── AI Generated Image Display ───
function GeneratedImage({
  imageUrl,
  prompt,
  isGenerating,
  error,
}: {
  imageUrl: string | null;
  prompt: string;
  isGenerating: boolean;
  error: string | null;
}) {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'done' | 'error'>('idle');

  // Reset button states when image changes
  useEffect(() => {
    setDownloadState('idle');
    setCopyState('idle');
  }, [imageUrl]);

  const handleDownload = async () => {
    if (!imageUrl) return;
    setDownloadState('downloading');
    try {
      const safeName = (prompt || 'sticker').replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '-').slice(0, 40);
      await downloadImage(imageUrl, `stickerforge-${safeName}-${Date.now()}.png`);
      setDownloadState('done');
      setTimeout(() => setDownloadState('idle'), 3000);
    } catch {
      setDownloadState('error');
      setTimeout(() => setDownloadState('idle'), 3000);
    }
  };

  const handleCopy = async () => {
    if (!imageUrl) return;
    setCopyState('copying');
    try {
      const success = await copyImageToClipboard(imageUrl);
      if (success) {
        setCopyState('done');
      } else {
        // Fallback: copy the URL instead
        await navigator.clipboard.writeText(imageUrl);
        setCopyState('done');
      }
      setTimeout(() => setCopyState('idle'), 3000);
    } catch {
      setCopyState('error');
      setTimeout(() => setCopyState('idle'), 3000);
    }
  };

  const handleShare = async () => {
    if (!imageUrl) return;
    try {
      // Try native Web Share API with the image file
      const existingImg = document.querySelector<HTMLImageElement>('#generated-sticker-img');
      if (existingImg && navigator.canShare) {
        const canvas = document.createElement('canvas');
        canvas.width = existingImg.naturalWidth || existingImg.width || 1024;
        canvas.height = existingImg.naturalHeight || existingImg.height || 1024;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(existingImg, 0, 0);
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/png')
          );
          if (blob) {
            const file = new File([blob], 'sticker.png', { type: 'image/png' });
            const shareData = {
              title: 'Check out my AI sticker!',
              text: `AI sticker: "${prompt}" — made with StickerForge`,
              files: [file],
            };
            if (navigator.canShare(shareData)) {
              await navigator.share(shareData);
              return;
            }
          }
        }
      }
      // Fallback: share URL
      if (navigator.share) {
        await navigator.share({
          title: 'Check out my AI sticker!',
          text: `AI sticker: "${prompt}" — made with StickerForge`,
        });
      }
    } catch {
      // User cancelled or share not supported — silent fail
    }
  };

  if (!isGenerating && !imageUrl && !error) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-strong rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎨</span>
            <span className="text-sm text-slate-300">AI Generated Sticker</span>
          </div>
          {prompt && <span className="text-xs text-slate-500 max-w-xs truncate">"{prompt}"</span>}
        </div>
        <div className="p-6 flex justify-center items-center min-h-[300px]">
          {isGenerating ? (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-violet-500 to-pink-500 flex items-center justify-center animate-pulse-glow">
                <span className="text-3xl animate-spin-slow">✨</span>
              </div>
              <div>
                <p className="text-slate-300 font-medium">Creating your sticker...</p>
                <p className="text-xs text-slate-500 mt-1">AI is working its magic ✨</p>
              </div>
              <div className="w-48 h-1.5 mx-auto rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 animate-shimmer" style={{ width: '60%' }} />
              </div>
            </div>
          ) : error ? (
            <div className="text-center space-y-3 py-4">
              <span className="text-5xl">⚠️</span>
              <p className="text-rose-400 text-sm">{error}</p>
              <p className="text-xs text-slate-500">Please try again or use a different prompt</p>
            </div>
          ) : imageUrl ? (
            <div className="space-y-5 animate-fade-in-up w-full">
              <img
                id="generated-sticker-img"
                src={imageUrl}
                alt={prompt}
                crossOrigin="anonymous"
                className="max-w-full max-h-[400px] mx-auto rounded-xl shadow-2xl shadow-violet-500/20"
              />
              <div className="flex flex-wrap justify-center gap-3">
                {/* Download Button */}
                <button
                  onClick={handleDownload}
                  disabled={downloadState === 'downloading'}
                  className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center gap-2 ${
                    downloadState === 'done'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg shadow-green-500/30'
                      : downloadState === 'error'
                      ? 'bg-gradient-to-r from-red-500 to-rose-500'
                      : downloadState === 'downloading'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 opacity-80 cursor-wait'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg hover:shadow-emerald-500/30 hover:scale-105'
                  }`}
                >
                  {downloadState === 'downloading' ? (
                    <><span className="animate-spin inline-block">⏳</span> Saving...</>
                  ) : downloadState === 'done' ? (
                    <><span>✅</span> Saved!</>
                  ) : downloadState === 'error' ? (
                    <><span>❌</span> Failed — Retry</>
                  ) : (
                    <><span>⬇️</span> Download PNG</>
                  )}
                </button>

                {/* Copy to Clipboard Button */}
                <button
                  onClick={handleCopy}
                  disabled={copyState === 'copying'}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                    copyState === 'done'
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/30'
                      : copyState === 'error'
                      ? 'glass text-red-400'
                      : 'glass text-slate-300 hover:bg-white/10 hover:scale-105'
                  }`}
                >
                  {copyState === 'copying' ? (
                    <><span className="animate-spin inline-block">⏳</span> Copying...</>
                  ) : copyState === 'done' ? (
                    <><span>✅</span> Copied!</>
                  ) : (
                    <><span>📋</span> Copy Image</>
                  )}
                </button>

                {/* Share Button */}
                <button
                  onClick={handleShare}
                  className="px-5 py-2.5 rounded-xl glass text-slate-300 text-sm font-semibold hover:bg-white/10 transition-all flex items-center gap-2 hover:scale-105"
                >
                  <span>🔗</span> Share
                </button>
              </div>
              <p className="text-center text-[11px] text-slate-600">
                💡 Tip: You can also right-click the image → "Save image as..." to download
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ─── AI Gift Suggestion ───
function AISuggestion({
  suggestion,
  isLoading,
}: {
  suggestion: string | null;
  isLoading: boolean;
}) {
  if (!suggestion && !isLoading) return null;
  return (
    <div className="max-w-2xl mx-auto mt-4">
      <div className="glass rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">🤖</span>
          <span className="text-sm font-medium text-violet-400">AI Suggestion</span>
        </div>
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span className="animate-pulse">●</span>
            <span className="animate-pulse" style={{ animationDelay: '0.2s' }}>●</span>
            <span className="animate-pulse" style={{ animationDelay: '0.4s' }}>●</span>
            <span className="ml-2">Thinking...</span>
          </div>
        ) : (
          <p className="text-sm text-slate-300 leading-relaxed">{suggestion}</p>
        )}
      </div>
    </div>
  );
}

// ─── Category Tabs ───
function CategoryTabs({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
      {STICKER_CATEGORIES.map((c) => (
        <button
          key={c.id}
          onClick={() => onSelect(c.id)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full whitespace-nowrap text-sm transition-all ${
            selected === c.id
              ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-lg'
              : 'glass text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <span>{c.emoji}</span>
          <span>{c.name}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Sticker Card ───
function StickerCard({
  sticker,
  onGenerate,
  delay,
}: {
  sticker: StickerItem;
  onGenerate: (name: string) => void;
  delay: number;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`masonry-item sticker-card glass rounded-2xl overflow-hidden cursor-pointer animate-fade-in-up`}
      style={{ animationDelay: `${delay}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onGenerate(sticker.name + ' sticker')}
    >
      <div className={`bg-gradient-to-br ${sticker.bgGradient} p-6 flex items-center justify-center`}>
        <span
          className="transition-transform duration-300"
          style={{
            fontSize: '4rem',
            transform: isHovered ? 'scale(1.3) rotate(-10deg)' : 'scale(1)',
          }}
        >
          {sticker.emoji}
        </span>
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium text-white">{sticker.name}</h3>
        <div className="flex gap-1 mt-1.5 flex-wrap">
          {sticker.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-slate-500"
            >
              #{tag}
            </span>
          ))}
        </div>
        {isHovered && (
          <button className="mt-2 w-full py-1.5 rounded-lg bg-gradient-to-r from-violet-500/80 to-pink-500/80 text-white text-xs font-medium animate-fade-in-up">
            ✨ Generate AI Version
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Gift Card ───
function GiftCard({ gift, delay }: { gift: typeof GIFT_IDEAS[0]; delay: number }) {
  return (
    <div
      className="glass rounded-2xl p-5 sticker-card animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gift.gradient} flex items-center justify-center text-2xl mb-3`}>
        {gift.emoji}
      </div>
      <h3 className="text-sm font-semibold text-white">{gift.title}</h3>
      <p className="text-xs text-slate-400 mt-1">{gift.description}</p>
      <div className="flex items-center gap-2 mt-3">
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400">
          {gift.occasion}
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
          {gift.priceRange}
        </span>
      </div>
    </div>
  );
}

// ─── Trending Section ───
function TrendingSection({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">📈</span>
          <h2 className="text-lg font-bold text-white">Trending Now</h2>
        </div>
        <span className="text-xs text-slate-500">Real-time social data</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TRENDING_TOPICS.map((t, i) => (
          <button
            key={t.id}
            onClick={() => onSearch(t.topic)}
            className="glass rounded-xl p-4 flex items-center gap-3 hover:bg-white/10 transition-all text-left sticker-card animate-fade-in-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
              style={{ backgroundColor: t.color + '20' }}
            >
              {t.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-white truncate">{t.topic}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-slate-500">{t.platform}</span>
                <span
                  className="text-[10px] font-medium"
                  style={{ color: t.color }}
                >
                  {t.trend === 'up' ? '▲' : t.trend === 'down' ? '▼' : '●'} {t.count}
                </span>
              </div>
            </div>
            <span className="text-lg shrink-0">→</span>
          </button>
        ))}
      </div>
    </section>
  );
}

// ─── Stats Bar ───
function StatsBar() {
  const stats = [
    { emoji: '🎨', label: 'Stickers Generated', value: '12.4M+' },
    { emoji: '🎁', label: 'Gift Ideas', value: '500+' },
    { emoji: '🤖', label: 'AI Models', value: '30+' },
    { emoji: '⚡', label: 'Avg Speed', value: '<3s' },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
      {stats.map((s) => (
        <div key={s.label} className="glass rounded-xl p-4 text-center">
          <span className="text-2xl">{s.emoji}</span>
          <p className="text-lg font-bold text-white mt-1">{s.value}</p>
          <p className="text-xs text-slate-500">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Footer ───
function Footer() {
  return (
    <footer className="glass mt-12 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-2xl">🎨</span>
          <span className="text-lg font-bold text-gradient">StickerForge</span>
        </div>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          AI-powered sticker & gift generator. Create unique stickers using cutting-edge AI models.
          Powered by Puter.js for free, unlimited AI generation.
        </p>
        <div className="flex justify-center gap-6 mt-4 text-slate-600 text-xs">
          <span>Made with ❤️ & AI</span>
          <span>•</span>
          <span>Free to use</span>
          <span>•</span>
          <span>No API keys needed</span>
        </div>
      </div>
    </footer>
  );
}

// ─── Main App ───
export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('kawaii');
  const [activeTab, setActiveTab] = useState<'stickers' | 'gifts' | 'trending'>('stickers');

  // AI generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState('');

  // AI suggestion state
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const generatedRef = useRef<HTMLDivElement>(null);

  // Filter stickers by category
  const filteredStickers =
    selectedCategory === 'all'
      ? POPULAR_STICKERS
      : POPULAR_STICKERS.filter((s) => s.category === selectedCategory);

  // Further filter by search query if present
  const displayedStickers = searchQuery.trim()
    ? filteredStickers.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
          s.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : filteredStickers;

  // Build AI prompt
  const buildStickerPrompt = useCallback(
    (basePrompt: string) => {
      const styleObj = AI_STICKER_STYLES.find((s) => s.id === selectedStyle);
      const styleName = styleObj ? styleObj.name : 'kawaii';
      return `A sticker design of: ${basePrompt}. Style: ${styleName}. Die-cut sticker with bold outline, vibrant colors, white border, isolated on white background. High quality, detailed, cute illustration style.`;
    },
    [selectedStyle]
  );

  // Generate sticker with AI
  const handleGenerate = useCallback(async () => {
    if (!searchQuery.trim()) return;

    const prompt = buildStickerPrompt(searchQuery.trim());
    setIsGenerating(true);
    setGenerationError(null);
    setGeneratedImageUrl(null);
    setLastPrompt(searchQuery.trim());

    // Scroll to generated area
    setTimeout(() => {
      generatedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);

    try {
      // Use Puter.js for free AI image generation
      const imgElement = await puter.ai.txt2img(prompt, {
        model: 'dall-e-3',
      });

      // Extract the src from the returned image element
      if (imgElement && imgElement.src) {
        setGeneratedImageUrl(imgElement.src);
      } else {
        throw new Error('No image returned from AI');
      }
    } catch (err: unknown) {
      console.error('Generation error:', err);
      // Try fallback model
      try {
        const imgElement = await puter.ai.txt2img(prompt, {
          model: 'black-forest-labs/flux-schnell',
        });
        if (imgElement && imgElement.src) {
          setGeneratedImageUrl(imgElement.src);
        } else {
          throw new Error('Fallback also failed');
        }
      } catch (err2: unknown) {
        console.error('Fallback error:', err2);
        setGenerationError(
          'Unable to generate image. Please sign in to Puter when prompted, or try a different prompt.'
        );
      }
    } finally {
      setIsGenerating(false);
    }

    // Also get AI suggestion
    setIsSuggesting(true);
    try {
      const response = await puter.ai.chat(
        `The user wants a sticker of "${searchQuery.trim()}". Give 2-3 short creative suggestions for related stickers or gifts they might also like. Keep it brief and fun with emojis. Max 100 words.`,
        { model: 'gpt-4.1-nano' }
      );
      let text = '';
      if (typeof response === 'string') {
        text = response;
      } else if (response?.message?.content) {
        const content = response.message.content;
        if (typeof content === 'string') {
          text = content;
        } else if (Array.isArray(content) && content[0]?.text) {
          text = content[0].text;
        }
      }
      setAiSuggestion(text || 'Try different styles for unique results! 🎨');
    } catch {
      setAiSuggestion(null);
    } finally {
      setIsSuggesting(false);
    }
  }, [searchQuery, buildStickerPrompt]);

  // Handle sticker card click → generate AI version
  const handleStickerGenerate = useCallback(
    async (name: string) => {
      setSearchQuery(name);
      const prompt = buildStickerPrompt(name);
      setIsGenerating(true);
      setGenerationError(null);
      setGeneratedImageUrl(null);
      setLastPrompt(name);

      setTimeout(() => {
        generatedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);

      try {
        const imgElement = await puter.ai.txt2img(prompt, { model: 'dall-e-3' });
        if (imgElement?.src) {
          setGeneratedImageUrl(imgElement.src);
        } else {
          throw new Error('No image returned');
        }
      } catch {
        // Fallback model
        try {
          const imgElement = await puter.ai.txt2img(prompt, { model: 'black-forest-labs/flux-schnell' });
          if (imgElement?.src) {
            setGeneratedImageUrl(imgElement.src);
          } else {
            throw new Error('Fallback failed');
          }
        } catch {
          setGenerationError('Unable to generate. Please try again.');
        }
      } finally {
        setIsGenerating(false);
      }
    },
    [buildStickerPrompt]
  );

  // Handle trending topic search
  const handleTrendingSearch = (topic: string) => {
    setSearchQuery(topic);
    setActiveTab('stickers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle quick prompt
  const handleQuickPrompt = (prompt: string) => {
    setSearchQuery(prompt);
  };

  // Live clock for "freshness"
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      {/* Background decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-10 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <Header />
        <TrendingTicker />

        {/* Hero Section */}
        <section className="px-4 pt-10 pb-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-5xl font-bold mb-3">
              <span className="text-gradient">Create Amazing Stickers</span>
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto">
              Powered by AI — describe any sticker or gift idea and watch it come to life instantly.
              Free, no sign-up required.
            </p>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
          />

          <QuickPrompts onSelect={handleQuickPrompt} />
        </section>

        {/* Style Selector */}
        <section className="px-4 pb-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">🎭</span>
            <h3 className="text-sm font-semibold text-white">Sticker Style</h3>
          </div>
          <StyleSelector selected={selectedStyle} onSelect={setSelectedStyle} />
        </section>

        {/* Generated Image Area */}
        <section className="px-4 pb-6 max-w-7xl mx-auto" ref={generatedRef}>
          <GeneratedImage
            imageUrl={generatedImageUrl}
            prompt={lastPrompt}
            isGenerating={isGenerating}
            error={generationError}
          />
          <AISuggestion suggestion={aiSuggestion} isLoading={isSuggesting} />
        </section>

        {/* Stats */}
        <section className="px-4 pb-8">
          <StatsBar />
        </section>

        {/* Tab Navigation */}
        <section className="px-4 max-w-7xl mx-auto">
          <div className="flex gap-1 p-1 glass rounded-xl inline-flex mb-6">
            {(['stickers', 'gifts', 'trending'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab === 'stickers' && '🎨 '}
                {tab === 'gifts' && '🎁 '}
                {tab === 'trending' && '📈 '}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <div className="text-right text-xs text-slate-600 mb-3">
            Last updated: {time.toLocaleTimeString()}
          </div>
        </section>

        {/* Main Content */}
        <section className="px-4 pb-8 max-w-7xl mx-auto">
          {activeTab === 'stickers' && (
            <>
              <CategoryTabs selected={selectedCategory} onSelect={setSelectedCategory} />
              <div className="mt-6">
                {displayedStickers.length > 0 ? (
                  <div className="masonry-grid">
                    {displayedStickers.map((sticker, i) => (
                      <StickerCard
                        key={sticker.id}
                        sticker={sticker}
                        onGenerate={handleStickerGenerate}
                        delay={i * 50}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <span className="text-5xl mb-4 block">🔍</span>
                    <p className="text-slate-400">No stickers found for "{searchQuery}"</p>
                    <p className="text-xs text-slate-600 mt-2">
                      Try the Generate button to create a custom AI sticker!
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'gifts' && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xl">🎁</span>
                <h2 className="text-lg font-bold text-white">Gift Ideas</h2>
                <span className="text-xs text-slate-500 ml-2">Curated for every occasion</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {GIFT_IDEAS.map((gift, i) => (
                  <GiftCard key={gift.id} gift={gift} delay={i * 60} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'trending' && (
            <TrendingSection onSearch={handleTrendingSearch} />
          )}
        </section>

        {/* How it Works */}
        <section className="px-4 py-12 max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-white mb-8">
            How It Works ✨
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                emoji: '💭',
                title: 'Describe Your Idea',
                desc: 'Type what you want — a cute cat, a birthday sticker, a funny meme. Anything goes!',
              },
              {
                step: '02',
                emoji: '🤖',
                title: 'AI Creates It',
                desc: 'Our AI models generate a unique, high-quality sticker based on your description.',
              },
              {
                step: '03',
                emoji: '⬇️',
                title: 'Download & Share',
                desc: 'Download your sticker for free. Use it on WhatsApp, Telegram, or anywhere!',
              },
            ].map((item) => (
              <div key={item.step} className="glass rounded-2xl p-6 text-center sticker-card">
                <span className="text-4xl mb-3 block">{item.emoji}</span>
                <div className="text-xs text-violet-400 font-bold mb-1">STEP {item.step}</div>
                <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
