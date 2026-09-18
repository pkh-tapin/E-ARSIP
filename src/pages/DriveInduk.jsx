import React, { useState, useEffect } from 'react';
import { HardDrive, CloudLightning, RefreshCw, ExternalLink, Calendar, Search, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { useArsipStore } from '../store/useArsipStore';

export default function DriveInduk() {
    const { dataArsip, isLoading, fetchData } = useArsipStore();
    const [filter, setFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => { setCurrentPage(1); }, [filter, itemsPerPage]);

    const displayData = dataArsip.filter(f => 
        (f.nama && f.nama.toLowerCase().includes(filter.toLowerCase())) || 
        (f.noSurat && f.noSurat.toLowerCase().includes(filter.toLowerCase()))
    );

    const totalPages = Math.ceil(displayData.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = displayData.slice(indexOfFirstItem, indexOfLastItem);

    const getDownloadUrl = (url) => {
        if (!url) return '#';
        const match = url.match(/\/d\/(.+?)\//);
        if (match && match[1]) return `https://drive.google.com/uc?export=download&id=${match[1]}`;
        return url; 
    };

    return (
        <div className="animate-in slide-in-from-bottom-4 duration-300 w-full max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-6 md:mb-8">
                <h2 className="text-2xl md:text-3xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
                    <div className="p-2.5 md:p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl md:rounded-2xl shadow-lg shadow-indigo-500/30 text-white">
                        <HardDrive className="w-5 h-5 md:w-7 md:h-7" />
                    </div>
                    Database Induk
                </h2>
                <button onClick={() => fetchData(true)} disabled={isLoading} className="p-2.5 md:p-3 bg-white border border-slate-200 text-indigo-500 hover:text-indigo-700 rounded-xl shadow-sm transition-all active:scale-95">
                    <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${isLoading ? 'animate-spin text-indigo-500' : ''}`} />
                </button>
            </div>
            
            <div className="elegant-card p-4 md:p-5 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-indigo-100">
                <div className="flex items-center gap-3 md:gap-4">
                    <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
                        <CloudLightning className="w-4 h-4 md:w-5 md:h-5 animate-pulse" />
                    </div>
                    <div>
                        <p className="text-xs md:text-sm text-slate-800 font-black tracking-wide">Sinkronisasi Cloud</p>
                        <p className="text-[9px] md:text-[10px] text-indigo-500 font-bold uppercase tracking-widest">{dataArsip.length} Dokumen Total</p>
                    </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shrink-0 h-11 md:h-12">
                        <span className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tampil:</span>
                        <select value={itemsPerPage} onChange={(e) => setItemsPerPage(Number(e.target.value))} className="bg-transparent text-indigo-700 text-xs md:text-sm font-black outline-none cursor-pointer w-full">
                            <option value={10}>10 Baris</option><option value={20}>20 Baris</option><option value={50}>50 Baris</option><option value={displayData.length}>Semua Data</option>
                        </select>
                    </div>
                    <div className="relative w-full lg:w-72 h-11 md:h-12">
                        <input type="text" placeholder="Pencarian Cerdas..." value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full h-full elegant-input px-10 text-xs md:text-sm font-bold text-slate-800" />
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400" />
                    </div>
                </div>
            </div>

            {/* TABEL DATABASE BERWARNA, KECIL, ANTI-TERPOTONG */}
            <div className="elegant-card overflow-hidden w-full mb-6 border-indigo-100 shadow-[0_4px_20px_rgba(79,70,229,0.05)]">
                <div className="overflow-x-auto w-full">
                    <table className="w-full text-left table-fixed min-w-[550px] md:min-w-full border-collapse">
                        <thead>
                            {/* HEADER TABEL GRADASI WARNA */}
                            <tr className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[8px] md:text-[9px] uppercase tracking-widest border-none">
                                <th className="p-4 md:p-5 font-black w-12 md:w-16 text-center rounded-tl-xl">No</th>
                                <th className="p-4 md:p-5 font-black w-1/2">Detail Dokumen</th>
                                <th className="p-4 md:p-5 font-black text-center w-28 md:w-32 hidden lg:table-cell">Kategori</th>
                                <th className="p-4 md:p-5 font-black text-center w-32 md:w-48 rounded-tr-xl">Tindakan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentItems.map((file, index) => (
                                <tr key={file.id || index} className="border-b border-indigo-50 hover:bg-indigo-50/30 transition-colors group">
                                    <td className="p-4 md:p-5 text-center font-black text-indigo-400 text-[10px] md:text-xs align-top pt-5 md:pt-6">
                                        {indexOfFirstItem + index + 1}
                                    </td>
                                    
                                    <td className="p-4 md:p-5 align-top pt-5 text-left">
                                        <div className="font-black text-[10px] md:text-xs text-slate-800 break-words whitespace-normal leading-snug pr-2">{file.hal || file.nama}</div>
                                        <div className="flex flex-col md:flex-row gap-1.5 md:gap-3 mt-1.5 text-[8px] md:text-[9px] font-bold text-slate-500">
                                            {file.noSurat && <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm w-max text-orange-600">No: {file.noSurat}</span>}
                                            <span className="flex items-center mt-0.5"><Calendar className="w-2.5 h-2.5 md:w-3 md:h-3 mr-1 text-blue-400" /> {file.tanggalSurat || file.tanggal}</span>
                                        </div>
                                    </td>
                                    
                                    <td className="p-4 md:p-5 hidden lg:table-cell align-top text-center pt-5">
                                        <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1.5 rounded text-[8px] md:text-[9px] font-black uppercase tracking-widest border border-indigo-100">{file.kategori || 'FILE'}</span>
                                    </td>
                                    
                                    <td className="p-4 md:p-5 text-center align-top pt-4 md:pt-5">
                                        <div className="flex flex-col md:flex-row justify-center gap-1.5 md:gap-2">
                                            {/* Tombol Berwarna Cerah */}
                                            <button onClick={() => window.open(file.url, '_blank')} className="w-full md:w-auto px-2 py-1.5 md:px-3 md:py-2 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white rounded-lg shadow-sm text-[9px] md:text-[10px] font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 uppercase tracking-wider">
                                                <ExternalLink className="w-3 h-3 md:w-3.5 md:h-3.5" /> <span className="hidden md:inline">Buka</span>
                                            </button>
                                            <button onClick={() => window.open(getDownloadUrl(file.url), '_blank')} className="w-full md:w-auto px-2 py-1.5 md:px-3 md:py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-lg shadow-sm text-[9px] md:text-[10px] font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 uppercase tracking-wider">
                                                <Download className="w-3 h-3 md:w-3.5 md:h-3.5" /> <span className="hidden md:inline">Unduh</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {currentItems.length === 0 && (
                                <tr><td colSpan="4" className="p-8 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">Kosong.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {totalPages > 1 && (
                <div className="elegant-card flex justify-between items-center p-3.5 md:p-4 mb-8 border-indigo-50">
                    <span className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        Data {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, displayData.length)} dari {displayData.length}
                    </span>
                    <div className="flex items-center gap-1.5 md:gap-2">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 md:p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg disabled:opacity-50 transition-colors">
                            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                        <span className="text-[10px] md:text-xs font-black text-indigo-700 px-2 md:px-3">Hal {currentPage} / {totalPages}</span>
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 md:p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg disabled:opacity-50 transition-colors">
                            <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}