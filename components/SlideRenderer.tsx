import React from 'react';
import { Slide } from '../types';

interface SlideRendererProps {
  slide: Slide;
  scale?: number;
  mode?: 'editor' | 'preview' | 'presentation';
}

const SlideRenderer: React.FC<SlideRendererProps> = ({ slide, mode = 'editor' }) => {
  // Base resolution for consistent rendering
  const BASE_WIDTH = 1280;
  const BASE_HEIGHT = 720;

  return (
    <div 
      className="relative bg-white shadow-2xl overflow-hidden"
      style={{
        width: '100%',
        height: '100%',
        aspectRatio: '16/9',
      }}
    >
      {/* 
        Scaling Container 
        We render the content at 1280x720 and scale it to fit the parent container.
        This ensures text and layout look exactly the same at any size (thumbnail or fullscreen).
      */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${BASE_WIDTH}px`,
          height: `${BASE_HEIGHT}px`,
          transform: `scale(var(--slide-scale))`,
          transformOrigin: 'top left',
        }}
        // We use a CSS variable for scale to allow the parent to control it dynamically via ResizeObserver if needed,
        // but for now we can calculate it via JS or just let the parent handle the container size.
        // Actually, a simpler way for React is to use a ref to measure parent, but let's try a pure CSS approach if possible?
        // No, `container-type` is too new. Let's use a wrapper that calculates scale.
      />
      
      {/* 
         Wait, the previous approach was simpler but didn't handle text size.
         Let's try a different approach:
         The parent provides the container. We render a 1280x720 box inside, and use `transform: scale()` to fit the parent.
      */}
      <FitToParent>
        <div 
            className="w-[1280px] h-[720px] bg-white text-slate-900"
            dangerouslySetInnerHTML={{ __html: slide.content }} 
        />
      </FitToParent>
    </div>
  );
};

// Helper component to scale content to fit parent
const FitToParent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [scale, setScale] = React.useState(1);

    React.useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const updateScale = () => {
            const { width, height } = container.getBoundingClientRect();
            if (width === 0 || height === 0) return;

            // Calculate scale to fit both width and height (contain)
            const scaleX = width / 1280;
            const scaleY = height / 720;
            const newScale = Math.min(scaleX, scaleY);
            
            setScale(newScale);
        };

        // Initial calculation
        updateScale();

        // Use ResizeObserver for robust updates
        const observer = new ResizeObserver(updateScale);
        observer.observe(container);

        return () => observer.disconnect();
    }, []);

    return (
        <div ref={containerRef} className="w-full h-full relative overflow-hidden flex items-center justify-center bg-gray-900">
            <div style={{
                transform: `scale(${scale})`,
                transformOrigin: 'center center', // Center scaling
                width: '1280px',
                height: '720px',
                flexShrink: 0, // Prevent flex compression
            }}>
                {children}
            </div>
        </div>
    );
}

export default SlideRenderer;