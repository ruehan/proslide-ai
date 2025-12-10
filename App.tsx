import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generatePresentationContent } from './services/geminiService';
import SlideRenderer from './components/SlideRenderer';
import { SlideContent, SlideLayout } from './types';
import { ChevronLeft, ChevronRight, Layout, MonitorPlay, Plus, Search, ZoomIn, ZoomOut, RotateCcw, Maximize, X } from 'lucide-react';

// Constants for Fixed Slide Resolution (720p 16:9 Base)
const SLIDE_WIDTH = 1280;
const SLIDE_HEIGHT = 720;

// Hardcoded slides based on user's specific request
const INITIAL_SLIDES: SlideContent[] = [
  {
    title: "AWS Kiro vs. Google Antigravity",
    subtitle: "AI Studio를 활용한 차세대 디자인 개발 워크플로우 및 플랫폼 비교 분석",
    layout: SlideLayout.TITLE,
    footer: "업무 보고용 자료"
  },
  {
    title: "AWS Kiro란?",
    subtitle: "에이전트 기반 IDE (Agent-based IDE) 정의",
    layout: SlideLayout.BULLETS,
    bullets: [
      "개발자의 의도를 파악하여 코드를 작성하고 수정하는 에이전트 기반 IDE",
      "자연어 명령을 통해 복잡한 인프라 구성 및 애플리케이션 로직 구현 지원",
      "클라우드 네이티브 개발 환경에 최적화되어 AWS 리소스와의 매끄러운 통합 제공",
      "단순 코딩 도구를 넘어선, 프로젝트 전반을 조율하는 AI 파트너 역할 수행"
    ],
    footer: "AWS Kiro 개요"
  },
  {
    title: "Kiro Spec 모드의 이점",
    subtitle: "기획 및 설계 단계에서의 혁신",
    layout: SlideLayout.PROCESS, // Using Process layout to show the flow of benefits
    processSteps: [
      {
        title: "요구사항 정의",
        description: "프로젝트 요구사항을 자연어로 입력하면 명확한 기술 스펙(Spec)으로 자동 변환"
      },
      {
        title: "설계 자동화",
        description: "입력된 스펙을 바탕으로 시스템 아키텍처 및 데이터 모델을 자동으로 설계"
      },
      {
        title: "Task 생성",
        description: "개발 단계별로 필요한 구체적인 작업(Task) 목록을 도출하여 즉시 개발 착수 지원"
      }
    ],
    footer: "Kiro Spec Mode"
  },
  {
    title: "Kiro vs. Antigravity 핵심 비교",
    subtitle: "두 플랫폼의 주요 특징 및 개발 방식 차이점",
    layout: SlideLayout.TABLE,
    table: {
      headers: ["구분", "AWS Kiro", "Google Antigravity"],
      rows: [
        ["핵심 철학", "에이전트 중심의 코드/인프라 생성", "풀스택 통합 및 시각적 개발 도구"],
        ["개발 방식", "Spec 모드 기반의 자연어 명령형", "코드와 비주얼 에디터의 양방향 동기화"],
        ["주요 강점", "AWS 생태계 연동, 백엔드 로직 설계", "Google Cloud/Firebase 통합, 빠른 배포"],
        ["타겟 유저", "엔터프라이즈 백엔드/인프라 개발자", "풀스택 개발자 및 스타트업 메이커"]
      ]
    },
    footer: "플랫폼 비교 분석"
  },
  {
    title: "Google AI Studio 디자인 개발",
    subtitle: "AI를 활용한 초고속 디자인-코드 워크플로우",
    layout: SlideLayout.PROCESS,
    processSteps: [
      {
        title: "레퍼런스 확보",
        description: "Mobbin, Dribbble 등에서 레퍼런스 이미지를 수집하여 디자인 방향성 설정"
      },
      {
        title: "AI 프롬프팅",
        description: "Google AI Studio에 이미지와 요구사항을 입력하여 UI 코드 생성 요청"
      },
      {
        title: "즉시 구현",
        description: "생성된 코드를 프로젝트에 적용하여 디자인 시안을 실제 작동하는 앱으로 고속 변환"
      }
    ],
    footer: "Design Workflow"
  },
  {
    title: "결론 및 요약",
    subtitle: "업무 효율화를 위한 도입 전략",
    layout: SlideLayout.CONCLUSION,
    bullets: [
      "AWS Kiro는 복잡한 비즈니스 로직과 인프라 설계가 필요한 프로젝트에 적합",
      "Antigravity와 AI Studio는 빠른 프로토타이핑과 시각적 결과물이 중요한 프로젝트에 유리",
      "각 도구의 특성을 이해하고 프로젝트 성격에 맞춰 적재적소에 활용하는 하이브리드 전략 권장"
    ],
    footer: "Summary"
  }
];

