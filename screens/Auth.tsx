import React, { useState, useEffect } from 'react';
import { User, DietPlan, UserGoal, FitnessLevel } from '../types';
import { storageService } from '../services/storage';

interface Props {
  onLogin: (user: User) => void;
}

const Auth: React.FC<Props> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [weight, setWeight] = useState(70);
  const [goalWeight, setGoalWeight] = useState(65);
  const [diet, setDiet] = useState<DietPlan>(DietPlan.BALANCED);
  const [fitnessGoal, setFitnessGoal] = useState<UserGoal>(UserGoal.LOSE_WEIGHT);
  const [level, setLevel] = useState<FitnessLevel>(FitnessLevel.BEGINNER);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    setError('');

    try {
        let user;
        if (isLogin) {
            console.log("Attempting Login:", email);
            user = await storageService.login(email, password);
        } else {
            console.log("Attempting Signup:", email);
            user = await storageService.signup({
                name,
                email,
                password,
                weight,
                goalWeight,
                diet,
                goal: fitnessGoal,
                level,
                waterGoal: 3.0,
                isPremium: false
            });
        }
        
        if (user) {
            console.log("Auth Successful, transitioning...");
            onLogin(user);
        } else {
            throw new Error("Internal system failure: User session not created.");
        }
    } catch (err: any) {
        console.error("Critical Auth Fail:", err);
        setError(err.message || 'System error. Refresh and try again.');
        setLoading(false); 
    }
  };

  const InputClass = "w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition placeholder-neutral-600";
  const LabelClass = "block text-gray-400 text-xs font-bold mb-1 uppercase tracking-wider";

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 w-full max-w-md mx-auto relative overflow-y-auto no-scrollbar py-12">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-blue-500/20 shrink-0">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
        </div>

        <h1 className="text-2xl font-bold text-white mb-1">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
        <p className="text-gray-500 mb-8 text-sm text-center max-w-[280px]">
            {isLogin ? 'Enter your credentials to access your workouts' : 'Set up your profile to start your fitness journey'}
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
            {!isLogin && (
                <>
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className={LabelClass}>Name</label>
                        <input type="text" className={InputClass} placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    
                    <div className="animate-in fade-in slide-in-from-top-2 duration-400">
                        <label className={LabelClass}>Fitness Level</label>
                        <div className="grid grid-cols-3 gap-2">
                             {Object.values(FitnessLevel).map(l => (
                                <button 
                                    key={l} type="button" 
                                    onClick={() => setLevel(l)}
                                    className={`py-2 text-[10px] font-bold rounded-lg border transition ${level === l ? 'bg-blue-600 border-blue-600 text-white' : 'border-neutral-800 text-gray-400 bg-neutral-900'}`}>
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>

                     <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
                        <div>
                             <label className={LabelClass}>Current Weight</label>
                             <div className="flex">
                                <input type="number" className={`${InputClass} rounded-r-none`} value={weight} onChange={e => setWeight(Number(e.target.value))} />
                                <div className="bg-neutral-800 text-gray-400 px-3 flex items-center rounded-r-lg border border-l-0 border-neutral-800 text-xs">kg</div>
                             </div>
                        </div>
                        <div>
                             <label className={LabelClass}>Goal Weight</label>
                             <div className="flex">
                                <input type="number" className={`${InputClass} rounded-r-none`} value={goalWeight} onChange={e => setGoalWeight(Number(e.target.value))} />
                                <div className="bg-neutral-800 text-gray-400 px-3 flex items-center rounded-r-lg border border-l-0 border-neutral-800 text-xs">kg</div>
                             </div>
                        </div>
                     </div>
                </>
            )}

            <div>
                <label className={LabelClass}>Email</label>
                <input type="email" className={InputClass} placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div>
                <label className={LabelClass}>Password</label>
                <input type="password" className={InputClass} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            {error && <p className="text-red-500 text-xs font-medium text-center bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</p>}

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl mt-4 transition shadow-lg shadow-blue-600/20 disabled:opacity-50">
                {loading ? (
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        {isLogin ? 'Signing In...' : 'Creating Account...'}
                    </div>
                ) : (isLogin ? 'Sign In' : 'Get Started')}
            </button>

            <button 
                type="button" 
                onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                }}
                disabled={loading}
                className="w-full text-center text-sm text-gray-400 mt-4 hover:text-white transition disabled:opacity-50">
                {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </button>
        </form>
    </div>
  );
};

export default Auth;