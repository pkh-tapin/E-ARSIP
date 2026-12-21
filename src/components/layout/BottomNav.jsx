import React from 'react';
import { LayoutDashboard, Search as SearchIcon, Plus, HardDrive, Settings as SettingsIcon } from 'lucide-react';

export default function BottomNav({ currentView, handleNav }) {
    const NavBtn = ({ id, icon: Icon, label, isCenter = false }) => {
        const isActive = currentView === id;
        
        if (isCenter) {
            return (
                <button
                    type="button"
                    onClick={() => handleNav(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className="group relative flex flex-col items-center justify-center w-full h-full active:scale-95 transition-all"
                >
                    <div className="absolute top-[-22px] w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-full flex items-center justify-center shadow-[0_8px_20px_rgba(79,70,229,0.4)] border-4 border-white z-50">
                        <Plus className="w-6 h-6 font-black" />
                    </div>
                    <span className={`text-[9px] font-black tracking-widest mt-auto mb-1.5 uppercase ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>Input</span>
                </button>
            );
        }
        
        return (
            <button
                type="button"
                onClick={() => handleNav(id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex flex-col items-center justify-end h-full w-full pb-1.5 pt-2 gap-1 transition-all duration-200 active:scale-95 border-transparent"
            >
                <div className={`p-1 transition-transform ${isActive ? 'scale-110 -translate-y-0.5 text-indigo-600' : 'text-slate-400'}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[9px] font-black tracking-widest uppercase ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>{label}</span>
            </button>
        );
    };

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-white border-t border-indigo-50 z-50 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_rgba(79,70,229,0.08)]">
            <div className="grid grid-cols-5 h-[70px] relative items-end">
                <NavBtn id="dashboard" icon={LayoutDashboard} label="Beranda" />
                <NavBtn id="search" icon={SearchIcon} label="Cari" />
                <NavBtn id="input" icon={Plus} label="Input" isCenter={true} />
                <NavBtn id="drive" icon={HardDrive} label="Database" />
                <NavBtn id="settings" icon={SettingsIcon} label="Admin" />
            </div>
        </nav>
    );
}
