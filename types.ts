export interface Slide {
  id: string;
  content: string; // HTML content
  notes?: string;
  theme?: string;
}

export interface Presentation {
  id: string;
  title: string;
  slides: Slide[];
  createdAt: number;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
}