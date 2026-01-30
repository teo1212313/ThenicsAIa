import { WorkoutProgram, FitnessLevel, Exercise } from '../types';

// Verified High-Quality Unsplash Images
const IMG_PUSHUPS = "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=800&auto=format&fit=crop";
const IMG_SQUATS = "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=800&auto=format&fit=crop";
const IMG_PLANK = "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop";
const IMG_DIPS = "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=800&auto=format&fit=crop";
const IMG_BURPEES = "https://images.unsplash.com/photo-1544216225-0f3b74301d67?q=80&w=800&auto=format&fit=crop";
const IMG_PULLUPS = "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=800&auto=format&fit=crop";
const IMG_MOUNTAIN = "https://images.unsplash.com/photo-1434596922112-19c563067271?q=80&w=800&auto=format&fit=crop";
const IMG_LEGRAISE = "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=800&auto=format&fit=crop";
const IMG_LUNGES = "https://images.unsplash.com/photo-1594737625785-a6badf8fb39c?q=80&w=800&auto=format&fit=crop";
const IMG_JUMPING_JACKS = "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?q=80&w=800&auto=format&fit=crop";
const IMG_PIKE_PUSHUP = "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop";
const IMG_CALF_RAISE = "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop";
const IMG_DIAMOND = "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop";
const IMG_CORE = "https://images.unsplash.com/photo-1518310352947-78ff9c3d9498?q=80&w=800&auto=format&fit=crop";
const IMG_RUSSIAN = "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=800&auto=format&fit=crop";

