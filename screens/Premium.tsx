import React, { useState } from 'react';
import { Screen } from '../types';
import { CheckCircle } from '../components/Icons';
import { storageService } from '../services/storage';

interface Props {
  navigate: (screen: Screen) => void;
  onSuccess: () => void;
}

const Premium: React.FC<Props> = ({ navigate, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
      setLoading(true);
      // Simulate API processing time
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await storageService.setPremium(true);
      setLoading(false);
      alert("Subscription Successful! Welcome to Pro.");
      onSuccess(); 
      navigate(Screen.HOME);
  };

  const features = [
      "AI Coach Access",
      "Full 30-Day Progress Calendar",
      "Advanced Calorie Analytics",
      "Weight Trend Graph",
      "Ad-Free Experience",
      "Exclusive Pro Workouts"
  ];

  return (
    <div className="p-6 pb-24 h-full flex flex-col items-center">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">Go Pro</h1>
        <p className="text-gray-400 text-center mb-8">Unlock your full potential</p>

        <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 w-full rounded-3xl p-6 border border-neutral-700 mb-8">
            <h2 className="text-4xl font-bold text-white mb-4 text-center">$2.99<span className="text-sm text-gray-400 font-normal">/mo</span></h2>
            <div className="space-y-3">
                {features.map((f, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="text-blue-500"><CheckCircle /></div>
                        <span className="text-gray-200 text-sm">{f}</span>
                    </div>
                ))}
            </div>
        </div>

        <button 
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full bg-white text-black font-bold py-4 rounded-xl flex items-center justify-center hover:bg-gray-200 transition"
        >
            {loading ? 'Processing...' : 'Subscribe Now'}
        </button>
        
        <button 
            onClick={() => navigate(Screen.HOME)}
            className="mt-6 text-gray-500 text-sm hover:text-white"
        >
            Maybe Later
        </button>
    </div>
  );
};

export default Premium;