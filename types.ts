
export enum Screen {
  AUTH = 'AUTH',
  HOME = 'HOME',
  INSIGHTS = 'INSIGHTS',
  ACTIVE = 'ACTIVE',
  WORKOUT = 'WORKOUT',
  SETTINGS = 'SETTINGS',
  PREMIUM = 'PREMIUM'
}

export enum UserGoal {
  LOSE_WEIGHT = 'Lose Weight',
  BUILD_MUSCLE = 'Build Muscle',
  IMPROVE_ENDURANCE = 'Improve Endurance',
  GENERAL_FITNESS = 'General Fitness'
}

export enum FitnessLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export enum DietPlan {
  KETO = 'Keto',
  VEGAN = 'Vegan',
  VEGETARIAN = 'Vegetarian',
  PALEO = 'Paleo',
  BALANCED = 'Balanced',
  LOW_CARB = 'Low Carb',
  HIGH_PROTEIN = 'High Protein'
}

export interface DailyStats {
  date: string;
  waterIntake: number;
  workoutsCompleted: number;
  caloriesBurned: number;
  minutesTrained: number;
  weight?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  weight: number;
  goalWeight: number;
  height?: number;
  goal: UserGoal;
  level: FitnessLevel;
  diet: DietPlan;
  isPremium: boolean;
  hasSeenTutorial: boolean;
  
  // Settings
  notificationsEnabled: boolean;
  reminderTime: string; // "HH:MM" 24h format
  lastNotificationDate?: string; // YYYY-MM-DD
  defaultRestTime: number; // Seconds

  // Daily Tracking (Resets at midnight)
  waterIntake: number; 
  waterGoal: number; 
  workoutsCompleted: number;
  caloriesBurned: number;
  minutesTrained: number;
  
  // Long term
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  history: Record<string, DailyStats>; // Key is YYYY-MM-DD
  savedWorkouts: WorkoutProgram[];
  aiGoals?: string[]; // AI Generated Goal Suggestions
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export type MuscleGroup = 'chest' | 'back' | 'legs' | 'core' | 'arms' | 'shoulders' | 'full_body';

export interface Exercise {
  id: string;
  name: string;
  description: string; // Step by step instructions
  reps: number;
  sets: number;
  durationSec?: number; // If time based
  image: string; // URL
  videoUrl?: string; // Direct Video URL (mp4)
  difficulty: Difficulty;
  muscleGroup: MuscleGroup;
}

export interface WorkoutProgram {
  id: string;
  title: string;
  level: FitnessLevel;
  durationMin: number;
  estCalories: number;
  exercises: Exercise[];
  image?: string;
  description: string;
  isPremium?: boolean;
}

export interface DailyStat {
  day: string; 
  value: number;
}