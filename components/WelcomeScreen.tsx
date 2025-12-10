import React, { useState } from 'react';
import { usePresentationStore } from '../store/usePresentationStore';
import { generatePresentation } from '../services/geminiService';
import { Sparkles, Loader2, Upload } from 'lucide-react';

const WelcomeScreen: React.FC = () => {
  const { createNewPresentation, setPresentation } = usePresentationStore();
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const slides = await generatePresentation(topic);
      createNewPresentation(topic, slides);
    } catch (error) {
      console.error("Failed to generate presentation", error);
      alert("Failed to generate presentation. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.slides && Array.isArray(json.slides)) {
            setPresentation(json);
        } else {
            alert("Invalid presentation file format.");
        }
      } catch (error) {
        console.error("Import failed", error);
        alert("Failed to import file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-500 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg transform rotate-3">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">ProSlide AI</h1>
          <p className="text-blue-200 text-lg">Generate professional presentations in seconds.</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What would you like to present? (e.g., 'Q4 Marketing Strategy')"
              className="w-full px-6 py-4 bg-white/90 rounded-xl text-lg text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-blue-500/50 outline-none transition-all"
              disabled={isGenerating}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white text-lg font-semibold rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Generating Slides...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Presentation
              </>
            )}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-transparent text-slate-400">or</span>
            </div>
          </div>

          <label className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-base font-medium rounded-xl transition-all border border-white/10 cursor-pointer flex items-center justify-center gap-2">
            <Upload className="w-5 h-5" />
            Import Existing Presentation
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>

        <div className="mt-8 text-center">
            <p className="text-slate-400 text-sm">Powered by Gemini 2.5 Flash Lite</p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
