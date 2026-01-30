
import { GoogleGenAI, Type } from "@google/genai";
import { User, WorkoutProgram, FitnessLevel, Exercise } from "../types";
import { EXERCISES } from "./data";

/**
 * Initialize Gemini client. 
 * Guideline: Always use a named parameter with process.env.API_KEY.
 */
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const initGemini = () => {
  // Logic to initialize or check requirements if needed.
};

export const getFitnessAdvice = async (user: User, query: string, history: {role: string, parts: {text: string}[]}[] = []): Promise<string> => {
  const ai = getAI();

  const systemInstruction = `
    You are an elite Calisthenics AI Coach. 
    User Profile:
    - Name: ${user.name}
    - Level: ${user.level}
    - Goal: ${user.goal}
    - Diet: ${user.diet}
    - Streak: ${user.streak} days
    
    Provide short, motivating, and actionable advice. Keep responses under 100 words unless asked for a detailed plan.
    Focus on bodyweight mastery.
  `;

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction,
      },
      // Ensure history parts match expected structure
      history: history.map(h => ({
        role: h.role as 'user' | 'model',
        parts: h.parts
      }))
    });

    const response = await chat.sendMessage({ message: query });
    return response.text || "I couldn't generate a response. Keep pushing!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to the fitness database. Check your connection.";
  }
};

export const generateGoalSuggestions = async (user: User): Promise<string[]> => {
    const ai = getAI();

    const prompt = `
        Analyze this user's fitness profile and suggest 3 personalized, specific, and actionable fitness goals for the next month.
        Profile:
        - Level: ${user.level}
        - Main Goal: ${user.goal}
        - Current Weight: ${user.weight}kg
        - Goal Weight: ${user.goalWeight}kg
        - Current Streak: ${user.streak} days
        - Total Workouts (All time): ${Object.keys(user.history || {}).length}

        Return ONLY a JSON array of strings.
        Example: ["Do 10 consecutive pull-ups", "Run 5km under 25 mins", "Maintain a 14-day streak"]
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });

        const text = response.text;
        if (!text) return [];
        return JSON.parse(text);
    } catch (e) {
        console.error("Failed to generate goals", e);
        return ["Complete 5 workouts this week", "Improve push-up form", "Hold plank for 60s"];
    }
};

export const generatePersonalizedWorkout = async (user: User, focus: string, duration: number): Promise<WorkoutProgram | null> => {
    const ai = getAI();

    const availableExercises = Object.keys(EXERCISES);

    const prompt = `
        Create a personalized calisthenics workout plan for a user.
        Level: ${user.level}
        Goal: ${user.goal}
        Desired Focus: ${focus}
        Duration: ${duration} minutes
        
        Available Exercises IDs: ${availableExercises.join(', ')}

        Return a JSON object with the following structure:
        {
            "title": "Creative Workout Title",
            "description": "Short description of the workout focus",
            "exerciseIds": ["id1", "id2", "id3", ...]
        }
        
        Select 4-6 exercises that fit the focus and duration.
        Order them logically.
        Ensure IDs match exactly from the list provided (case-sensitive).
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text;
        if (!text) return null;

        const data = JSON.parse(text);
        
        // Map Keys back to full Exercise objects
        const exercises: Exercise[] = [];
        if (data.exerciseIds && Array.isArray(data.exerciseIds)) {
            data.exerciseIds.forEach((key: string) => {
                const ex = EXERCISES[key];
                if (ex) {
                    exercises.push(ex);
                }
            });
        }

        if (exercises.length === 0) return null;

        // --- AI Image Generation for Workout Cover ---
        let workoutImage = exercises[0].image; // Default fallback
        try {
            const imagePrompt = `A high quality, cinematic fitness photography shot representing a workout titled "${data.title}". Dark moody lighting, gym atmosphere, 4k.`;
            
            const imageResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [{ text: imagePrompt }],
                },
                config: {
                    imageConfig: {
                        aspectRatio: "1:1"
                    }
                }
            });

            if (imageResponse.candidates && imageResponse.candidates[0].content.parts) {
                for (const part of imageResponse.candidates[0].content.parts) {
                    if (part.inlineData && part.inlineData.data) {
                        workoutImage = `data:image/png;base64,${part.inlineData.data}`;
                        break; 
                    }
                }
            }
        } catch (imgError) {
            console.warn("Could not generate AI image, using fallback.", imgError);
        }

        return {
            id: `generated_${Date.now()}`,
            title: data.title || "Custom Workout",
            description: data.description || "AI Generated Plan",
            level: user.level,
            durationMin: duration,
            estCalories: duration * 8, // Rough estimate
            exercises: exercises,
            image: workoutImage
        };

    } catch (e) {
        console.error("Failed to generate workout", e);
        return null;
    }
}
