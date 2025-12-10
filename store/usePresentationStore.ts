import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Presentation, Slide } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface PresentationState {
  currentPresentation: Presentation;
  currentSlideIndex: number;
  
  // Actions
  setPresentation: (presentation: Presentation) => void;
  setCurrentSlideIndex: (index: number) => void;
  addSlide: (slide: Slide, index?: number) => void;
  updateSlide: (id: string, updates: Partial<Slide>) => void;
  removeSlide: (id: string) => void;
  setSlides: (slides: Slide[]) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  createNewPresentation: (title: string, slides: Slide[]) => void;
  theme: string;
  setTheme: (themeId: string) => void;
}

// Restored Slides from previous version, converted to HTML
const restoredSlides: Slide[] = [
  {
    id: 'slide-1',
    content: `
      <div class="w-full h-full bg-white relative flex flex-col items-center justify-center text-slate-900 overflow-hidden p-12">
        <div class="absolute top-0 left-0 w-full h-4 bg-blue-600"></div>
        <div class="absolute bottom-0 right-0 w-1/3 h-3 bg-slate-200"></div>
        <div class="z-10 max-w-4xl text-center">
            <div class="mb-8 inline-block">
                 <span class="px-4 py-2 bg-blue-50 text-blue-700 text-sm font-bold tracking-widest uppercase rounded">
                    Business Report
                 </span>
            </div>
            <h1 class="text-6xl font-extrabold mb-8 leading-tight text-slate-900">
                AWS Kiro vs. Google Antigravity
            </h1>
            <div class="w-24 h-2 bg-blue-500 mx-auto mb-8"></div>
            <p class="text-2xl text-slate-500 font-light leading-relaxed max-w-3xl mx-auto">
                AI Studio를 활용한 차세대 디자인 개발 워크플로우 및 플랫폼 비교 분석
            </p>
        </div>
        <div class="absolute bottom-8 w-full text-center text-slate-400 text-sm font-medium">
            업무 보고용 자료
        </div>
      </div>
    `,
    notes: "Title Slide",
    theme: "blue"
  },
  {
    id: 'slide-2',
    content: `
      <div class="w-full h-full bg-white relative flex flex-col p-12 overflow-hidden">
        <div class="absolute top-0 left-0 right-0 h-3 bg-blue-600 z-20"></div>
        <div class="z-10 mb-8 border-b border-gray-100 pb-4">
            <h2 class="text-4xl font-bold text-slate-900">AWS Kiro란?</h2>
            <p class="text-xl text-slate-500 mt-2">에이전트 기반 IDE (Agent-based IDE) 정의</p>
        </div>
        <div class="z-10 flex-1 flex flex-col justify-center">
            <div class="space-y-6">
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-blue-600 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700">개발자의 의도를 파악하여 코드를 작성하고 수정하는 에이전트 기반 IDE</p>
                </div>
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-blue-600 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700">자연어 명령을 통해 복잡한 인프라 구성 및 애플리케이션 로직 구현 지원</p>
                </div>
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-blue-600 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700">클라우드 네이티브 개발 환경에 최적화되어 AWS 리소스와의 매끄러운 통합 제공</p>
                </div>
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-blue-600 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700">단순 코딩 도구를 넘어선, 프로젝트 전반을 조율하는 AI 파트너 역할 수행</p>
                </div>
            </div>
        </div>
        <div class="z-10 mt-4 pt-4 border-t border-slate-100 text-slate-400 text-sm flex justify-between">
            <span>AWS Kiro 개요</span>
            <span>2 / 6</span>
        </div>
      </div>
    `,
    notes: "Bullet points about AWS Kiro",
    theme: "blue"
  },
  {
    id: 'slide-3',
    content: `
      <div class="w-full h-full bg-white relative flex flex-col p-12 overflow-hidden">
        <div class="absolute top-0 left-0 right-0 h-3 bg-blue-600 z-20"></div>
        <div class="z-10 mb-8 border-b border-gray-100 pb-4">
            <h2 class="text-4xl font-bold text-slate-900">Kiro Spec 모드의 이점</h2>
            <p class="text-xl text-slate-500 mt-2">기획 및 설계 단계에서의 혁신</p>
        </div>
        <div class="z-10 flex-1 grid grid-cols-3 gap-8 items-center">
            <div class="bg-slate-50 rounded-xl p-8 border border-slate-200 h-full flex flex-col shadow-sm">
                <div class="text-4xl font-bold text-blue-200 mb-4">01</div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4">요구사항 정의</h3>
                <p class="text-lg text-slate-600">프로젝트 요구사항을 자연어로 입력하면 명확한 기술 스펙(Spec)으로 자동 변환</p>
            </div>
            <div class="bg-slate-50 rounded-xl p-8 border border-slate-200 h-full flex flex-col shadow-sm">
                <div class="text-4xl font-bold text-blue-200 mb-4">02</div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4">설계 자동화</h3>
                <p class="text-lg text-slate-600">입력된 스펙을 바탕으로 시스템 아키텍처 및 데이터 모델을 자동으로 설계</p>
            </div>
            <div class="bg-slate-50 rounded-xl p-8 border border-slate-200 h-full flex flex-col shadow-sm">
                <div class="text-4xl font-bold text-blue-200 mb-4">03</div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4">Task 생성</h3>
                <p class="text-lg text-slate-600">개발 단계별로 필요한 구체적인 작업(Task) 목록을 도출하여 즉시 개발 착수 지원</p>
            </div>
        </div>
        <div class="z-10 mt-4 pt-4 border-t border-slate-100 text-slate-400 text-sm flex justify-between">
            <span>Kiro Spec Mode</span>
            <span>3 / 6</span>
        </div>
      </div>
    `,
    notes: "Process flow",
    theme: "blue"
  },
  {
    id: 'slide-4',
    content: `
      <div class="w-full h-full bg-white relative flex flex-col p-12 overflow-hidden">
        <div class="absolute top-0 left-0 right-0 h-3 bg-blue-600 z-20"></div>
        <div class="z-10 mb-8 border-b border-gray-100 pb-4">
            <h2 class="text-4xl font-bold text-slate-900">Kiro vs. Antigravity 핵심 비교</h2>
            <p class="text-xl text-slate-500 mt-2">두 플랫폼의 주요 특징 및 개발 방식 차이점</p>
        </div>
        <div class="z-10 flex-1 flex flex-col justify-center">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="bg-slate-100">
                        <th class="p-4 text-slate-900 font-bold text-lg border-b-2 border-slate-300">구분</th>
                        <th class="p-4 text-slate-900 font-bold text-lg border-b-2 border-slate-300">AWS Kiro</th>
                        <th class="p-4 text-slate-900 font-bold text-lg border-b-2 border-slate-300">Google Antigravity</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="border-b border-slate-200">
                        <td class="p-4 text-lg font-semibold text-slate-900 bg-slate-50">핵심 철학</td>
                        <td class="p-4 text-lg text-slate-700">에이전트 중심의 코드/인프라 생성</td>
                        <td class="p-4 text-lg text-slate-700">풀스택 통합 및 시각적 개발 도구</td>
                    </tr>
                    <tr class="border-b border-slate-200">
                        <td class="p-4 text-lg font-semibold text-slate-900 bg-slate-50">개발 방식</td>
                        <td class="p-4 text-lg text-slate-700">Spec 모드 기반의 자연어 명령형</td>
                        <td class="p-4 text-lg text-slate-700">코드와 비주얼 에디터의 양방향 동기화</td>
                    </tr>
                    <tr class="border-b border-slate-200">
                        <td class="p-4 text-lg font-semibold text-slate-900 bg-slate-50">주요 강점</td>
                        <td class="p-4 text-lg text-slate-700">AWS 생태계 연동, 백엔드 로직 설계</td>
                        <td class="p-4 text-lg text-slate-700">Google Cloud/Firebase 통합, 빠른 배포</td>
                    </tr>
                    <tr>
                        <td class="p-4 text-lg font-semibold text-slate-900 bg-slate-50">타겟 유저</td>
                        <td class="p-4 text-lg text-slate-700">엔터프라이즈 백엔드/인프라 개발자</td>
                        <td class="p-4 text-lg text-slate-700">풀스택 개발자 및 스타트업 메이커</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="z-10 mt-4 pt-4 border-t border-slate-100 text-slate-400 text-sm flex justify-between">
            <span>플랫폼 비교 분석</span>
            <span>4 / 6</span>
        </div>
      </div>
    `,
    notes: "Comparison Table",
    theme: "blue"
  },
  {
    id: 'slide-5',
    content: `
      <div class="w-full h-full bg-white relative flex flex-col p-12 overflow-hidden">
        <div class="absolute top-0 left-0 right-0 h-3 bg-blue-600 z-20"></div>
        <div class="z-10 mb-8 border-b border-gray-100 pb-4">
            <h2 class="text-4xl font-bold text-slate-900">Google AI Studio 디자인 개발</h2>
            <p class="text-xl text-slate-500 mt-2">AI를 활용한 초고속 디자인-코드 워크플로우</p>
        </div>
        <div class="z-10 flex-1 grid grid-cols-3 gap-8 items-center">
            <div class="bg-white rounded-xl p-8 border border-slate-200 h-full flex flex-col shadow-lg relative">
                <div class="absolute top-4 right-4 text-blue-100 text-6xl font-bold opacity-50">1</div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4 z-10">레퍼런스 확보</h3>
                <p class="text-lg text-slate-600 z-10">Mobbin, Dribbble 등에서 레퍼런스 이미지를 수집하여 디자인 방향성 설정</p>
            </div>
            <div class="bg-white rounded-xl p-8 border border-slate-200 h-full flex flex-col shadow-lg relative">
                <div class="absolute top-4 right-4 text-blue-100 text-6xl font-bold opacity-50">2</div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4 z-10">AI 프롬프팅</h3>
                <p class="text-lg text-slate-600 z-10">Google AI Studio에 이미지와 요구사항을 입력하여 UI 코드 생성 요청</p>
            </div>
            <div class="bg-white rounded-xl p-8 border border-slate-200 h-full flex flex-col shadow-lg relative">
                <div class="absolute top-4 right-4 text-blue-100 text-6xl font-bold opacity-50">3</div>
                <h3 class="text-2xl font-bold text-slate-900 mb-4 z-10">즉시 구현</h3>
                <p class="text-lg text-slate-600 z-10">생성된 코드를 프로젝트에 적용하여 디자인 시안을 실제 작동하는 앱으로 고속 변환</p>
            </div>
        </div>
        <div class="z-10 mt-4 pt-4 border-t border-slate-100 text-slate-400 text-sm flex justify-between">
            <span>Design Workflow</span>
            <span>5 / 6</span>
        </div>
      </div>
    `,
    notes: "Design Workflow",
    theme: "blue"
  },
  {
    id: 'slide-6',
    content: `
      <div class="w-full h-full bg-white relative flex flex-col p-12 overflow-hidden">
        <div class="absolute top-0 left-0 right-0 h-3 bg-blue-600 z-20"></div>
        <div class="z-10 mb-8 border-b border-gray-100 pb-4">
            <h2 class="text-4xl font-bold text-slate-900">결론 및 요약</h2>
            <p class="text-xl text-slate-500 mt-2">업무 효율화를 위한 도입 전략</p>
        </div>
        <div class="z-10 flex-1 flex flex-col justify-center">
            <div class="space-y-6">
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-green-500 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700">AWS Kiro는 복잡한 비즈니스 로직과 인프라 설계가 필요한 프로젝트에 적합</p>
                </div>
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-green-500 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700">Antigravity와 AI Studio는 빠른 프로토타이핑과 시각적 결과물이 중요한 프로젝트에 유리</p>
                </div>
                <div class="flex items-start gap-4">
                    <div class="mt-2 w-3 h-3 bg-green-500 rounded-full shrink-0"></div>
                    <p class="text-2xl text-slate-700 font-bold">각 도구의 특성을 이해하고 프로젝트 성격에 맞춰 적재적소에 활용하는 하이브리드 전략 권장</p>
                </div>
            </div>
        </div>
        <div class="z-10 mt-4 pt-4 border-t border-slate-100 text-slate-400 text-sm flex justify-between">
            <span>Summary</span>
            <span>6 / 6</span>
        </div>
      </div>
    `,
    notes: "Conclusion",
    theme: "blue"
  }
];

