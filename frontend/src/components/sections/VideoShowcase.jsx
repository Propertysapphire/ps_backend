import React from 'react';
import { Play } from 'lucide-react';
import LuxuryDivider from '../common/LuxuryDivider';
import { useModalContext } from '../../context/ModalContext';
import PROPERTY_DATA from '../../services/propertyData';

export const VideoShowcase = () => {
  const { openVideoModal } = useModalContext();
  const videos = PROPERTY_DATA?.videos || [];
  const featuredVideo = videos[0];
  const secondaryVideos = videos.slice(1);

  return (
    <section className="py-20 bg-[#102B50] text-white relative overflow-hidden">
      {/* Subtle architectural pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFFFFF" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Immersive Digital Walkthroughs
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading mb-3">
            EXPLORE PROPERTIES BEFORE YOU VISIT
          </h2>
          <LuxuryDivider />
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Take a closer look at projects, amenities, locations, and lifestyle experiences through our 4K property walkthrough videos.
          </p>
        </div>

        {/* Video Grid: 7 cols Featured + 5 cols Secondary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Large Featured Video (7 Cols) */}
          {featuredVideo && (
            <div className="lg:col-span-7">
              <div
                onClick={() => openVideoModal(featuredVideo)}
                className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-2xl border border-white/10 bg-slate-900 aspect-video flex items-center justify-center transition-all duration-300 hover:shadow-[0_20px_50px_rgba(198,161,91,0.25)]"
              >
                <img
                  src={featuredVideo.thumbnail}
                  alt={featuredVideo.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 filter brightness-90"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />

                {/* Pulsing Play Button */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C6A15B] text-[#102B50] flex items-center justify-center z-10 transition-transform group-hover:scale-110 shadow-2xl">
                  <Play className="w-8 h-8 ml-1 fill-current" />
                </div>

                {/* Bottom Video Info */}
                <div className="absolute bottom-5 left-6 right-6 z-10 text-left">
                  <span className="inline-block px-2.5 py-1 rounded bg-[#C6A15B] text-[#102B50] text-[11px] font-bold uppercase tracking-wider mb-2">
                    Featured 4K Walkthrough • {featuredVideo.duration}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-1 font-heading">
                    {featuredVideo.title}
                  </h3>
                  <p className="text-xs text-slate-300 line-clamp-1">
                    {featuredVideo.description}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3 Secondary Videos (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {secondaryVideos.map((video) => (
              <div
                key={video.id}
                onClick={() => openVideoModal(video)}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer flex gap-4 items-center group"
              >
                <div className="relative w-28 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-800">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-[#C6A15B] text-[#102B50] flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <span className="text-[10px] text-[#C6A15B] uppercase font-bold tracking-wider">
                    {video.type} • {video.duration}
                  </span>
                  <h4 className="text-sm font-bold text-white group-hover:text-[#E5C378] transition-colors truncate">
                    {video.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                    {video.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default VideoShowcase;
