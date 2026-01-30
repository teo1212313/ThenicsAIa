
import React, { useState } from 'react';
import { User, DietPlan, Screen } from '../types';
import { ChevronRight, CheckCircle } from '../components/Icons';
import { storageService } from '../services/storage';

interface Props {
  user: User;
  logout: () => void;
  navigate: (screen: Screen) => void;
  refreshUser: () => void;
}

const MenuItem = ({ icon, label, subLabel, onClick }: { icon: any, label: string, subLabel?: string, onClick?: () => void }) => (
    <button onClick={onClick} className="w-full bg-card p-4 rounded-xl border border-neutral-800 flex items-center justify-between mb-3 hover:bg-neutral-800 transition">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center text-gray-300">
                {icon}
            </div>
            <div className="text-left">
                <p className="text-white font-medium text-sm">{label}</p>
                {subLabel && <p className="text-gray-500 text-xs">{subLabel}</p>}
            </div>
        </div>
        <ChevronRight />
    </button>
)

const Settings: React.FC<Props> = ({ user, logout, navigate, refreshUser }) => {
  const [modalType, setModalType] = useState<'profile' | 'password' | 'diet' | 'notifications' | 'rest' | 'data' | null>(null);
  
  // Profile State
  const [tempName, setTempName] = useState(user.name);
  const [tempDiet, setTempDiet] = useState(user.diet);
  
  // Password State
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  // Notification State
  const [notificationsEnabled, setNotificationsEnabled] = useState(user.notificationsEnabled);
  const [reminderTime, setReminderTime] = useState(user.reminderTime || "08:00");
  
  // Rest Timer State
  const [restTime, setRestTime] = useState(user.defaultRestTime || 60);

  // Data Mgmt
  const [importString, setImportString] = useState('');

  const handleUpdateProfile = async () => {
      await storageService.updateProfile({ name: tempName, diet: tempDiet });
      refreshUser();
      setModalType(null);
  };

  const handleChangePassword = async () => {
      if (!currentPwd || !newPwd || !confirmPwd) {
          setPwdError("All fields are required.");
          return;
      }
      if (newPwd !== confirmPwd) {
          setPwdError("New passwords do not match.");
          return;
      }
      if (newPwd.length < 6) {
          setPwdError("Password must be at least 6 characters.");
          return;
      }

      setPwdLoading(true);
      setPwdError("");
      try {
          await storageService.changePassword(currentPwd, newPwd);
          alert("Password updated successfully!");
          setModalType(null);
          setCurrentPwd('');
          setNewPwd('');
          setConfirmPwd('');
      } catch (e: any) {
          setPwdError(e.message || "Failed to update password.");
      } finally {
          setPwdLoading(false);
      }
  };

  const handleSaveRestTime = async () => {
      await storageService.updateProfile({ defaultRestTime: restTime });
      refreshUser();
      setModalType(null);
  };

  const handleSaveNotifications = async () => {
      if (notificationsEnabled) {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') {
              alert("Permission denied. Please enable notifications in your browser settings.");
              setNotificationsEnabled(false);
              return;
          }
      }
      await storageService.updateProfile({ 
          notificationsEnabled,
          reminderTime 
      });
      refreshUser();
      setModalType(null);
  };

  const handleExport = () => {
      const data = storageService.exportData();
      navigator.clipboard.writeText(data).then(() => {
          alert("Data copied to clipboard! Save this string to restore your account later.");
      });
  };

  const handleImport = () => {
      if (!importString) return;
      if (window.confirm("This will overwrite your current data. Are you sure?")) {
          const success = storageService.importData(importString);
          if (success) {
              alert("Data restored successfully! App will reload.");
              window.location.reload();
          } else {
              alert("Invalid data string.");
          }
      }
  };

  const closeModal = () => {
      setModalType(null);
      setPwdError('');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div>
         <h1 className="text-2xl font-bold text-white">Settings</h1>
         <p className="text-gray-400 text-sm">Manage your preferences</p>
      </div>

      {/* Profile Card */}
      <div className="bg-card p-6 rounded-3xl border border-neutral-800 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {user.name.charAt(0)}
        </div>
        <div>
            <h2 className="text-lg font-bold text-white">{user.name}</h2>
            <p className="text-gray-400 text-sm">{user.email}</p>
            {user.isPremium && <span className="bg-yellow-500/20 text-yellow-500 text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wide mt-1 inline-block">Premium</span>}
        </div>
      </div>

      {/* Menu */}
      <div className="space-y-1">
        <MenuItem 
            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>} 
            label="Edit Profile" 
            onClick={() => setModalType('profile')}
        />
        <MenuItem 
            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>} 
            label="Change Password" 
            onClick={() => setModalType('password')}
        />
        <MenuItem 
            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>} 
            label={`Diet Plan: ${user.diet}`} 
            onClick={() => setModalType('diet')}
        />
        <MenuItem 
            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>} 
            label="Rest Timer" 
            subLabel={`${user.defaultRestTime}s`}
            onClick={() => setModalType('rest')}
        />
        <MenuItem 
            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>} 
            label="Notifications" 
            subLabel={user.notificationsEnabled ? `On (${user.reminderTime})` : "Off"}
            onClick={() => setModalType('notifications')}
        />
         <MenuItem 
            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>} 
            label="Data Management" 
            subLabel="Backup & Restore"
            onClick={() => setModalType('data')}
        />
      </div>

      {/* Premium Banner */}
      {!user.isPremium && (
          <div 
            onClick={() => navigate(Screen.PREMIUM)}
            className="bg-gradient-to-r from-neutral-700 to-neutral-500 rounded-3xl p-4 flex items-center gap-4 cursor-pointer hover:opacity-90 transition"
          >
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white">
                <CheckCircle />
            </div>
            <div>
                <h3 className="font-bold text-white">Upgrade to Premium</h3>
                <p className="text-gray-200 text-xs">Unlock AI insights, Calendar & More</p>
            </div>
          </div>
      )}

      <button 
        onClick={logout}
        className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-gray-200 transition mt-4"
      >
        Logout
      </button>

      {/* Modals */}
      {modalType && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6">
              <div className="bg-card w-full max-w-sm rounded-3xl p-6 border border-neutral-800 animate-in fade-in zoom-in duration-300">
                  <h3 className="text-xl font-bold mb-4 text-white">
                      {modalType === 'profile' && 'Edit Profile'}
                      {modalType === 'password' && 'Change Password'}
                      {modalType === 'diet' && 'Select Diet'}
                      {modalType === 'notifications' && 'Notifications'}
                      {modalType === 'rest' && 'Default Rest Timer'}
                      {modalType === 'data' && 'Data Management'}
                  </h3>
                  
                  {modalType === 'profile' && (
                      <input 
                        type="text" 
                        value={tempName} 
                        onChange={e => setTempName(e.target.value)} 
                        className="w-full bg-neutral-800 p-3 rounded-xl text-white mb-4 border border-neutral-700 focus:border-blue-500 outline-none" 
                        placeholder="Name" 
                      />
                  )}

                  {modalType === 'password' && (
                      <div className="space-y-3 mb-4">
                          <input 
                            type="password" 
                            value={currentPwd} 
                            onChange={e => setCurrentPwd(e.target.value)} 
                            className="w-full bg-neutral-800 p-3 rounded-xl text-white border border-neutral-700 focus:border-blue-500 outline-none" 
                            placeholder="Current Password" 
                          />
                          <input 
                            type="password" 
                            value={newPwd} 
                            onChange={e => setNewPwd(e.target.value)} 
                            className="w-full bg-neutral-800 p-3 rounded-xl text-white border border-neutral-700 focus:border-blue-500 outline-none" 
                            placeholder="New Password (min 6 chars)" 
                          />
                          <input 
                            type="password" 
                            value={confirmPwd} 
                            onChange={e => setConfirmPwd(e.target.value)} 
                            className="w-full bg-neutral-800 p-3 rounded-xl text-white border border-neutral-700 focus:border-blue-500 outline-none" 
                            placeholder="Confirm New Password" 
                          />
                          {pwdError && <p className="text-red-500 text-xs mt-1 text-center">{pwdError}</p>}
                      </div>
                  )}

                  {modalType === 'diet' && (
                      <div className="grid grid-cols-2 gap-2 mb-4">
                          {Object.values(DietPlan).map(d => (
                              <button 
                                key={d}
                                onClick={() => setTempDiet(d)}
                                className={`p-2 rounded-lg text-xs border ${tempDiet === d ? 'bg-white text-black border-white' : 'bg-transparent text-gray-400 border-neutral-700'}`}
                              >
                                {d}
                              </button>
                          ))}
                      </div>
                  )}

                  {modalType === 'rest' && (
                      <div className="mb-6">
                          <div className="flex justify-between text-white mb-2">
                              <span>30s</span>
                              <span className="font-bold text-blue-500">{restTime}s</span>
                              <span>180s</span>
                          </div>
                          <input 
                            type="range" 
                            min="30" 
                            max="180" 
                            step="10"
                            value={restTime} 
                            onChange={e => setRestTime(Number(e.target.value))} 
                            className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                          />
                          <p className="text-gray-400 text-xs mt-2 text-center">Time between exercises</p>
                      </div>
                  )}

                  {modalType === 'notifications' && (
                      <div className="mb-4 space-y-4">
                          <div className="flex items-center justify-between bg-neutral-900 p-3 rounded-xl">
                              <span className="text-white text-sm">Enable Reminders</span>
                              <button 
                                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                                className={`w-12 h-6 rounded-full relative transition ${notificationsEnabled ? 'bg-blue-600' : 'bg-neutral-600'}`}
                              >
                                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${notificationsEnabled ? 'left-7' : 'left-1'}`}></div>
                              </button>
                          </div>
                          
                          {notificationsEnabled && (
                              <div>
                                  <label className="text-gray-400 text-xs uppercase font-bold mb-2 block">Reminder Time</label>
                                  <input 
                                    type="time" 
                                    value={reminderTime} 
                                    onChange={e => setReminderTime(e.target.value)} 
                                    className="w-full bg-neutral-800 p-3 rounded-xl text-white" 
                                  />
                              </div>
                          )}
                      </div>
                  )}

                  {modalType === 'data' && (
                      <div className="mb-6 space-y-4">
                           <button 
                                onClick={handleExport}
                                className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2"
                           >
                               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                               Export Data to Clipboard
                           </button>
                           <p className="text-[10px] text-gray-500 text-center">Copy this string to save your progress manually.</p>
                           
                           <div className="border-t border-neutral-800 my-4 pt-4">
                                <label className="text-gray-400 text-xs uppercase font-bold mb-2 block">Restore Data</label>
                                <input 
                                    type="text" 
                                    value={importString} 
                                    onChange={e => setImportString(e.target.value)} 
                                    placeholder="Paste backup string here..."
                                    className="w-full bg-neutral-800 p-3 rounded-xl text-white text-xs mb-2" 
                                />
                                <button 
                                    onClick={handleImport}
                                    className="w-full bg-neutral-700 text-white font-bold py-3 rounded-xl"
                                >
                                    Restore from Backup
                                </button>
                           </div>
                      </div>
                  )}

                  <div className="flex gap-2 mt-4">
                      <button 
                        onClick={closeModal} 
                        disabled={pwdLoading}
                        className="flex-1 bg-neutral-800 text-white py-3 rounded-xl hover:bg-neutral-700 transition disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={modalType === 'password' ? handleChangePassword : modalType === 'notifications' ? handleSaveNotifications : modalType === 'rest' ? handleSaveRestTime : modalType === 'data' ? closeModal : handleUpdateProfile} 
                        disabled={pwdLoading}
                        className="flex-1 bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-200 transition disabled:opacity-50 flex items-center justify-center"
                      >
                        {pwdLoading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div> : 'Save'}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Settings;
