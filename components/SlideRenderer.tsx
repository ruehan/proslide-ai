import React from 'react';
import { SlideContent, SlideLayout } from '../types';
import { ArrowRight, Activity, Zap, Layers } from 'lucide-react';

interface SlideRendererProps {
  slide: SlideContent;
  totalSlides: number;
  currentSlideIndex: number;
}

const SlideRenderer: React.FC<SlideRendererProps> = ({ slide, totalSlides, currentSlideIndex }) => {
  
  // Common Background wrapper
  // Reduced padding significantly to ensure content fits within the 16:9 aspect ratio without scrolling
  const SlideWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="w-full h-full bg-white relative flex flex-col p-6 md:p-8 overflow-hidden shadow-2xl">
        {/* Simple Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-blue-600 z-20" />
        
        {/* Header - Compact */}
        <div className="z-10 mb-4 border-b border-gray-100 pb-2 shrink-0">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight tracking-tight">{slide.title}</h2>
            {slide.subtitle && (
                <p className="text-sm md:text-base text-slate-500 mt-1 truncate">{slide.subtitle}</p>
            )}
        </div>

        {/* Content Area */}
        <div className="z-10 flex-1 flex flex-col justify-start min-h-0">
            {children}
        </div>

        {/* Minimal Footer */}
        <div className="z-10 mt-2 pt-2 flex justify-between items-end border-t border-slate-100 text-slate-400 text-[10px] md:text-xs font-medium shrink-0">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              {slide.footer || 'Internal Report'}
            </span>
            <span>{currentSlideIndex + 1} / {totalSlides}</span>
        </div>
    </div>
  );

  // Layout: Title Slide
  if (slide.layout === SlideLayout.TITLE) {
    return (
        <div className="w-full h-full bg-white relative flex flex-col items-center justify-center text-slate-900 overflow-hidden shadow-2xl p-6">
            {/* Simple decoration */}
            <div className="absolute top-0 left-0 w-full h-3 bg-blue-600"></div>
            <div className="absolute bottom-0 right-0 w-1/3 h-2 bg-slate-200"></div>
            
            <div className="z-10 max-w-4xl px-4 text-center">
                <div className="mb-6 inline-block">
                     <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs md:text-sm font-bold tracking-widest uppercase rounded">
                        Business Report
                     </span>
                </div>
                <h1 className="text-3xl md:text-5xl font-extrabold mb-6 leading-tight text-slate-900">
                    {slide.title}
                </h1>
                <div className="w-16 h-1 bg-blue-500 mx-auto mb-6"></div>
                <p className="text-base md:text-xl text-slate-500 font-light leading-relaxed max-w-2xl mx-auto">
                    {slide.subtitle}
                </p>
            </div>
            
            <div className="absolute bottom-6 w-full text-center text-slate-400 text-xs font-medium">
                Generated with ProSlide AI
            </div>
        </div>
    );
  }

  // Layout: Bullet Points & Conclusion
  // Optimized for space: smaller gap, dynamic text sizing
  if (slide.layout === SlideLayout.BULLETS || slide.layout === SlideLayout.CONCLUSION) {
    return (
      <SlideWrapper>
        <div className="flex flex-col justify-center h-full pl-2">
            <div className="space-y-3 md:space-y-4">
                {slide.bullets?.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                        <div className="mt-1.5 min-w-[12px] h-[12px] flex items-center justify-center">
                             <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-600 rounded-full"></div>
                        </div>
                        <p className="text-base md:text-lg text-slate-700 leading-snug font-normal">
                            {bullet}
                        </p>
                    </div>
                ))}
            </div>
        </div>
      </SlideWrapper>
    );
  }

  // Layout: Comparison Table
  if (slide.layout === SlideLayout.TABLE && slide.table) {
    return (
      <SlideWrapper>
        <div className="w-full h-full flex flex-col justify-center">
          <div className="w-full border-t border-b border-slate-200 overflow-hidden rounded-sm">
              <table className="w-full text-left border-collapse table-fixed">
                  <thead>
                      <tr className="bg-slate-50">
                          {slide.table.headers.map((header, idx) => (
                              <th key={idx} className="py-2 px-3 md:py-3 md:px-4 text-slate-900 font-bold text-xs md:text-sm border-b-2 border-slate-200 whitespace-nowrap">
                                  {header}
                              </th>
                          ))}
                      </tr>
                  </thead>
                  <tbody>
                      {slide.table.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors last:border-0">
                              {row.map((cell, cellIdx) => (
                                  <td key={cellIdx} className={`py-2 px-3 md:py-3 md:px-4 text-xs md:text-sm text-slate-700 leading-snug align-middle ${cellIdx === 0 ? 'font-semibold text-slate-900 bg-slate-50/30' : ''}`}>
                                      {cell}
                                  </td>
                              ))}
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
        </div>
      </SlideWrapper>
    );
  }

  // Layout: Process / Workflow
  // Changed to GRID (Horizontal) to prevent vertical overflow in 16:9 slides
  if (slide.layout === SlideLayout.PROCESS && slide.processSteps) {
    return (
      <SlideWrapper>
        <div className="h-full flex flex-col justify-center">
            {/* Always use 3 columns on slide view to utilize width. Vertical stacking causes overflow. */}
            <div className="grid grid-cols-3 gap-4 h-full max-h-[400px]">
                {slide.processSteps.map((step, idx) => (
                    <div key={idx} className="bg-white rounded-lg p-3 md:p-4 border border-slate-200 shadow-sm relative flex flex-col h-full">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-2xl md:text-3xl font-bold text-slate-100">0{idx + 1}</span>
                            <div className="w-6 h-6 md:w-8 md:h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600">
                                {idx === 0 ? <Activity className="w-3 h-3 md:w-4 md:h-4"/> : idx === 1 ? <Layers className="w-3 h-3 md:w-4 md:h-4"/> : <Zap className="w-3 h-3 md:w-4 md:h-4"/>}
                            </div>
                        </div>
                        <h3 className="text-sm md:text-base font-bold text-slate-900 mb-2 leading-tight">{step.title}</h3>
                        <p className="text-slate-600 leading-snug text-xs md:text-sm flex-1 overflow-hidden">
                            {step.description}
                        </p>
                        
                        {idx < (slide.processSteps?.length || 0) - 1 && (
                            <div className="absolute top-1/2 -right-3 transform -translate-y-1/2 z-20 text-slate-300 bg-white rounded-full">
                                <ArrowRight className="w-4 h-4" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
      </SlideWrapper>
    );
  }

  // Fallback
  return (
    <SlideWrapper>
      <div className="text-slate-500 italic">Content format not supported.</div>
    </SlideWrapper>
  );
};

export default SlideRenderer;