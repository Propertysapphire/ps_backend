import React from 'react';
import { X } from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';

export const VideoModal = () => {
  const { isVideoModalOpen, activeVideo, closeVideoModal } = useModalContext();

  if (!isVideoModalOpen || !activeVideo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeVideoModal();
      }}
    >
      <div className="bg-slate-900 rounded-2xl shadow-2xl border border-white/20 w-full max-w-4xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 bg-slate-950 flex items-center justify-between border-b border-white/10">
          <div>
            <h3 className="text-base font-bold text-white font-heading">
              {activeVideo.title}
            </h3>
            <p className="text-xs text-slate-400">
              {activeVideo.subtitle || '4K Immersive Virtual Tour'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeVideoModal}
            className="text-slate-400 hover:text-white p-2 rounded-lg transition-colors cursor-pointer"
            aria-label="Close Video"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* YouTube Responsive Embed */}
        <div className="w-full aspect-video bg-black flex items-center justify-center">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={activeVideo.title}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
