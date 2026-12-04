import React, { useState } from 'react';

// Known widescreen / banner TV series posters in public/posters that would otherwise lose 60-72% width in 2:3 cards
const LANDSCAPE_POSTER_IDS = new Set([
  'visionquest',
  'daredevil-born-again',
  'ironheart',
  'falcon-winter-soldier',
  'wandavision',
  'netflix-daredevil',
  'netflix-jessica-jones',
  'netflix-luke-cage',
  'netflix-iron-fist',
  'netflix-the-defenders',
  'netflix-the-punisher',
]);

interface PosterImageProps {
  src?: string;
  alt: string;
  projectId?: string;
  loading?: 'lazy' | 'eager';
  draggable?: boolean;
  className?: string;
}

/**
 * Renders 2:3 vertical posters full-bleed, and automatically frames widescreen/banner
 * TV title cards inside a cinematic blurred backdrop + uncropped sharp foreground
 * so titles and characters are never sliced off.
 */
export const PosterImage: React.FC<PosterImageProps> = ({
  src,
  alt,
  projectId,
  loading = 'lazy',
  draggable,
  className = '',
}) => {
  const knownLandscape = projectId ? LANDSCAPE_POSTER_IDS.has(projectId) : false;
  const [detectedLandscape, setDetectedLandscape] = useState(knownLandscape);
  const isLandscape = knownLandscape || detectedLandscape;

  if (!src) return null;

  if (isLandscape) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-zinc-950 flex items-center justify-center">
        {/* Ambient blurred full-bleed backdrop */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          loading={loading}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-45 brightness-75 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/70 pointer-events-none" />
        {/* Crisp uncropped widescreen banner */}
        <img
          src={src}
          alt={alt}
          loading={loading}
          draggable={draggable}
          className={`relative z-10 w-[92%] h-auto max-h-[82%] object-contain rounded-[4px] shadow-[0_10px_28px_rgba(0,0,0,0.7)] ring-1 ring-white/15 ${className}`}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      draggable={draggable}
      onLoad={(e) => {
        const img = e.currentTarget;
        if (img.naturalWidth > 0 && img.naturalHeight > 0 && img.naturalWidth / img.naturalHeight > 1.2) {
          setDetectedLandscape(true);
        }
      }}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
