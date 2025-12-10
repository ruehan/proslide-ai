import React, { useEffect, useState } from 'react';
import { usePresentationStore } from '../store/usePresentationStore';
import SlideRenderer from './SlideRenderer';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface PresentationModeProps {
  onExit: () => void;
}

const PresentationMode: React.FC<PresentationModeProps> = ({ onExit }) => {
  const { currentPresentation, currentSlideIndex, setCurrentSlideIndex } = usePresentationStore();
  const slides = currentPresentation.slides;
  const currentSlide = slides[currentSlideIndex];

  // Auto-hide controls
  const [showControls, setShowControls] = useState(true);
  const [mouseTimer, setMouseTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true);
      if (mouseTimer) clearTimeout(mouseTimer);
      const timer = setTimeout(() => setShowControls(false), 3000);
      setMouseTimer(timer);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseTimer) clearTimeout(mouseTimer);
    };
  }, [mouseTimer]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentSlideIndex < slides.length - 1) {
          setCurrentSlideIndex(currentSlideIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex(currentSlideIndex - 1);
        }
      } else if (e.key === 'Escape') {
        onExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, slides.length, setCurrentSlideIndex, onExit]);

  if (!currentSlide) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center overflow-hidden">
      {/* Main Slide Area */}
      <div className="w-full h-full flex items-center justify-center p-4">
        <div className="w-full max-w-[177.78vh] aspect-video shadow-2xl">
           <SlideRenderer slide={currentSlide} mode="presentation" />
        </div>
      </div>

      {/* Controls Overlay */}
      <div 
        className={`fixed top-0 left-0 w-full p-4 flex justify-between items-start transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="bg-black/50 backdrop-blur text-white px-4 py-2 rounded-full text-sm font-medium">
          {currentSlideIndex + 1} / {slides.length}
        </div>
        <button 
          onClick={onExit}
          className="bg-black/50 backdrop-blur text-white p-2 rounded-full hover:bg-red-500/80 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      {/* Navigation Areas (Invisible click targets) */}
      <div 
        className="absolute top-0 left-0 w-1/4 h-full cursor-none z-10"
        onClick={() => currentSlideIndex > 0 && setCurrentSlideIndex(currentSlideIndex - 1)}
      />
      <div 
        className="absolute top-0 right-0 w-1/4 h-full cursor-none z-10"
        onClick={() => currentSlideIndex < slides.length - 1 && setCurrentSlideIndex(currentSlideIndex + 1)}
      />
    </div>
  );
};

export default PresentationMode;
