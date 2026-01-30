import React, { useState, useEffect, useCallback } from 'react';
import { Screen, WorkoutProgram, Exercise, User } from '../types';
import { LightningIcon, CheckCircle, ChevronRight, Plus, Play, XIcon } from '../components/Icons';
import { storageService } from '../services/storage';

interface Props {
  program?: WorkoutProgram;
  onComplete: () => void;
  navigate: (screen: Screen) => void;
}

const Active: React.FC<Props> = ({ program, onComplete, navigate }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [showPremiumUpsell, setShowPremiumUpsell] = useState(false);
  
  // Rest State
  const [isResting, setIsResting] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [userRestSetting, setUserRestSetting] = useState(60);

  useEffect(() => {
      const u = storageService.getCurrentUser();
      if (u) {
        setUser(u);
        setUserRestSetting(u.defaultRestTime || 60);
      }
  }, []);

  const currentExercise = program?.exercises[currentExerciseIndex];

  const handleWatchDemo = () => {
    if (!user?.isPremium) {
      setShowPremiumUpsell(true);
      return;
    }
    setShowVideo(true);
  };

  const startRest = useCallback(() => {
     setIsResting(true);
     setRestTimeLeft(userRestSetting);
     setIsActive(true); 
  }, [userRestSetting]);

  const handleNext = useCallback(async () => {
    if (!program) return;

    if (isResting) {
        setIsResting(false);
        setIsActive(false);
        if (currentExerciseIndex < program.exercises.length - 1) {
            setCurrentExerciseIndex(prev => prev + 1);
        } else {
            await storageService.completeWorkout(program.estCalories, program.durationMin);
            setIsCompleted(true);
        }
    } else {
        if (currentExerciseIndex < program.exercises.length - 1) {
            startRest();
        } else {
            await storageService.completeWorkout(program.estCalories, program.durationMin);
            setIsCompleted(true);
        }
    }
  }, [currentExerciseIndex, program, isResting, startRest]);

  useEffect(() => {
    if (!isResting && currentExercise) {
        if (currentExercise.durationSec) {
            setTimeLeft(currentExercise.durationSec);
        } else {
            setTimeLeft(null);
        }
        setIsActive(false);
    }
  }, [currentExercise, isResting]);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        if (isResting) {
            setRestTimeLeft(prev => Math.max(0, prev - 1));
        } else {
            setTimeLeft(prev => prev === null ? null : Math.max(0, prev - 1));
        }
      }, 1000);
    } 
    return () => clearInterval(interval);
  }, [isActive, isResting]);

  useEffect(() => {
      if (!isResting && timeLeft === 0 && isActive) {
          setIsActive(false);
          handleNext(); 
      }
  }, [timeLeft, isActive, isResting, handleNext]);

  useEffect(() => {
      if (isResting && restTimeLeft === 0 && isActive) {
          handleNext();
      }
  }, [restTimeLeft, isResting, isActive, handleNext]);

  if (!program || !currentExercise) {
      return (
        <div className="flex flex-col items-center justify-center h-full pb-24 bg-black p-6">
          <div className="animate-pulse mb-6">
            <LightningIcon />
          </div>
          <h1 className="text-2xl font-bold text-white text-center">No Active Workout</h1>
          <p className="text-gray-400 text-sm text-center mt-2">Select a workout from the Home or Workout tab to start training.</p>
          <button 
            onClick={() => navigate(Screen.WORKOUT)}
            className="mt-8 bg-white text-black font-bold py-3 px-8 rounded-full"
          >
            Find a Workout
          </button>
        </div>
      );
  }

  if (isCompleted) {
      const baseHr = program.level === 'Beginner' ? 115 : program.level === 'Intermediate' ? 135 : 155;
      const estHr = Math.round(baseHr + (Math.random() * 10 - 5));

      const motivationQuotes = [
          "Great job keeping the streak alive! 🔥",
          "Sweat is just fat crying. Well done!",
          "Consistency is key. You nailed it today!",
          "Another day, another victory.",
          "Stronger than yesterday!"
      ];
      const quote = motivationQuotes[Math.floor(Math.random() * motivationQuotes.length)];

      return (
        <div className="flex flex-col h-full bg-black pb-24 overflow-y-auto no-scrollbar">
            <div className="p-6 flex flex-col items-center pt-12">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-black mb-6 animate-bounce shadow-lg shadow-green-500/30">
                    <CheckCircle />
                </div>
                <h1 className="text-3xl font-bold text-white mb-1">Workout Crushed!</h1>
                <p className="text-gray-400 text-center text-sm mb-8">{quote}</p>
                
                <div className="grid grid-cols-3 gap-4 w-full mb-8">
                    <div className="bg-neutral-900 p-4 rounded-2xl flex flex-col items-center">
                        <span className="text-2xl mb-1">🔥</span>
                        <span className="font-bold text-white text-lg">{program.estCalories}</span>
                        <span className="text-[10px] text-gray-500 uppercase">Kcal</span>
                    </div>
                    <div className="bg-neutral-900 p-4 rounded-2xl flex flex-col items-center">
                        <span className="text-2xl mb-1">⏱️</span>
                        <span className="font-bold text-white text-lg">{program.durationMin}</span>
                        <span className="text-[10px] text-gray-500 uppercase">Min</span>
                    </div>
                    <div className="bg-neutral-900 p-4 rounded-2xl flex flex-col items-center">
                        <span className="text-2xl mb-1">❤️</span>
                        <span className="font-bold text-white text-lg">{estHr}</span>
                        <span className="text-[10px] text-gray-500 uppercase">Est. Avg HR</span>
                    </div>
                </div>

                <div className="w-full bg-card rounded-3xl p-5 border border-neutral-800 mb-6">
                    <h3 className="font-bold text-white mb-4">Summary Breakdown</h3>
                    <div className="space-y-3">
                        {program.exercises.map((ex, i) => (
                            <div key={i} className="flex justify-between items-center text-sm border-b border-neutral-800 pb-2 last:border-0">
                                <span className="text-gray-300">{ex.name}</span>
                                <span className="text-gray-500 font-mono">
                                    {ex.sets} x {ex.reps > 0 ? ex.reps : `${ex.durationSec}s`}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <button 
                    onClick={onComplete}
                    className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-gray-200 transition"
                >
                    Back to Home
                </button>
            </div>
        </div>
      );
  }

  if (isResting) {
      const nextExercise = program.exercises[currentExerciseIndex + 1];
      return (
          <div className="h-full flex flex-col bg-black pb-24 relative items-center justify-center p-6">
              <p className="text-gray-400 uppercase tracking-widest text-sm mb-4">Recovery Time</p>
              <div className="text-8xl font-bold text-blue-500 font-mono mb-8">
                  {Math.floor(restTimeLeft / 60)}:{String(restTimeLeft % 60).padStart(2, '0')}
              </div>
              
              <div className="flex gap-4 mb-8">
                  <button 
                    onClick={() => setRestTimeLeft(prev => prev + 10)}
                    className="bg-neutral-800 p-4 rounded-full text-white hover:bg-neutral-700 transition flex items-center justify-center"
                  >
                      <Plus /> <span className="ml-1 text-xs font-bold">+10s</span>
                  </button>
                  <button 
                    onClick={() => setIsActive(!isActive)}
                    className="bg-neutral-800 px-6 py-4 rounded-full text-white hover:bg-neutral-700 transition font-bold"
                  >
                      {isActive ? 'Pause' : 'Resume'}
                  </button>
              </div>
              
              <div className="bg-card w-full max-w-sm p-6 rounded-2xl border border-neutral-800 mb-8">
                  <p className="text-gray-500 text-xs uppercase mb-1">Up Next</p>
                  <h3 className="text-xl font-bold text-white">{nextExercise?.name}</h3>
                  <div className="flex gap-4 mt-2 text-sm text-gray-400">
                      <span>{nextExercise?.sets} Sets</span>
                      <span>{nextExercise?.reps > 0 ? `${nextExercise.reps} Reps` : `${nextExercise?.durationSec}s`}</span>
                  </div>
              </div>

              <button 
                onClick={handleNext}
                className="bg-white text-black font-bold py-3 px-12 rounded-full"
              >
                Skip Rest
              </button>
          </div>
      )
  }

  return (
    <div className="h-full flex flex-col bg-black pb-24 relative">
      <div className="h-64 w-full relative group">
        <img src={currentExercise.image} alt={currentExercise.name} className="w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
        
        {currentExercise.videoUrl && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
                 <button 
                    onClick={handleWatchDemo}
                    className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:scale-110 transition shadow-lg border border-white/30"
                 >
                     <Play />
                 </button>
            </div>
        )}

        <div className="absolute bottom-4 left-4 z-20">
            <p className="text-blue-500 font-bold text-sm uppercase tracking-wider">Step {currentExerciseIndex + 1} of {program.exercises.length}</p>
            <h2 className="text-3xl font-bold text-white">{currentExercise.name}</h2>
            <div className="flex gap-2 mt-1">
                 <span className={`px-2 py-0.5 text-[10px] rounded uppercase font-bold border ${currentExercise.difficulty === 'hard' ? 'border-red-500 text-red-500' : currentExercise.difficulty === 'medium' ? 'border-yellow-500 text-yellow-500' : 'border-green-500 text-green-500'}`}>
                    {currentExercise.difficulty}
                 </span>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* REORDERED CONTENT: Stats first, then Demo, then Instructions */}
        <div className="flex items-center justify-between mb-8 bg-neutral-900/40 p-4 rounded-2xl border border-neutral-800/50">
            <div className="text-center">
                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Sets</p>
                <p className="text-2xl font-bold text-white">{currentExercise.sets}</p>
            </div>
            
            {timeLeft !== null ? (
                <div className="flex flex-col items-center">
                    <div className="text-5xl font-mono font-bold text-white mb-2">
                        {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                    </div>
                    <button 
                        onClick={() => setIsActive(!isActive)}
                        className={`px-6 py-2 rounded-full font-bold text-xs tracking-widest ${isActive ? 'bg-red-500 text-white' : 'bg-green-500 text-black'}`}
                    >
                        {isActive ? 'PAUSE' : 'START TIMER'}
                    </button>
                </div>
            ) : (
                <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Reps</p>
                    <p className="text-5xl font-bold text-white">{currentExercise.reps}</p>
                </div>
            )}

            <div className="text-center">
                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Rest</p>
                <p className="text-2xl font-bold text-white">{userRestSetting}s</p>
            </div>
        </div>

        {currentExercise.videoUrl && (
            <div className="flex justify-end mb-4">
                <button onClick={handleWatchDemo} className="flex items-center gap-2 text-blue-500 text-xs font-bold group">
                    <div className="w-5 h-5 rounded-full border border-blue-500 flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                      <div className="w-0 h-0 border-t-[3px] border-t-transparent border-l-[6px] border-l-blue-500 group-hover:border-l-white border-b-[3px] border-b-transparent ml-0.5"></div>
                    </div>
                    {user?.isPremium ? 'Watch Demo' : 'Watch Demo (Pro)'}
                </button>
            </div>
        )}

        <div className="bg-card rounded-2xl p-5 border border-neutral-800 mb-6">
            <h3 className="font-bold text-white mb-2 text-sm uppercase tracking-wide">Instructions</h3>
            <p className="text-gray-400 text-sm whitespace-pre-line leading-relaxed">
                {currentExercise.description}
            </p>
        </div>
      </div>

      <div className="p-4 border-t border-neutral-800 bg-black/90 backdrop-blur absolute bottom-20 left-0 right-0">
         <button 
            onClick={handleNext}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition"
         >
            {currentExerciseIndex === program.exercises.length - 1 ? 'Complete Workout' : 'Next Exercise'}
            <ChevronRight />
         </button>
      </div>

      {/* PREMIUM COMING SOON MODAL (For Pro Users) */}
      {showVideo && (
          <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-neutral-900 w-full max-w-lg rounded-3xl overflow-hidden relative border border-neutral-800 shadow-2xl flex flex-col">
                  <div className="p-6 flex justify-between items-center border-b border-neutral-800 bg-neutral-900">
                      <h3 className="font-bold text-white">Pro Demonstration</h3>
                      <button 
                        onClick={() => setShowVideo(false)} 
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-neutral-800 text-gray-400 hover:text-white"
                      >
                          <XIcon />
                      </button>
                  </div>
                  
                  <div className="aspect-video w-full bg-black relative flex flex-col items-center justify-center p-12 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-indigo-900/40 opacity-50" />
                      <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl" />
                      
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-4 border border-white/20">
                            <svg className="w-8 h-8 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
                        </div>
                        <h4 className="text-2xl font-bold text-white mb-2">Coming Soon</h4>
                        <p className="text-gray-400 text-sm max-w-[250px]">
                            High-quality 4K AI-assisted technique demonstrations for <span className="text-blue-500 font-bold">{currentExercise.name}</span> are currently in production.
                        </p>
                        
                        <div className="mt-8 flex gap-2">
                           <span className="bg-white/5 border border-white/10 text-gray-300 text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-bold">Ultra HD</span>
                           <span className="bg-white/5 border border-white/10 text-gray-300 text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-bold">Multi-Angle</span>
                        </div>
                      </div>
                  </div>

                  <div className="p-6 bg-neutral-900 border-t border-neutral-800 flex flex-col items-center">
                      <p className="text-xs text-gray-500 text-center mb-4">
                          Mastering form is essential for progress. Look out for the next update!
                      </p>
                      <button 
                        onClick={() => setShowVideo(false)}
                        className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-gray-200 transition"
                      >
                        Got it
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* PREMIUM UPSELL MODAL (For Free Users) */}
      {showPremiumUpsell && (
          <div className="fixed inset-0 z-[65] bg-black/90 flex items-center justify-center p-6 backdrop-blur-md">
              <div className="bg-card w-full max-sm rounded-3xl p-8 border border-neutral-800 shadow-2xl animate-in zoom-in fade-in duration-300">
                  <div className="flex justify-center mb-6">
                      <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/40">
                          <LightningIcon />
                      </div>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-white text-center mb-2">Unlock Pro Demos</h2>
                  <p className="text-gray-400 text-center text-sm mb-8">
                      Master your form with professional 4K demonstrations, personalized AI insights, and ad-free training.
                  </p>

                  <div className="space-y-4">
                      <button 
                        onClick={() => navigate(Screen.PREMIUM)}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition active:scale-95"
                      >
                        Upgrade to Pro
                      </button>
                      <button 
                        onClick={() => setShowPremiumUpsell(false)}
                        className="w-full bg-neutral-800 text-gray-400 font-bold py-4 rounded-xl hover:bg-neutral-700 transition"
                      >
                        Maybe Later
                      </button>
                  </div>
                  
                  <p className="text-[10px] text-gray-600 text-center mt-6">
                      Continue training without demonstrations. Your progress is still being tracked!
                  </p>
              </div>
          </div>
      )}
    </div>
  );
};

export default Active;