export const EXERCISES: Record<string, Exercise> = {
  pushup: {
    id: 'pushup',
    name: 'Standard Push-ups',
    description: 'Setup: Place hands slightly wider than shoulder-width. Keep your body in a straight line from head to heels.\n\nExecution: Lower yourself by bending elbows at a 45-degree angle until your chest nearly touches the floor. Push back to the start by fully extending your arms.\n\nForm Cues: Squeeze your glutes and core to prevent hip sagging. Exhale as you push up.',
    reps: 12,
    sets: 3,
    image: IMG_PUSHUPS,
    videoUrl: 'placeholder', 
    difficulty: 'easy',
    muscleGroup: 'chest'
  },
  squat: {
    id: 'squat',
    name: 'Air Squats',
    description: 'Setup: Stand with feet shoulder-width apart, toes slightly pointed out.\n\nExecution: Sit your hips back and down as if sitting in a chair. Lower until your thighs are at least parallel to the floor, keeping your weight on your heels. Drive back up to a standing position.\n\nForm Cues: Keep your chest lifted and back straight. Don\'t let your knees cave inward.',
    reps: 15,
    sets: 3,
    image: IMG_SQUATS,
    videoUrl: 'placeholder',
    difficulty: 'easy',
    muscleGroup: 'legs'
  },
  pullup: {
    id: 'pullup',
    name: 'Pull-ups',
    description: 'Setup: Grip the bar with palms facing away, slightly wider than shoulder-width.\n\nExecution: From a dead hang, pull your chest toward the bar by driving your elbows down and back. Squeeze your shoulder blades at the top. Lower yourself under control back to the starting position.\n\nForm Cues: Avoid swinging your legs. Focus on leading with your chest, not your chin.',
    reps: 8,
    sets: 3,
    image: IMG_PULLUPS,
    videoUrl: 'placeholder',
    difficulty: 'hard',
    muscleGroup: 'back'
  },
  dips: {
    id: 'dips',
    name: 'Bench Dips',
    description: 'Setup: Sit on the edge of a bench with hands next to your hips. Step your feet out and support your weight with your arms.\n\nExecution: Lower your hips toward the floor by bending your elbows until they reach a 90-degree angle. Push back up until your arms are straight.\n\nForm Cues: Keep your back very close to the bench. Avoid letting your shoulders shrug up to your ears.',
    reps: 12,
    sets: 3,
    image: IMG_DIPS,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'arms'
  },
  plank: {
    id: 'plank',
    name: 'Forearm Plank',
    description: 'Setup: Rest on your forearms with elbows directly under your shoulders. Extend your legs back.\n\nExecution: Maintain a perfectly straight line from your head to your feet. Squeeze your abs, glutes, and quads as hard as you can.\n\nForm Cues: Do not let your lower back arch or your hips pike up. Breathe steadily through your nose.',
    reps: 0,
    durationSec: 60,
    sets: 3,
    image: IMG_PLANK,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'core'
  },
  burpees: {
    id: 'burpees',
    name: 'Burpees',
    description: 'Setup: Stand with feet hip-width apart.\n\nExecution: Squat down and place hands on the floor. Jump your feet back into a plank and lower your chest to the floor. Push up, jump your feet forward to your hands, and finish with an explosive jump into the air.\n\nForm Cues: Maintain a fluid motion. Land softly on your feet during the final jump.',
    reps: 10,
    sets: 3,
    image: IMG_BURPEES,
    videoUrl: 'placeholder',
    difficulty: 'hard',
    muscleGroup: 'full_body'
  },
  mountain_climbers: {
    id: 'mountain_climbers',
    name: 'Mountain Climbers',
    description: 'Setup: Start in a high plank position (push-up top).\n\nExecution: Rapidly drive one knee toward your chest while keeping the other leg extended. Switch legs quickly in a running motion while maintaining a stable upper body.\n\nForm Cues: Keep your hips low and your shoulders directly over your wrists. Avoid bouncing your hips.',
    reps: 30,
    sets: 3,
    image: IMG_MOUNTAIN,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'core'
  },
  leg_raises: {
    id: 'leg_raises',
    name: 'Leg Raises',
    description: 'Setup: Lie on your back with hands at your sides or under your lower back for support.\n\nExecution: Keeping your legs straight, lift them together until they are at a 90-degree angle with the floor. Slowly lower them back down without letting your heels touch the ground.\n\nForm Cues: Focus on pressing your lower back firmly into the floor throughout the entire movement.',
    reps: 12,
    sets: 3,
    image: IMG_LEGRAISE,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'core'
  },
  lunges: {
    id: 'lunges',
    name: 'Forward Lunges',
    description: 'Setup: Stand tall with feet hip-width apart.\n\nExecution: Step forward with one leg and lower your hips until both knees are bent at approximately 90 degrees. Push back through the front heel to return to center. Repeat on the other side.\n\nForm Cues: Keep your torso upright and your core engaged. Your back knee should hover just above the floor.',
    reps: 10,
    sets: 3,
    image: IMG_LUNGES,
    videoUrl: 'placeholder',
    difficulty: 'easy',
    muscleGroup: 'legs'
  },
  jumping_jacks: {
    id: 'jumping_jacks',
    name: 'Jumping Jacks',
    description: 'Setup: Stand with feet together and arms at your sides.\n\nExecution: Jump your feet out wide while simultaneously swinging your arms up above your head. Jump back to the starting position.\n\nForm Cues: Stay light on the balls of your feet. Maintain a consistent, rhythmic pace for the duration.',
    reps: 0,
    durationSec: 45,
    sets: 3,
    image: IMG_JUMPING_JACKS,
    videoUrl: 'placeholder',
    difficulty: 'easy',
    muscleGroup: 'full_body'
  },
  pike_pushup: {
    id: 'pike_pushup',
    name: 'Pike Push-ups',
    description: 'Setup: Get into a downward dog position with your hips high in the air, forming an inverted V-shape.\n\nExecution: Bend your elbows and lower the crown of your head toward the floor between your hands. Push back up with your shoulders until arms are straight.\n\nForm Cues: Look toward your toes to maintain a neutral neck. The more vertical your torso, the harder the exercise.',
    reps: 10,
    sets: 3,
    image: IMG_PIKE_PUSHUP,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'shoulders'
  },
  calf_raises: {
    id: 'calf_raises',
    name: 'Calf Raises',
    description: 'Setup: Stand on a flat surface or the edge of a step with feet hip-width apart.\n\nExecution: Rise onto the balls of your feet, lifting your heels as high as possible. Squeeze your calf muscles at the top, then slowly lower your heels back down.\n\nForm Cues: Move with control. Avoid bouncing at the bottom of the movement to maximize muscle tension.',
    reps: 20,
    sets: 3,
    image: IMG_CALF_RAISE,
    videoUrl: 'placeholder',
    difficulty: 'easy',
    muscleGroup: 'legs'
  },
  diamond_pushup: {
    id: 'diamond_pushup',
    name: 'Diamond Push-ups',
    description: 'Setup: Place your hands under your chest so your index fingers and thumbs touch, forming a diamond shape.\n\nExecution: Lower your chest to your hands while keeping your elbows tucked close to your body. Push back up to the start.\n\nForm Cues: This variation heavily targets the triceps. Keep your core tight to prevent your midsection from dipping.',
    reps: 10,
    sets: 3,
    image: IMG_DIAMOND,
    videoUrl: 'placeholder',
    difficulty: 'hard',
    muscleGroup: 'chest'
  },
  hollow_body_hold: {
    id: 'hollow_body_hold',
    name: 'Hollow Body Hold',
    description: 'Setup: Lie flat on your back with legs straight and arms extended overhead.\n\nExecution: Contract your abs to press your lower back into the floor. Lift your head, shoulders, and legs a few inches off the ground. Hold this "banana" shape.\n\nForm Cues: If your lower back starts to arch, lift your legs higher. The lower the legs, the more difficult the hold.',
    reps: 0,
    durationSec: 30,
    sets: 3,
    image: IMG_PLANK,
    videoUrl: 'placeholder',
    difficulty: 'hard',
    muscleGroup: 'core'
  },
  wall_sit: {
    id: 'wall_sit',
    name: 'Wall Sit',
    description: 'Setup: Lean your back against a wall and slide down until your thighs are parallel to the floor.\n\nExecution: Keep your knees at a 90-degree angle and your feet flat on the ground. Hold this position, keeping your back flat against the wall.\n\nForm Cues: Do not rest your hands on your knees. Keep your weight in your heels and breathe deeply.',
    reps: 0,
    durationSec: 60,
    sets: 3,
    image: IMG_SQUATS,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'legs'
  },
  russian_twists: {
    id: 'russian_twists',
    name: 'Russian Twists',
    description: 'Setup: Sit with knees bent and feet flat. Lean back slightly, lifting your feet off the floor to balance on your tailbone.\n\nExecution: Clasp your hands and twist your torso to the right, touching the floor beside your hip. Twist to the left and repeat.\n\nForm Cues: Move from your waist, not just your arms. Keep your chest up and try to minimize leg movement.',
    reps: 20,
    sets: 3,
    image: IMG_CORE,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'core'
  },
  high_knees: {
    id: 'high_knees',
    name: 'High Knees',
    description: 'Setup: Stand with feet hip-width apart.\n\nExecution: Run in place, driving your knees as high as possible—aiming for hip height. Pump your arms in sync with your legs.\n\nForm Cues: Stay on the balls of your feet and keep your core tight. Maintain a high intensity for the duration of the set.',
    reps: 0,
    durationSec: 30,
    sets: 3,
    image: IMG_JUMPING_JACKS,
    videoUrl: 'placeholder',
    difficulty: 'easy',
    muscleGroup: 'full_body'
  },
  close_grip_pushup: {
    id: 'close_grip_pushup',
    name: 'Close-Grip Pushups',
    description: 'Setup: Place hands directly under your shoulders, closer than a standard push-up.\n\nExecution: Lower your chest toward the floor while keeping your elbows tucked tightly against your ribs. Push back to the starting position.\n\nForm Cues: Focus on the tension in your triceps. Avoid letting your elbows flare out to the sides.',
    reps: 12,
    sets: 3,
    image: IMG_PUSHUPS,
    videoUrl: 'placeholder',
    difficulty: 'medium',
    muscleGroup: 'chest'
  }
};

