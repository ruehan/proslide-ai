import React, { useState } from 'react';
import { usePresentationStore } from '../store/usePresentationStore';
import SlideRenderer from './SlideRenderer';
import { editSlide } from '../services/geminiService';
import { Wand2, Loader2, Play } from 'lucide-react';

interface SlideEditorProps {
  onStartPresentation: () => void;
}

const SlideEditor: React.FC<SlideEditorProps> = ({ onStartPresentation }) => {
  const { currentPresentation, currentSlideIndex, updateSlide } = usePresentationStore();
  const currentSlide = currentPresentation.slides[currentSlideIndex];
  
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  if (!currentSlide) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 text-gray-400">
        Select a slide to edit
      </div>
    );
  }

  const handleEdit = async () => {
    if (!editPrompt.trim()) return;

    setIsEditing(true);
    try {
      const updatedContent = await editSlide(currentSlide.content, editPrompt);
      updateSlide(currentSlide.id, { content: updatedContent });
      setEditPrompt('');
    } catch (error) {
      console.error("Failed to edit slide", error);
      alert("Failed to edit slide. Please try again.");
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-100 overflow-hidden">
      {/* Toolbar / Header */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center px-6 justify-between shrink-0">
        <h1 className="font-semibold text-gray-800 truncate max-w-md">
          {currentPresentation.title}
        </h1>
        <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
            Slide {currentSlideIndex + 1} of {currentPresentation.slides.length}
            </div>
            <button
                onClick={onStartPresentation}
                className="flex items-center gap-2 px-4 py-1.5 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition-colors"
            >
                <Play size={14} fill="currentColor" />
                Present
            </button>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="w-full max-w-5xl aspect-video shadow-2xl">
           <SlideRenderer slide={currentSlide} />
        </div>
      </div>

      {/* Edit Bar */}
      <div className="bg-white border-t border-gray-200 p-4 shrink-0">
        <div className="max-w-4xl mx-auto flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              placeholder="Ask AI to change this slide (e.g., 'Make the title blue', 'Add a chart')..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              disabled={isEditing}
              onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
            />
            <Wand2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button
            onClick={handleEdit}
            disabled={isEditing || !editPrompt.trim()}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[100px] justify-center"
          >
            {isEditing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SlideEditor;
