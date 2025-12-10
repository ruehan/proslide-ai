export enum SlideLayout {
  TITLE = 'TITLE',
  BULLETS = 'BULLETS',
  TABLE = 'TABLE',
  PROCESS = 'PROCESS',
  CONCLUSION = 'CONCLUSION'
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface SlideContent {
  title: string;
  subtitle?: string;
  layout: SlideLayout;
  bullets?: string[];
  table?: TableData;
  processSteps?: { title: string; description: string }[];
  footer?: string;
}

export interface Presentation {
  topic: string;
  slides: SlideContent[];
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
}