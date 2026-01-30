import React from 'react';
import { User, Screen, WorkoutProgram } from '../types';
import { Bell, Droplet } from '../components/Icons';
import { storageService } from '../services/storage';
import { WORKOUT_PROGRAMS } from '../services/data';

// Defined at top to avoid TDZ (Temporal Dead Zone) errors
const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);

const MinusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>
);

interface Props {
  user: User;
  refreshUser: () => void;
  navigate: (screen: Screen) => void;
  onSelectWorkout: (program: WorkoutProgram) => void;
}

const Home: React.FC<Props> = ({ user, refreshUser, navigate, onSelectWorkout }) => {
  // Assuming 3 workouts per week goal for percentage
  const percentage = Math.min(100, Math.round((user.workoutsCompleted / 3) * 100)); 

  const updateWater = async (delta: number) => {
    const change = delta * 0.25;
    await storageService.updateWater(user.waterIntake + change);
    refreshUser();
  };

  const waterDroplets = Array.from({ length: 10 }).map((_, i) => {
    const filled = (user.waterIntake / user.waterGoal) * 10 > i;
    return <Droplet key={i} filled={filled} />;
  });

  const handleWorkoutClick = (prog: WorkoutProgram) => {
      if (prog.isPremium && !user.isPremium) {
          navigate(Screen.PREMIUM);
          return;
      }
      onSelectWorkout(prog);
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-gray-400 text-sm">Welcome back,</p>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Streak Counter */}
          <div className="flex items-center gap-1 bg-neutral-800 px-3 py-1.5 rounded-full border border-neutral-700">
             <span className="text-orange-500 text-sm">🔥</span>
             <span className="text-white font-bold text-sm">{user.streak}</span>
          </div>

          <button className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center">
            <Bell />
          </button>
          <div className="w-10 h-10 rounded-full bg-neutral-600 flex items-center justify-center text-white font-bold">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>

      {/* Hero Card */}
      <div id="tutorial-hero" className="bg-gradient-to-br from-neutral-700 to-neutral-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg transition-transform duration-300">
        <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center animate-pulse">
          🔥
        </div>
        <p className="text-sm text-gray-300">Today's Progress</p>
        <h2 className="text-4xl font-bold mt-1 mb-6">{percentage}%</h2>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs text-gray-300">Workouts</p>
            <p className="text-lg font-bold">{user.workoutsCompleted}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs text-gray-300">Calories</p>
            <p className="text-lg font-bold">{user.caloriesBurned}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs text-gray-300">Minutes</p>
            <p className="text-lg font-bold">{user.minutesTrained}</p>
          </div>
        </div>
      </div>

      {/* Water Tracker */}
      <div id="tutorial-water" className="bg-card rounded-3xl p-5 border border-neutral-800 transition-transform duration-300">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-blue-900/30 flex items-center justify-center text-blue-500">
                <Droplet filled={true} />
             </div>
             <div>
                <p className="text-gray-400 text-xs">Water Intake</p>
                <p className="text-white font-bold">{user.waterIntake.toFixed(1)}L / {user.waterGoal.toFixed(1)}L</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
                onClick={() => updateWater(-1)}
                className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition">
                <MinusIcon />
            </button>
            <button 
                onClick={() => updateWater(1)}
                className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center hover:bg-blue-600 transition">
                <PlusIcon />
            </button>
          </div>
        </div>
        
        <div className="w-full bg-neutral-800 h-2 rounded-full mb-4 overflow-hidden">
            <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-300" 
                style={{ width: `${Math.min(100, (user.waterIntake / user.waterGoal) * 100)}%` }}
            ></div>
        </div>

        <div className="flex justify-between px-1">
            {waterDroplets}
        </div>
      </div>

      {/* Programs Heading */}
      <div className="flex justify-between items-end">
          <h3 className="text-lg font-bold text-white">Suggested Programs</h3>
          <button onClick={() => navigate(Screen.WORKOUT)} className="text-xs text-blue-500">View All</button>
      </div>

      {/* Quick Select Programs (Limited to 3) */}
      <div id="tutorial-programs" className="space-y-4">
        {WORKOUT_PROGRAMS.slice(0, 3).map(prog => (
            <div 
                key={prog.id}
                onClick={() => handleWorkoutClick(prog)}
                className="bg-card rounded-2xl overflow-hidden border border-neutral-800 flex cursor-pointer hover:border-neutral-600 transition h-24 relative"
            >
                {prog.isPremium && !user.isPremium && (
                    <div className="absolute top-2 right-2 bg-yellow-500/20 backdrop-blur-md border border-yellow-500/50 text-yellow-500 px-1.5 py-0.5 rounded text-[8px] font-bold flex items-center gap-1">
                        <svg className="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        PRO
                    </div>
                )}
                <img src={prog.image} className={`w-24 h-full object-cover ${prog.isPremium && !user.isPremium ? 'grayscale-[0.5] opacity-60' : ''}`} alt={prog.title} />
                <div className="p-3 flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start">
                        <h4 className="font-bold text-white text-sm">{prog.title}</h4>
                        <span className="text-[10px] bg-neutral-800 px-2 py-0.5 rounded text-gray-400">{prog.level}</span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-1">{prog.description}</p>
                    <div className="flex gap-3 mt-2">
                        <span className="text-xs text-orange-500 flex items-center gap-1">🔥 {prog.estCalories} kcal</span>
                        <span className="text-xs text-blue-500 flex items-center gap-1">⏱️ {prog.durationMin} min</span>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default Home;