export default function App() {
  // Initialize directly with the content requested
  const [slides, setSlides] = useState<SlideContent[] | null>(INITIAL_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Zoom state (Default to slightly zoomed out to fit typical screens)
  const [zoom, setZoom] = useState(0.85);
  
  // State for generating NEW slides if user wants
  const [isGenerating, setIsGenerating] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const nextSlide = useCallback(() => {
    if (slides && currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    }
  }, [slides, currentSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  }, [currentSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!slides) return;
      
      // Navigation
      if (e.key === 'ArrowRight' || e.key === 'Space') {
          // If we are focused on a text input (future proofing), ignore
          if (document.activeElement?.tagName === 'INPUT') return;
          nextSlide();
      }
      if (e.key === 'ArrowLeft') {
          prevSlide();
      }
      
      // Zoom shortcuts (Ctrl + / Ctrl -)
      if (e.ctrlKey || e.metaKey) {
          if (e.key === '=' || e.key === '+') {
              e.preventDefault();
              setZoom(z => Math.min(3, z + 0.1));
          }
          if (e.key === '-') {
              e.preventDefault();
              setZoom(z => Math.max(0.2, z - 0.1));
          }
          if (e.key === '0') {
              e.preventDefault();
              setZoom(0.85); // Reset
          }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slides, nextSlide, prevSlide]);

  // Fullscreen toggle logic
  // Also toggles sidebar visibility indirectly via state
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
        // Optional: Auto-fit to screen when entering presentation mode
        setZoom(0.9); 
      }).catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
           setIsFullscreen(false);
        });
      }
    }
  };

  // Listen for native fullscreen change (e.g. user pressing Escape)
  useEffect(() => {
    const handleFullscreenChange = () => {
        setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Zoom Handler with Wheel (Requires Ctrl key to separate from scrolling)
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
        e.preventDefault(); // Try to prevent browser zoom
        
        const sensitivity = 0.001; // Adjust for smooth zoom
        const delta = -e.deltaY * sensitivity * 2; // Multiplier for speed
        
        setZoom(prev => {
            const newZoom = prev + delta;
            return Math.min(Math.max(0.2, newZoom), 4.0);
        });
    }
  }, []);

  // Prevent browser native zoom when using wheel inside the container
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
        const preventDefaultZoom = (e: WheelEvent) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
            }
        };
        // Add non-passive event listener to strictly prevent default
        container.addEventListener('wheel', preventDefaultZoom, { passive: false });
        return () => container.removeEventListener('wheel', preventDefaultZoom);
    }
  }, []);

  const resetZoom = () => setZoom(1);
  const fitToScreen = () => setZoom(0.7); // Approximate fit for laptop screens

  // If slides are somehow null (e.g. creating new deck), show loading or simple generator
  const handleCreateNew = async () => {
     const newTopic = prompt("Enter a new topic for presentation generation:");
     if (newTopic && newTopic.trim()) {
         setIsGenerating(true);
         try {
             const newSlides = await generatePresentationContent(newTopic);
             setSlides(newSlides);
             setCurrentSlide(0);
         } catch (e) {
             alert("Failed to generate content");
         } finally {
             setIsGenerating(false);
         }
     }
  };

  if (!slides) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <div className="h-screen w-full bg-slate-900 flex flex-col md:flex-row overflow-hidden">
      
      {/* Sidebar (Desktop) - Hidden in Fullscreen Mode */}
      {!isFullscreen && (
        <div className="hidden md:flex flex-col w-64 bg-slate-800 border-r border-slate-700 overflow-y-auto no-scrollbar shrink-0 transition-all">
            <div className="p-4 border-b border-slate-700">
            <h2 className="text-slate-300 font-bold flex items-center gap-2">
                <Layout className="w-5 h-5" />
                Slides
            </h2>
            </div>
            <div className="flex-1 p-4 space-y-3">
                {slides.map((slide, idx) => (
                    <button
                        key={idx}
                        onClick={() => { setCurrentSlide(idx); }}
                        className={`w-full text-left p-3 rounded-lg text-sm transition-all border ${
                            currentSlide === idx 
                            ? 'bg-blue-600 border-blue-500 text-white shadow-md' 
                            : 'bg-slate-700 border-transparent text-slate-300 hover:bg-slate-600'
                        }`}
                    >
                        <div className="font-semibold truncate mb-1">Slide {idx + 1}</div>
                        <div className="truncate opacity-80 text-xs">{slide.title}</div>
                    </button>
                ))}
            </div>
            <div className="p-4 border-t border-slate-700">
            <button 
                onClick={handleCreateNew}
                disabled={isGenerating}
                className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2"
            >
                {isGenerating ? "Generating..." : <><Plus className="w-3 h-3"/> New Deck</>}
            </button>
            </div>
        </div>
      )}

      {/* Main Stage */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Toolbar */}
        <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-20">
             <div className="text-slate-800 font-bold truncate max-w-md text-lg">
                 {slides[currentSlide].title}
             </div>
             
             <div className="flex items-center gap-3">
                 {/* Zoom Controls */}
                 <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                    <button onClick={() => setZoom(z => Math.max(0.2, z - 0.1))} className="p-1.5 hover:bg-white rounded text-slate-600 transition-colors" title="Zoom Out (Ctrl+-)">
                        <ZoomOut className="w-4 h-4"/>
                    </button>
                    <span className="text-xs font-mono w-12 text-center text-slate-600 select-none">
                        {Math.round(zoom * 100)}%
                    </span>
                    <button onClick={() => setZoom(z => Math.min(4, z + 0.1))} className="p-1.5 hover:bg-white rounded text-slate-600 transition-colors" title="Zoom In (Ctrl++)">
                        <ZoomIn className="w-4 h-4"/>
                    </button>
                    <div className="w-px h-4 bg-slate-300 mx-1"></div>
                    <button onClick={fitToScreen} className="p-1.5 hover:bg-white rounded text-slate-600 transition-colors" title="Fit to Screen">
                        <Maximize className="w-4 h-4"/>
                    </button>
                    <button onClick={resetZoom} className="p-1.5 hover:bg-white rounded text-slate-600 transition-colors" title="Actual Size (100%)">
                        <RotateCcw className="w-4 h-4"/>
                    </button>
                 </div>

                 <div className="w-px h-6 bg-slate-200 mx-2 hidden md:block"></div>

                 <span className="text-sm text-slate-500 font-mono hidden md:block">
                     {currentSlide + 1} / {slides.length}
                 </span>
                 
                 {/* Primary Fullscreen Action Button */}
                 <button 
                    onClick={toggleFullscreen}
                    className={`ml-2 flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-semibold transition-all shadow-sm ${
                        isFullscreen 
                        ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                    title={isFullscreen ? "Exit Fullscreen" : "Start Presentation"}
                 >
                     {isFullscreen ? <X className="w-4 h-4" /> : <MonitorPlay className="w-4 h-4" />}
                     <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Present'}</span>
                 </button>
             </div>
        </div>

        {/* Slide Viewport - Infinite Canvas Style */}
        <div 
            ref={scrollContainerRef}
            className="flex-1 bg-slate-200 overflow-auto flex relative"
            onWheel={handleWheel}
        >
            {/* 
               The Sizing Wrapper:
               Controls the physical scrollable area.
               'm-auto' ensures centering when the slide is smaller than the viewport.
            */}
            <div 
                className="flex-none m-auto transition-all duration-75 ease-out shadow-2xl bg-white"
                style={{
                    width: `${SLIDE_WIDTH * zoom}px`,
                    height: `${SLIDE_HEIGHT * zoom}px`,
                    margin: 'auto', // Centers in flex container
                }}
            >
                {/* 
                    The Transform Wrapper:
                    Renders the slide at fixed resolution and scales it up/down.
                    Origin is top-left because the parent Sizing Wrapper handles the centering/layout.
                */}
                <div style={{
                    width: `${SLIDE_WIDTH}px`,
                    height: `${SLIDE_HEIGHT}px`,
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                }}>
                    <SlideRenderer 
                        slide={slides[currentSlide]} 
                        totalSlides={slides.length}
                        currentSlideIndex={currentSlide}
                    />
                </div>
            </div>
            
            {/* Floating Nav Controls - Sticky to viewport bottom */}
            <div className="fixed bottom-6 left-1/2 md:left-[calc(50%+8rem)] transform -translate-x-1/2 flex gap-4 z-30 pointer-events-none">
                <button 
                    onClick={prevSlide}
                    disabled={currentSlide === 0}
                    className="w-12 h-12 rounded-full bg-slate-800/90 backdrop-blur-sm text-white flex items-center justify-center hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg hover:scale-110 pointer-events-auto"
                >
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <button 
                    onClick={nextSlide}
                    disabled={currentSlide === slides.length - 1}
                    className="w-12 h-12 rounded-full bg-blue-600/90 backdrop-blur-sm text-white flex items-center justify-center hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg hover:scale-110 pointer-events-auto"
                >
                    <ChevronRight className="w-6 h-6" />
                </button>
            </div>
        </div>
      </div>

    </div>
  );
}