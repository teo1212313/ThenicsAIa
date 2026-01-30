import React, { useState, useEffect, useRef } from 'react';
import { User, ChatMessage, DailyStats, Screen } from '../types';
import { CalendarIcon, Send, CheckCircle } from '../components/Icons';
import { getFitnessAdvice, initGemini, generateGoalSuggestions } from '../services/gemini';
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { storageService } from '../services/storage';

interface Props {
  user: User;
  refreshUser: () => void;
  navigate: (screen: Screen) => void;
}

const Insights: React.FC<Props> = ({ user, refreshUser, navigate }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedDayStats, setSelectedDayStats] = useState<DailyStats | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [newWeight, setNewWeight] = useState(user.weight);
  const [newGoalWeight, setNewGoalWeight] = useState(user.goalWeight);
  
  const [isGeneratingGoals, setIsGeneratingGoals] = useState(false);

  useEffect(() => {
    initGemini();
    if (messages.length === 0) {
        setMessages([{
            id: 'init',
            role: 'model',
            text: 'Ask me anything about your fitness journey!',
            timestamp: Date.now()
        }]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!user.isPremium) {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'model',
            text: "AI Coaching is a Premium feature. Upgrade to unlock!",
            timestamp: Date.now()
        }]);
        return;
    }

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
    const responseText = await getFitnessAdvice(user, input, history);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: Date.now() }]);
  };

  const saveWeight = async () => {
      await storageService.updateProfile({ weight: newWeight, goalWeight: newGoalWeight });
      refreshUser();
      setShowWeightModal(false);
  }

  const handleGenerateGoals = async () => {
      if (!user.isPremium) {
          navigate(Screen.PREMIUM);
          return;
      }
      setIsGeneratingGoals(true);
      const suggestions = await generateGoalSuggestions(user);
      await storageService.updateProfile({ aiGoals: suggestions });
      refreshUser();
      setIsGeneratingGoals(false);
  };

  // Generate Calendar Days (Last 30 days)
  const calendarDays = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().split('T')[0];
  });

  const getStatsForDay = (date: string): DailyStats => {
      if (date === user.lastActiveDate) {
          return {
              date,
              waterIntake: user.waterIntake,
              workoutsCompleted: user.workoutsCompleted,
              caloriesBurned: user.caloriesBurned,
              minutesTrained: user.minutesTrained,
              weight: user.weight
          };
      }
      return user.history[date] || { date, waterIntake: 0, workoutsCompleted: 0, caloriesBurned: 0, minutesTrained: 0 };
  };

  // Chart Data: Calories
  const calorieData = calendarDays.slice(-7).map(date => {
      const s = getStatsForDay(date);
      return { name: date.slice(5), val: s.caloriesBurned };
  });

  // Chart Data: Weight Trend (Collect from history + current)
  const weightData = (Object.values(user.history) as DailyStats[])
    .filter((d: DailyStats) => d.weight !== undefined)
    .sort((a: DailyStats, b: DailyStats) => a.date.localeCompare(b.date))
    .map((d: DailyStats) => ({ name: d.date.slice(5), weight: d.weight }));
    
  // Add current
  weightData.push({ name: 'Now', weight: user.weight });

  // Chart Data: Workout Frequency (Last 7 days)
  const frequencyData = calendarDays.slice(-7).map(date => {
      const s = getStatsForDay(date);
      return { name: date.slice(5), workouts: s.workoutsCompleted };
  });


  const weightDiff = (user.weight - user.goalWeight).toFixed(1);
  const isLose = user.weight > user.goalWeight;
  const progressText = Math.abs(user.weight - user.goalWeight) < 0.1 
    ? "Goal Reached! 🎉" 
    : `${Math.abs(Number(weightDiff))}kg to ${isLose ? 'lose' : 'gain'}`;

  return (
    <div className="p-4 space-y-6 pb-24 relative">
       {/* Header */}
       <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Insights</h1>
          <p className="text-gray-400 text-sm">Track your progress</p>
        </div>
        <div className="flex items-center gap-1 bg-neutral-800 px-3 py-1.5 rounded-full border border-neutral-700">
             <span className="text-orange-500 text-sm">🔥</span>
             <span className="text-white font-bold text-sm">{user.streak} Days</span>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card p-4 rounded-2xl flex flex-col items-center justify-center border border-neutral-800">
            <span className="text-xl mb-2">🔥</span>
            <span className="text-2xl font-bold text-white">{user.caloriesBurned}</span>
            <span className="text-xs text-gray-400">Calories</span>
        </div>
        <div className="bg-card p-4 rounded-2xl flex flex-col items-center justify-center border border-neutral-800">
            <span className="text-xl mb-2">💪</span>
            <span className="text-2xl font-bold text-white">{user.workoutsCompleted}</span>
            <span className="text-xs text-gray-400">Workouts</span>
        </div>
        <div className="bg-card p-4 rounded-2xl flex flex-col items-center justify-center border border-neutral-800">
            <span className="text-xl mb-2">⏱️</span>
            <span className="text-2xl font-bold text-white">{Math.round(user.minutesTrained)}</span>
            <span className="text-xs text-gray-400">Mins</span>
        </div>
      </div>
      
      {/* AI Goal Suggestions (Premium) */}
      <div className="relative">
        <div className={`bg-gradient-to-br from-indigo-900/50 to-neutral-900 p-5 rounded-3xl border border-indigo-500/30 ${!user.isPremium ? 'blur-premium' : ''}`}>
          <div className="flex justify-between items-center mb-4">
               <div className="flex items-center gap-2">
                   <div className="text-lg">🎯</div>
                   <h3 className="font-bold text-white">Smart Goals</h3>
               </div>
               <button 
                  onClick={handleGenerateGoals}
                  disabled={isGeneratingGoals}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 disabled:opacity-50"
               >
                  {isGeneratingGoals ? '...' : 'Refresh'}
               </button>
          </div>
          
          {user.aiGoals && user.aiGoals.length > 0 ? (
              <div className="space-y-3">
                  {user.aiGoals.map((goal, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-white/5">
                          <div className="w-5 h-5 rounded-full border border-gray-500 flex items-center justify-center"></div>
                          <span className="text-sm text-gray-200">{goal}</span>
                      </div>
                  ))}
              </div>
          ) : (
              <div className="text-center py-4">
                  <p className="text-gray-400 text-xs mb-3">Ask AI to analyze your progress and suggest personalized targets.</p>
                  <button 
                      onClick={handleGenerateGoals}
                      className="text-indigo-400 text-sm font-bold underline"
                  >
                      Generate First Goals
                  </button>
              </div>
          )}
        </div>
        {!user.isPremium && <PremiumLock navigate={navigate} />}
      </div>

      {/* Weight Tracking */}
      <div className="bg-card p-5 rounded-3xl border border-neutral-800">
         <div className="flex justify-between items-center mb-4">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-900/20 text-orange-500 flex items-center justify-center">
                    📉
                </div>
                <div>
                    <p className="font-bold text-white">Weight Tracker</p>
                    <p className="text-xs text-gray-400">Goal: {user.goalWeight} kg</p>
                </div>
             </div>
             <button onClick={() => setShowWeightModal(true)} className="bg-neutral-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-neutral-700">
                Update
             </button>
         </div>

         <div className="flex items-end gap-2 mb-2">
             <span className="text-4xl font-bold text-white">{user.weight}</span>
             <span className="text-gray-500 mb-1">kg</span>
             <span className="text-sm text-blue-500 font-medium mb-2 ml-auto">{progressText}</span>
         </div>
         
         {/* Weight Chart Mini */}
         {weightData.length > 1 && (
             <div className="h-24 w-full mt-4">
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightData}>
                        <XAxis dataKey="name" hide />
                        <Tooltip contentStyle={{ backgroundColor: '#1f1f1f', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} dot={{r: 2}} />
                    </LineChart>
                </ResponsiveContainer>
             </div>
         )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Calorie Trend */}
          <div className="bg-card p-5 rounded-3xl border border-neutral-800 h-64 relative overflow-hidden">
            <p className="font-bold text-white mb-4">Calorie Burn (7d)</p>
            <div className={`h-48 w-full ${!user.isPremium ? 'blur-sm opacity-50' : ''}`}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={calorieData}>
                        <XAxis dataKey="name" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#1f1f1f', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Line type="monotone" dataKey="val" stroke="#ef4444" strokeWidth={3} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
             {!user.isPremium && <PremiumLock navigate={navigate} />}
          </div>

          {/* Workout Frequency */}
          <div className="bg-card p-5 rounded-3xl border border-neutral-800 h-64 relative overflow-hidden">
            <p className="font-bold text-white mb-4">Workout Frequency</p>
            <div className={`h-48 w-full ${!user.isPremium ? 'blur-sm opacity-50' : ''}`}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={frequencyData}>
                        <XAxis dataKey="name" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#1f1f1f', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Bar dataKey="workouts" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
             {!user.isPremium && <PremiumLock navigate={navigate} />}
          </div>
      </div>

      {/* Calendar (Premium) */}
      <div className="relative">
        <div className={`bg-card p-5 rounded-3xl border border-neutral-800 ${!user.isPremium ? 'blur-premium' : ''}`}>
            <h3 className="font-bold text-white mb-4">Activity History</h3>
            <div className="grid grid-cols-7 gap-2">
                {calendarDays.map(date => {
                    const stats = getStatsForDay(date);
                    const hasActivity = stats.workoutsCompleted > 0;
                    return (
                        <div 
                            key={date}
                            onClick={() => setSelectedDayStats(stats)}
                            className={`aspect-square rounded-lg flex flex-col items-center justify-center cursor-pointer transition ${hasActivity ? 'bg-blue-900/50 border border-blue-500/50' : 'bg-neutral-900 hover:bg-neutral-800'}`}
                        >
                            <span className="text-[10px] text-gray-500">{date.slice(8)}</span>
                            {hasActivity && <div className="w-1 h-1 bg-blue-500 rounded-full mt-1"></div>}
                        </div>
                    );
                })}
            </div>
        </div>
         {!user.isPremium && <PremiumLock navigate={navigate} />}
      </div>

      {/* AI Coach */}
      <div className="bg-card rounded-3xl border border-neutral-800 flex flex-col overflow-hidden h-96 relative">
        <div className="p-4 border-b border-neutral-800 flex items-center gap-3">
            <div className="text-2xl">💬</div>
            <div>
                <h3 className="font-bold text-white">AI Coach</h3>
                <p className="text-xs text-gray-400">Personalized Advice</p>
            </div>
        </div>
        <div className={`flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-900/50 ${!user.isPremium ? 'blur-premium' : ''}`}>
            {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-white text-black rounded-tr-none' : 'bg-neutral-800 text-gray-200 rounded-tl-none'}`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {isTyping && <div className="text-gray-500 text-xs ml-2">AI is typing...</div>}
            <div ref={messagesEndRef} />
        </div>
        {!user.isPremium && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 top-16">
                 <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center mb-2">🔒</div>
                 <p className="text-white font-bold mb-2">Unlock AI Coach</p>
                 <button onClick={() => navigate(Screen.PREMIUM)} className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-bold">Upgrade</button>
            </div>
        )}
        <div className="p-3 bg-neutral-900 border-t border-neutral-800 flex gap-2">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={user.isPremium ? "Ask coach..." : "Premium only..."} disabled={!user.isPremium} className="flex-1 bg-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
            <button onClick={handleSend} disabled={!user.isPremium} className="w-12 rounded-xl bg-neutral-800 flex items-center justify-center hover:bg-neutral-700"><Send /></button>
        </div>
      </div>

      {/* Modals */}
      {selectedDayStats && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6">
              <div className="bg-card w-full max-w-sm rounded-3xl p-6 border border-neutral-800">
                  <h3 className="text-xl font-bold mb-4">{selectedDayStats.date}</h3>
                  <div className="space-y-4">
                      <div className="flex justify-between"><span>Workouts</span><span className="font-bold">{selectedDayStats.workoutsCompleted}</span></div>
                      <div className="flex justify-between"><span>Calories</span><span className="font-bold">{selectedDayStats.caloriesBurned}</span></div>
                      <div className="flex justify-between"><span>Minutes</span><span className="font-bold">{selectedDayStats.minutesTrained}</span></div>
                      <div className="flex justify-between"><span>Water</span><span className="font-bold">{selectedDayStats.waterIntake}L</span></div>
                      {selectedDayStats.weight && <div className="flex justify-between"><span>Weight</span><span className="font-bold">{selectedDayStats.weight}kg</span></div>}
                  </div>
                  <button onClick={() => setSelectedDayStats(null)} className="w-full mt-6 bg-white text-black py-3 rounded-xl font-bold">Close</button>
              </div>
          </div>
      )}

      {showWeightModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6">
              <div className="bg-card w-full max-w-sm rounded-3xl p-6 border border-neutral-800">
                  <h3 className="text-xl font-bold mb-4">Log Weight</h3>
                  
                  <div className="mb-4">
                      <label className="text-gray-400 text-xs uppercase font-bold mb-2 block">Current Weight (kg)</label>
                      <input type="number" value={newWeight} onChange={e => setNewWeight(Number(e.target.value))} className="w-full bg-neutral-800 p-4 rounded-xl text-white" />
                  </div>

                  <div className="mb-6">
                      <label className="text-gray-400 text-xs uppercase font-bold mb-2 block">Goal Weight (kg)</label>
                      <input type="number" value={newGoalWeight} onChange={e => setNewGoalWeight(Number(e.target.value))} className="w-full bg-neutral-800 p-4 rounded-xl text-white" />
                  </div>

                  <div className="flex gap-2">
                      <button onClick={() => setShowWeightModal(false)} className="flex-1 bg-neutral-800 text-white py-3 rounded-xl">Cancel</button>
                      <button onClick={saveWeight} className="flex-1 bg-white text-black py-3 rounded-xl font-bold">Save</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

const PremiumLock = ({ navigate }: { navigate: (s: Screen) => void }) => (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/40 backdrop-blur-sm">
        <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center mb-2">🔒</div>
        <p className="text-white font-bold mb-2">Premium Feature</p>
        <button onClick={() => navigate(Screen.PREMIUM)} className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-bold">Upgrade to View</button>
    </div>
)

export default Insights;