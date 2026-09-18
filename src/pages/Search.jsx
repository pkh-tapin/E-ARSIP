import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, SearchX, Filter } from 'lucide-react';
import { useArsipStore } from '../store/useArsipStore';
import FileCard from '../components/ui/FileCard';

export default function Search({ initialQuery = "" }) {
    const { dataArsip, isLoading } = useArsipStore();
    const [query, setQuery] = useState(initialQuery);

    useEffect(() => { setQuery(initialQuery); }, [initialQuery]);

    // Logika Pencarian Cerdas (Smart Search)
    const filteredData = dataArsip.filter(f => {
        if (!query) return true; // Jika kosong, tampilkan semua (atau bisa diset kosong)
        const q = query.toLowerCase();
        return (
            (f.nama && f.nama.toLowerCase().includes(q)) || 
            (f.kategori && f.kategori.toLowerCase().includes(q)) || 
            (f.tipe && f.tipe.toLowerCase().includes(q)) ||
            (f.noSurat && f.noSurat.toLowerCase().includes(q)) ||
            (f.hal && f.hal.toLowerCase().includes(q)) ||
            (f.yth && f.yth.toLowerCase().includes(q)) ||
            (f.sifat && f.sifat.toLowerCase().includes(q))
        );
    });

    return (
        <div className="pt-2 h-full flex flex-col animate-in slide-in-from-right-4 duration-300">
            <div className="relative mb-6 group">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative">
                    <input type="text" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ketik kata kunci, format (pdf, doc), no surat..." className="w-full premium-glass rounded-2xl py-4 pl-14 pr-4 text-base font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    <div className="absolute left-4 top-4 p-1">
                        <SearchIcon className="text-emerald-500 w-6 h-6" />
                    </div>
                </div>
            </div>
            
            <div className="flex items-center justify-between mb-4 px-2">
                <p className="text-xs font-bold text-slate-500 flex items-center gap-2"><Filter className="w-4 h-4"/> Menemukan {filteredData.length} Dokumen</p>
            </div>

            <div className="space-y-0 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 pb-6">
                {!isLoading && filteredData.length === 0 ? (
                    <div className="col-span-full text-center py-16 premium-glass">
                        <SearchX className="w-16 h-16 mx-auto text-slate-300 mb-4 animate-float" />
                        <p className="text-base font-bold text-slate-500">Dokumen tidak ditemukan</p>
                        <p className="text-xs font-medium text-slate-400 mt-2">Coba gunakan kata kunci lain seperti "SK", "Laporan", atau nama KPM.</p>
                    </div>
                ) : (
                    filteredData.map(f => <FileCard key={f.id || Math.random()} file={f} />)
                )}
            </div>
        </div>
    );
}