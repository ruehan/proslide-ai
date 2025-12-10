import React, { useState } from 'react';
import { usePresentationStore } from '../store/usePresentationStore';
import { Trash2, Plus, Download, Upload, GripVertical, FileDown } from 'lucide-react';
import { generateSingleSlide } from '../services/geminiService';
import SlideRenderer from './SlideRenderer';
import { exportToPdf } from '../utils/pdfExport';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Item Component
const SortableSlideItem = ({ slide, index, isActive, onClick, onRemove }: any) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slide.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group relative p-2 rounded-lg cursor-pointer border-2 transition-all mb-2
        ${isActive 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-transparent hover:bg-gray-200'}
      `}
      onClick={onClick}
    >
      <div className="flex items-center gap-2 mb-1">
        {/* Drag Handle */}
        <div 
            {...attributes} 
            {...listeners} 
            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
        >
            <GripVertical size={14} />
        </div>
        
        <span className="text-xs font-bold text-gray-400 w-4">{index + 1}</span>
        <span className="text-xs font-medium text-gray-700 truncate flex-1">
          Slide {index + 1}
        </span>
      </div>
      
      {/* Realistic Thumbnail */}
      <div className="w-full aspect-video bg-white rounded border border-gray-200 overflow-hidden pointer-events-none shadow-sm">
         <SlideRenderer slide={slide} />
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 rounded"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
};

const SlideManager: React.FC = () => {
  const { 
    currentPresentation, 
    currentSlideIndex, 
    setCurrentSlideIndex, 
    removeSlide, 
    addSlide,
    setPresentation,
    reorderSlides,
    theme
  } = usePresentationStore();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [newSlidePrompt, setNewSlidePrompt] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = currentPresentation.slides.findIndex((s) => s.id === active.id);
      const newIndex = currentPresentation.slides.findIndex((s) => s.id === over?.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
          reorderSlides(oldIndex, newIndex);
      }
    }
  };

  const handleAddSlide = async () => {
    if (!newSlidePrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const newSlide = await generateSingleSlide(newSlidePrompt);
      addSlide(newSlide, currentSlideIndex + 1);
      setNewSlidePrompt('');
      setShowAddInput(false);
    } catch (error) {
      console.error("Failed to generate slide", error);
      alert("Failed to generate slide. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentPresentation));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${currentPresentation.title.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
        await exportToPdf(currentPresentation.slides, theme, currentPresentation.title);
    } catch (error) {
        console.error("PDF Export failed", error);
    } finally {
        setIsExportingPdf(false);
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
    <div className="w-64 bg-gray-50 border-r border-gray-200 h-full flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-gray-700">Slides</h2>
        <p className="text-xs text-gray-500">{currentPresentation.slides.length} slides</p>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragEnd={handleDragEnd}
        >
            <SortableContext 
                items={currentPresentation.slides.map(s => s.id)}
                strategy={verticalListSortingStrategy}
            >
                {currentPresentation.slides.map((slide, index) => (
                    <SortableSlideItem 
                        key={slide.id}
                        slide={slide}
                        index={index}
                        isActive={index === currentSlideIndex}
                        onClick={() => setCurrentSlideIndex(index)}
                        onRemove={() => {
                            if (confirm('Delete this slide?')) removeSlide(slide.id);
                        }}
                    />
                ))}
            </SortableContext>
        </DndContext>
      </div>

      <div className="p-4 border-t border-gray-200 bg-white space-y-3">
        {showAddInput ? (
          <div className="space-y-2">
            <textarea
              value={newSlidePrompt}
              onChange={(e) => setNewSlidePrompt(e.target.value)}
              placeholder="Describe the new slide..."
              className="w-full text-sm p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              rows={3}
              disabled={isGenerating}
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddSlide}
                disabled={isGenerating || !newSlidePrompt.trim()}
                className="flex-1 bg-blue-600 text-white text-xs py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </button>
              <button
                onClick={() => setShowAddInput(false)}
                className="px-3 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddInput(true)}
            className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors"
          >
            <Plus size={16} />
            <span className="text-sm font-medium">Add Slide</span>
          </button>
        )}

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
            <button 
                onClick={handleExportJson}
                className="flex items-center justify-center gap-1 px-2 py-1.5 bg-gray-50 border border-gray-200 rounded text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-colors"
                title="Save Project (JSON)"
            >
                <Download size={14} /> Save
            </button>
            <label className="flex items-center justify-center gap-1 px-2 py-1.5 bg-gray-50 border border-gray-200 rounded text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-800 cursor-pointer transition-colors" title="Load Project (JSON)">
                <Upload size={14} /> Load
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button 
                onClick={handleExportPdf}
                disabled={isExportingPdf}
                className="col-span-2 flex items-center justify-center gap-1 px-2 py-1.5 bg-slate-800 border border-transparent rounded text-xs font-medium text-white hover:bg-slate-700 transition-colors disabled:opacity-50"
                title="Export as PDF"
            >
                {isExportingPdf ? 'Exporting...' : <><FileDown size={14} /> Export PDF</>}
            </button>
        </div>
      </div>
    </div>
  );
};

export default SlideManager;
