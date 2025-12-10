import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Slide } from '../types';
import { applyTheme } from './themes';

export const exportToPdf = async (slides: Slide[], theme: string, title: string) => {
  // Create a hidden container to render slides
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.top = '-9999px';
  container.style.left = '-9999px';
  container.style.width = '1280px'; // Fixed resolution
  container.style.height = '720px';
  document.body.appendChild(container);

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [1280, 720]
  });

  try {
    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      
      // Render slide HTML
      // We need to wrap it in a div that applies the theme and base styles
      const themedContent = applyTheme(slide.content, theme);
      container.innerHTML = `
        <div class="w-full h-full bg-white text-slate-900 overflow-hidden relative">
            ${themedContent}
        </div>
      `;

      // Wait for images to load if any (though we mostly use CSS)
      // A small delay helps ensure styles are applied
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(container, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);

      if (i > 0) {
        pdf.addPage([1280, 720], 'landscape');
      }

      pdf.addImage(imgData, 'JPEG', 0, 0, 1280, 720);
    }

    pdf.save(`${title.replace(/\s+/g, '_')}.pdf`);

  } catch (error) {
    console.error("PDF Export failed", error);
    alert("Failed to export PDF.");
  } finally {
    document.body.removeChild(container);
  }
};
