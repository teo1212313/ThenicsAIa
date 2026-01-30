import React, { useState, useEffect } from 'react';
import { Screen, WorkoutProgram, MuscleGroup, Difficulty, User } from '../types';
import { WORKOUT_PROGRAMS } from '../services/data';
import { storageService } from '../services/storage';
import { generatePersonalizedWorkout, initGemini } from '../services/gemini';

interface Props {
  navigate: (screen: Screen) => void;
  onSelectWorkout: (program: WorkoutProgram) => void;
}

const Workout: React.FC<Props> = ({ navigate, onSelectWorkout }) => {
  const [filterLevel, setFilterLevel] = useState('All');
  const [filterMuscle, setFilterMuscle] = useState<MuscleGroup | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiFocus, setAiFocus] = useState('');
  const [aiDuration, setAiDuration] = useState(20);
  const [isGenerating, setIsGenerating] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
      initGemini();
      setUser(storageService.getCurrentUser());
  }, []);

  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const muscles = ['All', 'full_body', 'chest', 'back', 'legs', 'core', 'arms', 'shoulders'];

  const allPrograms = [...WORKOUT_PROGRAMS, ...(user?.savedWorkouts || [])];

  const filteredPrograms = allPrograms.filter(p => {
      const matchesLevel = filterLevel === 'All' || p.level === filterLevel;
      const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesMuscle = true;
      if (filterMuscle !== 'All') {
          // Check if any exercise in the program matches the muscle group
          matchesMuscle = p.exercises.some(e => e.muscleGroup === filterMuscle);
      }
      
      return matchesLevel && matchesSearch && matchesMuscle;
  });

  const handleSelectWorkout = (prog: WorkoutProgram) => {
      if (prog.isPremium && !user?.isPremium) {
          navigate(Screen.PREMIUM);
          return;
      }
      onSelectWorkout(prog);
  };

  const handleGenerateAI = async () => {
      if (!user) return;
      if (!user.isPremium) {
          setShowAIModal(false);
          navigate(Screen.PREMIUM);
          return;
      }
      setIsGenerating(true);
      const program = await generatePersonalizedWorkout(user, aiFocus || "General Fitness", aiDuration);
      
      if (program) {
          await storageService.saveWorkoutProgram(program);
          setUser(storageService.getCurrentUser()); // Refresh local user state
          setShowAIModal(false);
          onSelectWorkout(program); // Start it immediately
      } else {
          alert("Could not generate workout. Please try again.");
      }
      setIsGenerating(false);
  };

  return (
    <div className="p-4 space-y-4 pb-24 h-full flex flex-col">
      <div className="flex justify-between items-start">
        <div>
            <h1 className="text-2xl font-bold text-white">Workouts</h1>
            <p className="text-gray-400 text-sm">Choose your program</p>
        </div>
        <button 
            onClick={() => setShowAIModal(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1 shadow-lg shadow-blue-600/20"
        >
            ✨ AI Generator
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
          <input 
            type="text" 
            placeholder="Search workouts..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <svg className="absolute right-4 top-3.5 text-gray-500 w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {levels.map(f => (
            <button 
                key={f}
                onClick={() => setFilterLevel(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                    filterLevel === f ? 'bg-white text-black' : 'bg-transparent text-gray-500 border border-neutral-800'
                }`}
            >
                {f}
            </button>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {muscles.map(f => (
            <button 
                key={f}
                onClick={() => setFilterMuscle(f as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition capitalize ${
                    filterMuscle === f ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-500 border border-neutral-800'
                }`}
            >
                {f.replace('_', ' ')}
            </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredPrograms.length > 0 ? (
            filteredPrograms.map(prog => (
                <div 
                    key={prog.id}
                    onClick={() => handleSelectWorkout(prog)}
                    className="bg-card rounded-2xl overflow-hidden border border-neutral-800 cursor-pointer hover:border-neutral-600 transition group relative"
                >
                    {prog.isPremium && !user?.isPremium && (
                        <div className="absolute top-3 right-3 z-30 bg-yellow-500/20 backdrop-blur-md border border-yellow-500/50 text-yellow-500 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 shadow-lg">
                            <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            PRO
                        </div>
                    )}
                    <div className="h-32 w-full relative">
                         <img src={prog.image} className={`w-full h-full object-cover group-hover:scale-105 transition duration-500 ${prog.isPremium && !user?.isPremium ? 'grayscale-[0.5] opacity-60' : ''}`} alt={prog.title} />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                         <div className="absolute bottom-3 left-3 right-3">
                             <div className="flex justify-between items-end">
                                 <div>
                                     <h3 className="text-white font-bold text-lg leading-tight">{prog.title}</h3>
                                     <div className="flex gap-2 mt-1">
                                        <span className="text-[10px] text-gray-300 bg-white/10 px-1.5 py-0.5 rounded">{prog.exercises.length} Exercises</span>
                                        <span className="text-[10px] text-gray-300 bg-white/10 px-1.5 py-0.5 rounded">{prog.durationMin} Min</span>
                                        {prog.id.startsWith('generated') && <span className="text-[10px] text-indigo-300 bg-indigo-900/40 px-1.5 py-0.5 rounded border border-indigo-500/30">AI Generated</span>}
                                     </div>
                                 </div>
                                 <span className="text-xs text-orange-500 font-bold">{prog.estCalories} kcal</span>
                             </div>
                         </div>
                    </div>
                </div>
            ))
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 py-12">
                <p>No workouts found</p>
                <button onClick={() => {setFilterLevel('All'); setFilterMuscle('All'); setSearchTerm('');}} className="text-blue-500 text-sm mt-2">Clear Filters</button>
            </div>
        )}
      </div>

      {/* AI Modal */}
      {showAIModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6">
              <div className="bg-card w-full max-w-sm rounded-3xl p-6 border border-neutral-800">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold">AI Workout Builder</h3>
                      <button onClick={() => setShowAIModal(false)} className="text-gray-400 hover:text-white">✕</button>
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="text-gray-400 text-xs uppercase font-bold mb-2 block">Focus Area</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Upper Body, Abs, Handstand prep" 
                            value={aiFocus} 
                            onChange={e => setAiFocus(e.target.value)} 
                            className="w-full bg-neutral-800 p-3 rounded-xl text-white text-sm" 
                          />
                      </div>
                      
                      <div>
                          <label className="text-gray-400 text-xs uppercase font-bold mb-2 block">Duration ({aiDuration} min)</label>
                          <input 
                            type="range" 
                            min="10" 
                            max="60" 
                            step="5"
                            value={aiDuration} 
                            onChange={e => setAiDuration(Number(e.target.value))} 
                            className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                          />
                      </div>

                      <button 
                        onClick={handleGenerateAI}
                        disabled={isGenerating}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 mt-2"
                      >
                          {isGenerating ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Generating...
                              </>
                          ) : 'Create Plan'}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Workout;