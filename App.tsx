import React, { useState, useEffect } from 'react';
import { User, Screen, WorkoutProgram } from './types';
import { storageService } from './services/storage';
import { apiService } from './services/api';
import Auth from './screens/Auth';
import Home from './screens/Home';
import Insights from './screens/Insights';
import Workout from './screens/Workout';
import Active from './screens/Active';
import Settings from './screens/Settings';
import Premium from './screens/Premium';
import BottomNav from './components/BottomNav';
import TutorialOverlay from './components/TutorialOverlay';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.HOME);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutProgram | undefined>(undefined);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        // 1. Instant Load from Local Cache (Crucial for avoiding "Processing" hang)
        const cachedUser = storageService.getCurrentUser();
        if (cachedUser && mounted) {
          setUser(cachedUser);
          // If we have a cached user, we can clear the initial loading screen immediately
          setInitializing(false);
        }

        // 2. Background Sync
        const token = localStorage.getItem('auth_token');
        if (token) {
          try {
            const { user: freshUser, status } = await apiService.syncUser();
            if (!mounted) return;

            if (status === 200 && freshUser) {
              setUser(freshUser);
              storageService.updateLocalCache(freshUser);
            } else if (status === 401) {
              if (!token.startsWith('local_token_')) {
                  storageService.logout();
                  setUser(null);
              }
            }
          } catch (e) {
            console.warn("Background sync failed. App remains in offline mode.");
          }
        }
      } catch (err) {
        console.error("Initialization error:", err);
      } finally {
        if (mounted) {
          setInitializing(false);
        }
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, []);

  const refreshUser = () => {
    const u = storageService.getCurrentUser();
    if (u) setUser(u);
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setCurrentScreen(Screen.HOME);
  };

  const startWorkout = (program: WorkoutProgram) => {
    setActiveWorkout(program);
    setCurrentScreen(Screen.ACTIVE);
  };

  const finishWorkout = () => {
    refreshUser();
    setActiveWorkout(undefined);
    setCurrentScreen(Screen.HOME);
  };

  const handleFinishTutorial = async () => {
    const updated = await storageService.finishTutorial();
    setUser(updated);
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center flex-col">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 text-sm">Loading account...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-neutral-900 flex justify-center">
      <div className="w-full max-w-md bg-black min-h-screen relative shadow-2xl overflow-hidden flex flex-col">
        
        {/* Tutorial Overlay */}
        {!user.hasSeenTutorial && currentScreen === Screen.HOME && (
          <TutorialOverlay onComplete={handleFinishTutorial} />
        )}

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {currentScreen === Screen.HOME && <Home user={user} refreshUser={refreshUser} navigate={setCurrentScreen} onSelectWorkout={startWorkout} />}
          {currentScreen === Screen.INSIGHTS && <Insights user={user} refreshUser={refreshUser} navigate={setCurrentScreen} />}
          {currentScreen === Screen.ACTIVE && <Active program={activeWorkout} onComplete={finishWorkout} navigate={setCurrentScreen} />}
          {currentScreen === Screen.WORKOUT && <Workout navigate={setCurrentScreen} onSelectWorkout={startWorkout} />}
          {currentScreen === Screen.SETTINGS && <Settings user={user} logout={handleLogout} navigate={setCurrentScreen} refreshUser={refreshUser} />}
          {currentScreen === Screen.PREMIUM && <Premium navigate={setCurrentScreen} onSuccess={refreshUser} />}
        </div>
        
        {currentScreen !== Screen.ACTIVE && currentScreen !== Screen.PREMIUM && (
          <BottomNav currentScreen={currentScreen} navigate={setCurrentScreen} />
        )}
      </div>
    </div>
  );
};

export default App;