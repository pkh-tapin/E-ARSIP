import React, { useState, useEffect } from 'react';
import { Database, FolderOpen, FileText, Presentation, Table, Image as ImageIcon, Search, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useArsipStore } from '../store/useArsipStore';
import FileCard from '../components/ui/FileCard';

export default function Dashboard({ navigateToSearch }) {
    const { dataArsip, isLoading, activeDashboardTab, setActiveTab } = useArsipStore();
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10); 

    useEffect(() => { setCurrentPage(1); }, [activeDashboardTab, itemsPerPage]);

    const cts = { 'SEMUA': dataArsip.length, 'SURAT MASUK': 0, 'SURAT KELUAR': 0, 'SK': 0, 'SURAT TUGAS': 0, 'LAPORAN': 0, 'TEMPLATE SURAT': 0, 'DATA': 0, 'FILE': 0 };
    dataArsip.forEach(f => {
        let c = (f.kategori || 'FILE').toUpperCase();
        if (cts[c] !== undefined) cts[c]++; else cts['FILE']++;
    });

    const displayData = activeDashboardTab === 'SEMUA' 
        ? dataArsip 
        : dataArsip.filter(f => (f.kategori || 'FILE').toUpperCase() === activeDashboardTab);

    const totalPages = Math.ceil(displayData.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = displayData.slice(indexOfFirstItem, indexOfLastItem);

    const TabBtn = ({ label, count }) => {
        const isActive = activeDashboardTab === label;
        return (
            <button onClick={() => setActiveTab(label)} className={`px-4 md:px-5 py-2.5 rounded-xl min-w-max flex items-center gap-2 font-bold text-[10px] md:text-[11px] uppercase tracking-wider transition-all duration-200 active:scale-95 border ${isActive ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-900'}`}>
                {label} <span className={`px-2 py-0.5 rounded-lg text-[9px] md:text-[10px] font-black ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
            </button>
        );
    };

    const FormatFilter = ({ icon: Icon, label, query }) => (
        <button onClick={() => navigateToSearch(query)} className="elegant-card p-4 flex flex-col items-center justify-center gap-2 group active:scale-95 border-transparent">
            <div className="p-3 rounded-2xl bg-slate-50 text-slate-800 group-hover:bg-slate-900 group-hover:text-white transition-colors duration-200">
                <Icon className="w-6 h-6 md:w-7 md:h-7" />
            </div>
            <span className="text-[9px] md:text-[10px] font-black text-slate-500 tracking-widest uppercase group-hover:text-slate-900">{label}</span>
        </button>
    );

    return (
        <div className="animate-in fade-in duration-300 w-full">
            <div className="elegant-card p-6 md:p-8 mb-6 bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h2 className="text-slate-500 text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                        <Database className="w-4 h-4 text-slate-900" /> Pusat Data Tersinkronisasi
                    </h2>
                    <div className="flex items-end gap-3">
                        <span className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">{dataArsip.length}</span>
                        <div className="mb-2">
                            <span className="text-emerald-700 text-[9px] md:text-[10px] font-bold bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" /> AI AKTIF
                            </span>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-2 w-full md:w-auto">
                    <div className="bg-slate-50 p-3 md:p-4 rounded-2xl text-center border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Masuk</p>
                        <p className="text-xl md:text-2xl font-black text-slate-900">{cts['SURAT MASUK']}</p>
                    </div>
                    <div className="bg-slate-50 p-3 md:p-4 rounded-2xl text-center border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Keluar</p>
                        <p className="text-xl md:text-2xl font-black text-slate-900">{cts['SURAT KELUAR']}</p>
                    </div>
                    <div className="bg-slate-50 p-3 md:p-4 rounded-2xl text-center border border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">SK/Tugas</p>
                        <p className="text-xl md:text-2xl font-black text-slate-900">{cts['SK'] + cts['SURAT TUGAS']}</p>
                    </div>
                </div>
            </div>

            <div className="relative mb-6">
                <input type="text" placeholder="Cari arsip instan..." onKeyDown={(e) => { if(e.key === 'Enter' && e.target.value) navigateToSearch(e.target.value) }} className="w-full h-14 elegant-input px-12 text-sm md:text-base font-bold text-slate-900 placeholder-slate-400 shadow-sm" />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            </div>

            <div className="grid grid-cols-5 gap-3 md:gap-4 mb-6">
                <FormatFilter icon={FileText} label="PDF" query="pdf" />
                <FormatFilter icon={FileText} label="Word" query="doc" />
                <FormatFilter icon={Table} label="Excel" query="xls" />
                <FormatFilter icon={Presentation} label="PPT" query="ppt" />
                <FormatFilter icon={ImageIcon} label="Gambar" query="jpg" />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-4 mb-2 hide-scrollbar">
                {Object.keys(cts).filter(k => cts[k] > 0 || k === 'SEMUA').map(k => <TabBtn key={k} label={k} count={cts[k]} />)}
            </div>

            <div className="flex justify-between items-center mb-4 mt-2 border-b border-slate-200 pb-3">
                <h3 className="text-xs md:text-sm font-black text-slate-900 tracking-widest uppercase">Daftar Arsip</h3>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tampil:</span>
                    <select value={itemsPerPage} onChange={(e) => setItemsPerPage(Number(e.target.value))} className="bg-transparent border border-slate-200 rounded-lg text-slate-900 text-xs font-black outline-none px-2 py-1 cursor-pointer">
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                </div>
            </div>

            <div className="space-y-0 md:grid lg:grid-cols-2 md:gap-5 md:space-y-0 pb-4 w-full">
                {isLoading ? (
                    Array(4).fill(0).map((_, i) => (
                        <div key={i} className="elegant-card p-5 flex items-center animate-pulse w-full mb-4">
                            <div className="w-12 h-12 rounded-xl bg-slate-200 shrink-0"></div>
                            <div className="flex-1 space-y-3 ml-4">
                                <div className="h-4 bg-slate-200 rounded w-3/4"></div><div className="h-3 bg-slate-100 rounded w-1/2"></div>
                            </div>
                        </div>
                    ))
                ) : currentItems.length > 0 ? (
                    currentItems.map(f => <FileCard key={f.id || Math.random()} file={f} />)
                ) : (
                    <div className="col-span-full text-center py-12 elegant-card">
                        <FolderOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                        <p className="text-sm font-bold text-slate-500">Kategori ini masih kosong</p>
                    </div>
                )}
            </div>

            {!isLoading && totalPages > 1 && (
                <div className="elegant-card flex justify-between items-center p-4 md:p-5 mt-2 mb-8">
                    <span className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">
                        {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, displayData.length)} dari {displayData.length}
                    </span>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 md:p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl disabled:opacity-50 transition-colors">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <span className="text-xs md:text-sm font-black text-slate-900 px-3">{currentPage} / {totalPages}</span>
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 md:p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl disabled:opacity-50 transition-colors">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}