const initialPresentation: Presentation = {
  id: 'default',
  title: 'Untitled Presentation',
  slides: [],
  createdAt: Date.now(),
};

export const usePresentationStore = create<PresentationState>()(
  persist(
    (set, get) => ({
      currentPresentation: initialPresentation,
      currentSlideIndex: 0,
      theme: 'default',

      setTheme: (themeId: string) => set({ theme: themeId }),

      setPresentation: (presentation) => set({ currentPresentation: presentation }),
      
      setCurrentSlideIndex: (index) => {
        const { slides } = get().currentPresentation;
        if (index >= 0 && index < slides.length) {
          set({ currentSlideIndex: index });
        }
      },

      addSlide: (slide, index) => {
        set((state) => {
          const slides = [...state.currentPresentation.slides];
          const insertIndex = index !== undefined ? index : slides.length;
          slides.splice(insertIndex, 0, slide);
          
          return {
            currentPresentation: {
              ...state.currentPresentation,
              slides,
            },
            currentSlideIndex: insertIndex,
          };
        });
      },

      updateSlide: (id, updates) => {
        set((state) => {
          const slides = state.currentPresentation.slides.map((slide) =>
            slide.id === id ? { ...slide, ...updates } : slide
          );
          return {
            currentPresentation: {
              ...state.currentPresentation,
              slides,
            },
          };
        });
      },

      removeSlide: (id) => {
        set((state) => {
          const slides = state.currentPresentation.slides.filter((s) => s.id !== id);
          let newIndex = state.currentSlideIndex;
          
          if (newIndex >= slides.length) {
            newIndex = Math.max(0, slides.length - 1);
          }

          return {
            currentPresentation: {
              ...state.currentPresentation,
              slides,
            },
            currentSlideIndex: newIndex,
          };
        });
      },

      setSlides: (slides) => {
        set((state) => ({
          currentPresentation: {
            ...state.currentPresentation,
            slides,
          },
          currentSlideIndex: 0,
        }));
      },

      reorderSlides: (fromIndex: number, toIndex: number) => {
        set((state) => {
          const slides = [...state.currentPresentation.slides];
          const [movedSlide] = slides.splice(fromIndex, 1);
          slides.splice(toIndex, 0, movedSlide);

          // Adjust current index if needed
          let newIndex = state.currentSlideIndex;
          if (state.currentSlideIndex === fromIndex) {
            newIndex = toIndex;
          } else if (
            state.currentSlideIndex > fromIndex &&
            state.currentSlideIndex <= toIndex
          ) {
            newIndex -= 1;
          } else if (
            state.currentSlideIndex < fromIndex &&
            state.currentSlideIndex >= toIndex
          ) {
            newIndex += 1;
          }

          return {
            currentPresentation: {
              ...state.currentPresentation,
              slides,
            },
            currentSlideIndex: newIndex,
          };
        });
      },

      createNewPresentation: (title, slides) => {
        set({
          currentPresentation: {
            id: uuidv4(),
            title,
            slides,
            createdAt: Date.now(),
          },
          currentSlideIndex: 0,
        });
      },
    }),
    {
      name: 'proslide-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
