import React, { useState, useEffect, useMemo } from 'react';

interface TutorialStep {
  targetId?: string;
  title: string;
  content: string;
  position: 'center' | 'top' | 'bottom';
}

interface Props {
  onComplete: () => void;
}

const TutorialOverlay: React.FC<Props> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);

  const steps: TutorialStep[] = useMemo(() => [
    {
      title: "Welcome to ThenicsAI!",
      content: "Let's take a quick tour of your new AI-powered training partner. Ready to master your bodyweight?",
      position: 'center'
    },
    {
      targetId: "tutorial-hero",
      title: "Daily Progress",
      content: "Track your active minutes, calories burned, and total workouts here. Everything resets at midnight to keep you fresh!",
      position: 'bottom'
    },
    {
      targetId: "tutorial-water",
      title: "Stay Hydrated",
      content: "Hydration is key for recovery. Use these buttons to log your water intake throughout the day.",
      position: 'bottom'
    },
    {
      targetId: "tutorial-programs",
      title: "Choose Your Training",
      content: "Discover hand-picked programs tailored to your level. Tap any card to start a workout session.",
      position: 'top'
    },
    {
      targetId: "tutorial-nav",
      title: "Navigation",
      content: "Switch between Insights for deep data, the Workout library, and your Profile settings here.",
      position: 'top'
    },
    {
      title: "You're all set!",
      content: "Your journey starts now. Keep that streak alive and let's get stronger every day.",
      position: 'center'
    }
  ], []);

  useEffect(() => {
    const step = steps[currentStep];
    if (step.targetId) {
      const element = document.getElementById(step.targetId);
      if (element) {
        setSpotlightRect(element.getBoundingClientRect());
      }
    } else {
      setSpotlightRect(null);
    }
  }, [currentStep, steps]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const step = steps[currentStep];

  const padding = 8;
  const hole = spotlightRect ? {
    top: spotlightRect.top - padding,
    left: spotlightRect.left - padding,
    bottom: spotlightRect.bottom + padding,
    right: spotlightRect.right + padding,
    width: spotlightRect.width + padding * 2,
    height: spotlightRect.height + padding * 2
  } : null;

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">
      {/* 
        NEW APPROACH: 4-Panel Blur
        Instead of clip-path which can sometimes cause rendering artifacts with blur,
        we use 4 distinct blurred panels to box in the spotlight area.
        This guarantees the middle is crystal clear.
      */}
      {!hole ? (
        // Full screen blur for center steps
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[4px] transition-all duration-500 pointer-events-auto" />
      ) : (
        <>
          {/* Top Panel */}
          <div 
            className="absolute top-0 left-0 right-0 bg-black/60 backdrop-blur-[4px] transition-all duration-300 ease-in-out pointer-events-auto"
            style={{ height: hole.top }}
          />
          {/* Bottom Panel */}
          <div 
            className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-[4px] transition-all duration-300 ease-in-out pointer-events-auto"
            style={{ top: hole.bottom }}
          />
          {/* Left Panel */}
          <div 
            className="absolute bg-black/60 backdrop-blur-[4px] transition-all duration-300 ease-in-out pointer-events-auto"
            style={{ top: hole.top, height: hole.height, left: 0, width: hole.left }}
          />
          {/* Right Panel */}
          <div 
            className="absolute bg-black/60 backdrop-blur-[4px] transition-all duration-300 ease-in-out pointer-events-auto"
            style={{ top: hole.top, height: hole.height, right: 0, left: hole.right }}
          />
          
          {/* The visual border around the clear hole */}
          <div 
            className="absolute border-2 border-blue-500 rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all duration-500 ease-in-out"
            style={{
              top: hole.top,
              left: hole.left,
              width: hole.width,
              height: hole.height,
            }}
          />
        </>
      )}

      {/* Explanation Card */}
      <div 
        className={`absolute w-full px-6 transition-all duration-500 flex flex-col items-center pointer-events-auto ${
          step.position === 'center' ? 'top-1/2 -translate-y-1/2' : 
          step.position === 'top' ? 'bottom-[140px]' : 'top-[350px]'
        }`}
        style={hole && step.position === 'bottom' ? { top: hole.bottom + 32 } : {}}
      >
        <div className="bg-neutral-900/95 backdrop-blur-xl border border-neutral-800 p-6 rounded-3xl shadow-2xl max-w-sm w-full animate-in fade-in zoom-in duration-300">
          <div className="flex justify-between items-center mb-2">
            <span className="text-blue-500 text-[10px] font-bold uppercase tracking-widest">Step {currentStep + 1} of {steps.length}</span>
            <button onClick={onComplete} className="text-gray-500 hover:text-white text-xs">Skip</button>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">{step.content}</p>
          
          <button 
            onClick={handleNext}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-blue-600/20"
          >
            {currentStep === steps.length - 1 ? "Let's Go!" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TutorialOverlay;