export const WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'prog_beginner',
    title: 'Beginner Full Body',
    level: FitnessLevel.BEGINNER,
    durationMin: 20,
    estCalories: 150,
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop",
    description: 'A perfect starting point to build baseline strength and conditioning.',
    exercises: [
      EXERCISES.jumping_jacks,
      EXERCISES.squat,
      EXERCISES.pushup,
      EXERCISES.lunges,
      EXERCISES.calf_raises,
      EXERCISES.leg_raises,
      EXERCISES.plank
    ]
  },
  {
    id: 'prog_strength',
    title: 'Strength Foundations',
    level: FitnessLevel.INTERMEDIATE,
    durationMin: 30,
    estCalories: 300,
    image: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=800&auto=format&fit=crop",
    description: 'Focus on compound movements to master pull-ups and dips.',
    exercises: [
      EXERCISES.pushup,
      EXERCISES.pullup,
      EXERCISES.dips,
      EXERCISES.diamond_pushup,
      EXERCISES.pike_pushup,
      EXERCISES.wall_sit,
      EXERCISES.burpees
    ]
  },
  {
    id: 'prog_core',
    title: 'Abs Mastery',
    level: FitnessLevel.ADVANCED,
    durationMin: 25,
    estCalories: 220,
    isPremium: true,
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop",
    description: 'Intense core conditioning for stability and definition.',
    exercises: [
      EXERCISES.mountain_climbers,
      EXERCISES.plank,
      EXERCISES.leg_raises,
      EXERCISES.hollow_body_hold,
      EXERCISES.russian_twists,
      EXERCISES.mountain_climbers,
      EXERCISES.plank
    ]
  },
  {
    id: 'prog_endurance',
    title: 'Metabolic Shred',
    level: FitnessLevel.INTERMEDIATE,
    durationMin: 35,
    estCalories: 380,
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop",
    description: 'High intensity interval training to boost metabolism and stamina.',
    exercises: [
      EXERCISES.jumping_jacks,
      EXERCISES.burpees,
      EXERCISES.mountain_climbers,
      EXERCISES.high_knees,
      EXERCISES.squat,
      EXERCISES.pushup,
      EXERCISES.jumping_jacks
    ]
  },
  {
    id: 'prog_upper_push',
    title: 'Push Power Pro',
    level: FitnessLevel.ADVANCED,
    durationMin: 30,
    estCalories: 280,
    isPremium: true,
    image: "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=800&auto=format&fit=crop",
    description: 'Advanced push variations focusing on chest, shoulders, and triceps.',
    exercises: [
      EXERCISES.pushup,
      EXERCISES.pike_pushup,
      EXERCISES.diamond_pushup,
      EXERCISES.close_grip_pushup,
      EXERCISES.dips,
      EXERCISES.diamond_pushup,
      EXERCISES.plank
    ]
  },
  {
    id: 'prog_leg_beast',
    title: 'Leg Day Beast',
    level: FitnessLevel.ADVANCED,
    durationMin: 35,
    estCalories: 350,
    isPremium: true,
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop",
    description: 'Maximal volume for explosive leg strength and lower body power.',
    exercises: [
      EXERCISES.squat,
      EXERCISES.lunges,
      EXERCISES.calf_raises,
      EXERCISES.wall_sit,
      EXERCISES.squat,
      EXERCISES.lunges,
      EXERCISES.burpees
    ]
  },
  {
    id: 'prog_pull_elite',
    title: 'Pull Day Elite',
    level: FitnessLevel.ADVANCED,
    durationMin: 30,
    estCalories: 260,
    isPremium: true,
    image: "https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?q=80&w=800&auto=format&fit=crop",
    description: 'Focus on vertical and horizontal pulling to master the back.',
    exercises: [
      EXERCISES.pullup,
      EXERCISES.pullup,
      EXERCISES.mountain_climbers,
      EXERCISES.plank,
      EXERCISES.pullup,
      EXERCISES.leg_raises,
      EXERCISES.hollow_body_hold
    ]
  },
  {
    id: 'prog_total_body',
    title: 'Total Body Conditioning',
    level: FitnessLevel.INTERMEDIATE,
    durationMin: 40,
    estCalories: 450,
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop",
    description: 'A massive circuit covering every major muscle group in one session.',
    exercises: [
      EXERCISES.jumping_jacks,
      EXERCISES.pushup,
      EXERCISES.squat,
      EXERCISES.pullup,
      EXERCISES.dips,
      EXERCISES.lunges,
      EXERCISES.burpees
    ]
  },
  {
    id: 'prog_shoulder_sculpt',
    title: 'Shoulder Sculptor',
    level: FitnessLevel.INTERMEDIATE,
    durationMin: 25,
    estCalories: 200,
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop",
    description: 'Targeted pike and push variations to build boulder shoulders.',
    exercises: [
      EXERCISES.pike_pushup,
      EXERCISES.pushup,
      EXERCISES.pike_pushup,
      EXERCISES.plank,
      EXERCISES.pike_pushup,
      EXERCISES.diamond_pushup,
      EXERCISES.mountain_climbers
    ]
  },
  {
    id: 'prog_cardio_shred',
    title: 'Cardio Shred',
    level: FitnessLevel.BEGINNER,
    durationMin: 15,
    estCalories: 200,
    image: "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?q=80&w=800&auto=format&fit=crop",
    description: 'Short, fast-paced routine to spike heart rate and burn fat.',
    exercises: [
      EXERCISES.jumping_jacks,
      EXERCISES.high_knees,
      EXERCISES.mountain_climbers,
      EXERCISES.burpees,
      EXERCISES.high_knees,
      EXERCISES.jumping_jacks,
      EXERCISES.mountain_climbers
    ]
  }
];