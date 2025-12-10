import React, { useMemo } from 'react';
import { Slide } from '../types';
import { usePresentationStore } from '../store/usePresentationStore';
import { applyTheme } from '../utils/themes';

interface SlideRendererProps {
  slide: Slide;
  mode?: 'editor' | 'preview' | 'presentation';
}

const SlideRenderer: React.FC<SlideRendererProps> = ({ slide, mode = 'editor' }) => {
  const { theme } = usePresentationStore();

  // Apply theme to content
  const themedContent = useMemo(() => {
    return applyTheme(slide.content, theme);
  }, [slide.content, theme]);

  return (
    <div 
      className="relative bg-white shadow-2xl overflow-hidden flex items-center justify-center bg-gray-900"
      style={{
        width: '100%',
        height: '100%',
        aspectRatio: '16/9',
      }}
    >
      <FitToParent>
        <div 
            className="w-[1280px] h-[720px] bg-white text-slate-900"
            dangerouslySetInnerHTML={{ __html: themedContent }} 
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