
import React from 'react';
import { Screen } from '../types';
import { HomeIcon, InsightsIcon, ActiveIcon, WorkoutIcon, SettingsIcon } from './Icons';

interface Props {
  currentScreen: Screen;
  navigate: (screen: Screen) => void;
}

const BottomNav: React.FC<Props> = ({ currentScreen, navigate }) => {
  const NavItem = ({ screen, Icon, label }: { screen: Screen, Icon: any, label: string }) => (
    <button 
        onClick={() => navigate(screen)}
        className="flex flex-col items-center justify-center space-y-1 w-full"
    >
        <div className={`p-1 rounded-full ${currentScreen === screen ? 'bg-neutral-800' : ''}`}>
             <Icon active={currentScreen === screen} />
        </div>
        <span className={`text-[10px] ${currentScreen === screen ? 'text-white font-medium' : 'text-neutral-500'}`}>
            {label}
        </span>
    </button>
  );

  return (
    <div id="tutorial-nav" className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg border-t border-neutral-800 h-20 flex items-center justify-around pb-2 z-50 px-2 max-w-md mx-auto">
      <NavItem screen={Screen.HOME} Icon={HomeIcon} label="Home" />
      <NavItem screen={Screen.INSIGHTS} Icon={InsightsIcon} label="Insights" />
      <NavItem screen={Screen.ACTIVE} Icon={ActiveIcon} label="Active" />
      <NavItem screen={Screen.WORKOUT} Icon={WorkoutIcon} label="Workout" />
      <NavItem screen={Screen.SETTINGS} Icon={SettingsIcon} label="Settings" />
    </div>
  );
};

export default BottomNav;
