
import { User, WorkoutProgram } from '../types';
import { apiService } from './api';

// --- CONFIGURATION ---
const USE_BACKEND = true; 

// Keys for local caching (fallback)
const CURRENT_USER_KEY = 'calisthenics_current_user_id';

const getTodayDate = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Internal function to update local cache
const saveLocalUserToCache = (user: User) => {
    localStorage.setItem(`user_cache_${user.id}`, JSON.stringify(user));
    localStorage.setItem(CURRENT_USER_KEY, user.id);
};

export const storageService = {
  // Export/Import functionality (Client Side Only)
  exportData: (): string => {
      const id = localStorage.getItem(CURRENT_USER_KEY);
      if(id) {
          const data = localStorage.getItem(`user_cache_${id}`);
          if(data) return btoa(data);
      }
      return "";
  },

  importData: async (dataStr: string): Promise<boolean> => {
      try {
          const decoded = atob(dataStr);
          const user = JSON.parse(decoded);
          if (user && user.id) {
              await apiService.updateUser(user);
              saveLocalUserToCache(user);
              return true;
          }
          return false;
      } catch (e) {
          console.error("Import failed", e);
          return false;
      }
  },

  getCurrentUser: (): User | null => {
    const id = localStorage.getItem(CURRENT_USER_KEY);
    if (!id) return null;
    
    // Try to get cached version first for instant UI
    const cached = localStorage.getItem(`user_cache_${id}`);
    if (cached) {
        try {
            let user = JSON.parse(cached);
            // Ensure fields exist (Fix for corruption)
            if (user.workoutsCompleted === undefined) user.workoutsCompleted = 0;
            if (user.caloriesBurned === undefined) user.caloriesBurned = 0;
            if (user.minutesTrained === undefined) user.minutesTrained = 0;
            if (user.waterIntake === undefined) user.waterIntake = 0;
            if (user.hasSeenTutorial === undefined) user.hasSeenTutorial = false;
            if (!user.history) user.history = {};

            user = storageService.checkDailyReset(user);
            return user;
        } catch (e) {
            // Cache corrupted
            localStorage.removeItem(`user_cache_${id}`);
            return null;
        }
    }
    return null;
  },

  updateLocalCache: (user: User) => {
      saveLocalUserToCache(user);
  },

  checkDailyReset: (user: User): User => {
    const today = getTodayDate();
    // Default lastActiveDate if missing
    if (!user.lastActiveDate) user.lastActiveDate = today;

    if (user.lastActiveDate !== today) {
        if (!user.history) user.history = {};
        
        // Save yesterday's stats
        if ((user.caloriesBurned || 0) > 0 || (user.workoutsCompleted || 0) > 0 || (user.waterIntake || 0) > 0 || (user.minutesTrained || 0) > 0) {
             user.history[user.lastActiveDate] = {
                date: user.lastActiveDate,
                caloriesBurned: user.caloriesBurned || 0,
                workoutsCompleted: user.workoutsCompleted || 0,
                minutesTrained: user.minutesTrained || 0,
                waterIntake: user.waterIntake || 0,
                weight: user.weight
            };
        }

        // Reset Daily Stats
        user.waterIntake = 0;
        user.caloriesBurned = 0;
        user.workoutsCompleted = 0;
        user.minutesTrained = 0;
        
        // Streak Logic
        const lastDate = new Date(user.lastActiveDate);
        const currentDate = new Date(today);
        const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays > 1) {
            user.streak = 0; 
        }

        user.lastActiveDate = today;
        saveLocalUserToCache(user);
        
        // Async update to backend
        apiService.updateUser(user).catch(err => console.error("Daily reset sync failed", err));
    }
    return user;
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('auth_token');
  },

  login: async (email: string, password: string): Promise<User> => {
    try {
        const user = await apiService.login(email, password);
        saveLocalUserToCache(user); 
        return storageService.checkDailyReset(user);
    } catch (e) {
        console.error("Login Error:", e);
        throw e;
    }
  },

  signup: async (data: any): Promise<User> => {
    const user = await apiService.signup({ ...data, hasSeenTutorial: false });
    saveLocalUserToCache(user);
    return user;
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
      return await apiService.changePassword(currentPassword, newPassword);
  },

  // GENERIC UPDATE HELPER
  _updateUser: async (updates: Partial<User>): Promise<User> => {
      const user = storageService.getCurrentUser();
      if (!user) throw new Error("No user found");
      
      const updated = { ...user, ...updates };
      
      // Optimistic Update
      saveLocalUserToCache(updated);

      // Persist to Backend
      try {
          await apiService.updateUser(updates);
      } catch (e) {
          console.error("Backend sync failed. Data saved locally.", e);
      }
      return updated;
  },

  updateWater: async (amount: number): Promise<User> => {
    const user = storageService.getCurrentUser();
    if (!user) throw new Error("No user");
    const newAmount = Math.max(0, Math.min(user.waterGoal + 1, amount));
    return storageService._updateUser({ waterIntake: newAmount });
  },

  completeWorkout: async (calories: number, minutes: number): Promise<User> => {
    const user = storageService.getCurrentUser();
    if (!user) throw new Error("No user");

    const isFirstWorkoutToday = user.workoutsCompleted === 0;
    const newStreak = isFirstWorkoutToday ? user.streak + 1 : user.streak;

    return storageService._updateUser({
        workoutsCompleted: (user.workoutsCompleted || 0) + 1,
        caloriesBurned: (user.caloriesBurned || 0) + calories,
        minutesTrained: (user.minutesTrained || 0) + minutes,
        streak: newStreak
    });
  },

  updateProfile: async (updates: Partial<User>): Promise<User> => {
      return storageService._updateUser(updates);
  },

  setPremium: async (status: boolean): Promise<User> => {
      return storageService._updateUser({ isPremium: status });
  },

  saveWorkoutProgram: async (program: WorkoutProgram): Promise<User> => {
      const user = storageService.getCurrentUser();
      if (!user) throw new Error("No User");
      const saved = user.savedWorkouts || [];
      return storageService._updateUser({ savedWorkouts: [...saved, program] });
  },

  finishTutorial: async (): Promise<User> => {
      return storageService._updateUser({ hasSeenTutorial: true });
  }
};
