import React, { useEffect, useState } from 'react';
import { usePresentationStore } from './store/usePresentationStore';
import WelcomeScreen from './components/WelcomeScreen';
import SlideManager from './components/SlideManager';
import SlideEditor from './components/SlideEditor';
import PresentationMode from './components/PresentationMode';

function App() {
  const { currentPresentation } = usePresentationStore();
  const [isClient, setIsClient] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);

  // Hydration fix for persist middleware
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  if (currentPresentation.slides.length === 0) {
    return <WelcomeScreen />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100 font-sans text-slate-900">
      {isPresenting ? (
        <PresentationMode onExit={() => setIsPresenting(false)} />
      ) : (
        <>
          {/* Sidebar */}
          <SlideManager />

          {/* Main Editor */}
          <SlideEditor onStartPresentation={() => setIsPresenting(true)} />
        </>
      )}
    </div>
  );
}

export default App;