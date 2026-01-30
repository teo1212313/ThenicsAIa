
import { User } from '../types';

// This file mimics the Node.js backend logic but runs in the browser.
// It uses LocalStorage as the "Database".

const DB_KEY = 'thenics_db_users';
const TOKEN_KEY = 'thenics_auth_token';

// --- DATABASE HELPERS ---
const getDb = (): User[] => {
    try {
        const data = localStorage.getItem(DB_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        return [];
    }
};

const saveDb = (users: User[]) => {
    localStorage.setItem(DB_KEY, JSON.stringify(users));
};

// --- CRYPTO SIMULATION ---
const hashPassword = (pwd: string) => {
    let hash = 0;
    for (let i = 0; i < pwd.length; i++) {
        const char = pwd.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
};

export const localBackend = {
    signup: async (userData: any): Promise<{ user: User, token: string }> => {
        const users = getDb();
        const existingUser = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
        
        // If email already exists, verify password and log in
        if (existingUser) {
            if (existingUser.passwordHash === hashPassword(userData.password)) {
                const token = `local_token_${existingUser.id}`;
                localStorage.setItem(TOKEN_KEY, token);
                return { user: existingUser, token };
            } else {
                throw new Error('An account with this email already exists.');
            }
        }

        const newUser: User = {
            ...userData,
            id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            passwordHash: hashPassword(userData.password),
            
            // Initialize Defaults strictly
            waterIntake: 0,
            waterGoal: userData.waterGoal || 3.0,
            workoutsCompleted: 0,
            caloriesBurned: 0,
            minutesTrained: 0,
            streak: 0,
            lastActiveDate: new Date().toISOString().split('T')[0],
            history: {},
            savedWorkouts: [],
            notificationsEnabled: false,
            reminderTime: "08:00",
            defaultRestTime: 60,
            aiGoals: [],
            hasSeenTutorial: false,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveDb(users);

        const token = `local_token_${newUser.id}`;
        localStorage.setItem(TOKEN_KEY, token);

        console.log("Local account created:", newUser.id);
        return { user: newUser, token };
    },

    login: async (email: string, password: string): Promise<{ user: User, token: string }> => {
        const users = getDb();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!user) {
            throw new Error('Account not found. Please sign up.');
        }
        
        if (user.passwordHash !== hashPassword(password)) {
            throw new Error('Invalid email or password');
        }

        // Integrity check: Ensure numeric fields are never undefined
        user.waterIntake = user.waterIntake ?? 0;
        user.waterGoal = user.waterGoal ?? 3.0;
        user.workoutsCompleted = user.workoutsCompleted ?? 0;
        user.caloriesBurned = user.caloriesBurned ?? 0;
        user.minutesTrained = user.minutesTrained ?? 0;
        user.streak = user.streak ?? 0;
        if (!user.history) user.history = {};

        const token = `local_token_${user.id}`;
        localStorage.setItem(TOKEN_KEY, token);

        return { user, token };
    },

    changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
        const user = await localBackend.getMe();
        if (!user) throw new Error("Unauthorized");

        if (user.passwordHash !== hashPassword(currentPassword)) {
            throw new Error('Current password incorrect');
        }

        const users = getDb();
        const index = users.findIndex(u => u.id === user.id);
        if (index === -1) throw new Error("User not found");

        users[index].passwordHash = hashPassword(newPassword);
        saveDb(users);
    },

    getMe: async (): Promise<User | null> => {
        const token = localStorage.getItem('auth_token');
        if (!token) return null;

        const users = getDb();
        
        let user;
        if (token.startsWith('local_token_')) {
            const userId = token.replace('local_token_', '');
            user = users.find(u => u.id === userId);
        } else {
            return null;
        }
        
        if (user) {
             user.waterIntake = user.waterIntake ?? 0;
             user.workoutsCompleted = user.workoutsCompleted ?? 0;
             if (!user.history) user.history = {};
        }

        return user || null;
    },

    updateUser: async (updates: Partial<User>): Promise<User> => {
        const currentUser = await localBackend.getMe();
        if (!currentUser) throw new Error("Unauthorized");

        const users = getDb();
        const index = users.findIndex(u => u.id === currentUser.id);
        
        if (index === -1) throw new Error("User not found");

        const updatedUser = { ...currentUser, ...updates };
        
        // Protect critical fields
        updatedUser.id = currentUser.id;
        updatedUser.email = currentUser.email;
        updatedUser.passwordHash = currentUser.passwordHash;

        users[index] = updatedUser;
        saveDb(users);

        return updatedUser;
    }
};
