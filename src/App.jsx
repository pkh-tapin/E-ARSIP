import React, { useEffect, useState } from 'react';
import { Zap, LayoutDashboard, Search as SearchIcon, Plus, HardDrive, Settings as SettingsIcon } from 'lucide-react';
import Swal from 'sweetalert2';
import Dashboard from './pages/Dashboard';
import InputData from './pages/InputData';
import Search from './pages/Search';
import DriveInduk from './pages/DriveInduk';
import Settings from './pages/Settings';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import { useArsipStore } from './store/useArsipStore';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [searchParams, setSearchParams] = useState('');
  const { fetchData } = useArsipStore();

  useEffect(() => { fetchData(); }, []);

  const navigateToSearch = (query) => {
    setSearchParams(query);
    setCurrentView('search');
  };

  const handleNav = (view) => {
    if (view === 'settings') {
      Swal.fire({
        title: 'Sistem Kredensial', input: 'password', inputPlaceholder: 'Ketik sandi...',
        customClass: { popup: 'rounded-2xl', confirmButton: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 ml-2 rounded-xl shadow-lg', cancelButton: 'bg-slate-100 text-slate-600 rounded-xl px-6 py-2 font-bold' },
        showCancelButton: true, cancelButtonText: 'Batal', confirmButtonText: 'Otorisasi'
      }).then((result) => {
        if (result.value === 'admin123') setCurrentView('settings');
        else if (result.value) useArsipStore.getState().showToast("⚠️ Otorisasi Ditolak", "error");
      });
      return;
    }
    if (view === 'search') setSearchParams('');
    setCurrentView(view);
  };

  const NavButton = ({ id, icon: Icon, label, isCenter = false }) => {
    const isActive = currentView === id;
    if (isCenter) {
      return (
        <button onClick={() => handleNav(id)} className="group relative flex flex-col items-center justify-center w-full h-full md:w-auto md:h-auto md:mx-6 md:my-4 active:scale-95 transition-all">
           <div className={`hidden md:flex w-full p-4 rounded-2xl items-center gap-4 transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] scale-105' : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg shadow-md'}`}>
              <Plus className="w-5 h-5" />
              <span className="font-extrabold text-sm tracking-widest uppercase">Entri Data</span>
           </div>
        </button>
      );
    }
    return (
      <button onClick={() => handleNav(id)} className={`flex flex-col items-center justify-end h-full w-full pb-1.5 pt-2 md:flex-row md:justify-start md:h-auto md:w-auto md:mx-6 md:px-4 md:py-3.5 md:rounded-2xl gap-1 md:gap-4 transition-all duration-200 active:scale-95 ${isActive ? 'md:bg-indigo-50 md:shadow-sm text-indigo-700 border md:border-indigo-100 border-transparent' : 'text-slate-400 hover:text-indigo-600 md:hover:bg-slate-50 border-transparent'}`}>
        <div className={`p-1 md:p-0 transition-transform ${isActive ? 'md:scale-110 -translate-y-0.5 md:translate-y-0 text-indigo-600' : ''}`}>
          <Icon className="w-5 h-5 md:w-[22px] md:h-[22px]" />
        </div>
        <span className={`text-[9px] md:text-[11px] font-black tracking-widest uppercase ${isActive ? 'text-indigo-700' : ''}`}>{label}</span>
      </button>
    );
  };

  return (
    <div className="h-[100dvh] flex flex-col md:flex-row overflow-hidden font-sans text-slate-800 bg-slate-50/50">
      
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex flex-col w-72 bg-white/80 backdrop-blur-xl border-r border-indigo-50 z-20 shadow-[10px_0_30px_rgba(0,0,0,0.02)]">
        <div className="p-8 border-b border-indigo-50">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tighter flex items-center gap-1.5">
            E-Arsip <Zap className="w-6 h-6 text-amber-400 fill-amber-400" />
          </h1>
          <p className="text-[10px] text-indigo-400 mt-2 font-black tracking-widest uppercase">Dinsos Kab. Tapin</p>
        </div>
        <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-1">
          <NavButton id="dashboard" icon={LayoutDashboard} label="Beranda" />
          <NavButton id="search" icon={SearchIcon} label="Pencarian" />
          <NavButton id="input" icon={Plus} label="Entri Data" isCenter={true} />
          <NavButton id="drive" icon={HardDrive} label="Database" />
        </div>
        <div className="p-6 border-t border-indigo-50 bg-indigo-50/30">
          <NavButton id="settings" icon={SettingsIcon} label="Sistem Admin" />
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="flex-1 relative flex flex-col h-full overflow-hidden">
        
        {/* Menggunakan Komponen Header (Mobile) */}
        <Header />

        <main className="flex-1 overflow-y-auto px-4 md:px-10 py-6 md:py-10 pb-safe-nav md:pb-10 scroll-smooth relative z-10 w-full">
          <div className="max-w-7xl mx-auto h-full w-full">
            {currentView === 'dashboard' && <Dashboard navigateToSearch={navigateToSearch} />}
            {currentView === 'search' && <Search initialQuery={searchParams} />}
            {currentView === 'input' && <InputData />}
            {currentView === 'drive' && <DriveInduk />}
            {currentView === 'settings' && <Settings />}
          </div>
        </main>

        {/* Menggunakan Komponen BottomNav (Mobile) */}
        <BottomNav currentView={currentView} handleNav={handleNav} />
      </div>
    </div>
  );
}