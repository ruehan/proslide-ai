export interface Theme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
  };
  font?: string;
}

export const THEMES: Theme[] = [
  {
    id: 'default',
    name: 'Modern Blue',
    colors: {
      primary: 'blue-600',
      secondary: 'slate-500',
      background: 'white',
      text: 'slate-900',
      accent: 'blue-50',
    },
  },
  {
    id: 'dark',
    name: 'Dark Mode',
    colors: {
      primary: 'blue-500',
      secondary: 'gray-400',
      background: 'gray-900',
      text: 'white',
      accent: 'gray-800',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Forest',
    colors: {
      primary: 'emerald-600',
      secondary: 'stone-500',
      background: 'stone-50',
      text: 'stone-900',
      accent: 'emerald-50',
    },
  },
  {
    id: 'purple',
    name: 'Creative Purple',
    colors: {
      primary: 'purple-600',
      secondary: 'zinc-500',
      background: 'white',
      text: 'zinc-900',
      accent: 'purple-50',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset Orange',
    colors: {
      primary: 'orange-500',
      secondary: 'slate-500',
      background: 'slate-50',
      text: 'slate-900',
      accent: 'orange-50',
    },
  },
];

export const applyTheme = (htmlContent: string, themeId: string): string => {
  const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
  const defaultTheme = THEMES[0];

  let processedHtml = htmlContent;

  // Helper to replace all occurrences of a class
  const replaceClass = (from: string, to: string) => {
    const regex = new RegExp(`\\b${from}\\b`, 'g');
    processedHtml = processedHtml.replace(regex, to);
  };

  // Replace colors
  // We map the default theme's classes to the target theme's classes
  replaceClass(defaultTheme.colors.primary, theme.colors.primary);
  replaceClass(defaultTheme.colors.secondary, theme.colors.secondary);
  replaceClass(defaultTheme.colors.background, theme.colors.background);
  replaceClass(defaultTheme.colors.text, theme.colors.text);
  replaceClass(defaultTheme.colors.accent, theme.colors.accent);

  // Special handling for bg-white/bg-gray-50/bg-slate-50 variations if switching to Dark Mode
  if (theme.id === 'dark') {
      replaceClass('bg-white', 'bg-gray-900');
      replaceClass('bg-slate-50', 'bg-gray-800');
      replaceClass('bg-gray-50', 'bg-gray-800');
      replaceClass('text-slate-900', 'text-white');
      replaceClass('text-slate-700', 'text-gray-300');
      replaceClass('text-slate-600', 'text-gray-400');
      replaceClass('text-slate-500', 'text-gray-500');
      replaceClass('border-gray-200', 'border-gray-700');
      replaceClass('border-slate-200', 'border-gray-700');
      replaceClass('border-slate-100', 'border-gray-800');
  }

  return processedHtml;
};
