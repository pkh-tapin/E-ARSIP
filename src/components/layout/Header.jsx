import React from 'react';
import { Zap } from 'lucide-react';

export default function Header() {
    return (
        <header className="md:hidden px-6 pt-6 pb-4 z-10 shrink-0 bg-white/90 backdrop-blur-md border-b border-indigo-100 shadow-sm">
            <div className="flex justify-between items-center relative z-10">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tighter flex items-center gap-1">
                        E-Arsip <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                    </h1>
                    <p className="text-[9px] text-indigo-500 mt-0.5 font-black uppercase tracking-widest">Dinsos Kab. Tapin</p>
                </div>
            </div>
        </header>
    );
}