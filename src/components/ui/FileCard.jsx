import React from 'react';
import { FileText, Table, Presentation, Image as ImageIcon, Archive, Link2, Calendar, FileBadge, Clock } from 'lucide-react';

export default function FileCard({ file }) {
    // KEMBALI KE WARNA-WARNI CERIA & SEGAR
    let Icon = FileText; 
    let color = 'text-slate-500'; 
    let bg = 'bg-slate-100 border-slate-200';
    let label = 'FILE';

    const tipe = String(file.tipe || '').toLowerCase();
    const nama = String(file.nama || '').toLowerCase();
    
    // Warna Ikon Berdasarkan Jenis File
    if (tipe.includes('pdf') || nama.endsWith('.pdf')) { Icon = FileBadge; color = 'text-rose-500'; bg = 'bg-rose-50 border-rose-200'; label = 'PDF'; }
    else if (tipe.includes('doc') || tipe.includes('docx') || nama.endsWith('.doc')) { Icon = FileText; color = 'text-blue-500'; bg = 'bg-blue-50 border-blue-200'; label = 'WORD'; }
    else if (tipe.includes('xls') || tipe.includes('csv') || nama.endsWith('.xls')) { Icon = Table; color = 'text-emerald-500'; bg = 'bg-emerald-50 border-emerald-200'; label = 'EXCEL'; }
    else if (tipe.includes('ppt') || nama.endsWith('.ppt')) { Icon = Presentation; color = 'text-orange-500'; bg = 'bg-orange-50 border-orange-200'; label = 'PPT'; }
    else if (tipe.includes('jpg') || tipe.includes('png') || tipe.includes('jpeg')) { Icon = ImageIcon; color = 'text-purple-500'; bg = 'bg-purple-50 border-purple-200'; label = 'GAMBAR'; }
    else if (tipe.includes('zip') || tipe.includes('rar')) { Icon = Archive; color = 'text-amber-500'; bg = 'bg-amber-50 border-amber-200'; label = 'ARSIP'; }
    else if (tipe.includes('link') || tipe.includes('html')) { Icon = Link2; color = 'text-cyan-500'; bg = 'bg-cyan-50 border-cyan-200'; label = 'TAUTAN'; }

    return (
        <div onClick={() => window.open(file.url, '_blank')} className="elegant-card p-4 md:p-5 flex flex-col md:flex-row items-start cursor-pointer w-full mb-3 md:mb-4 group">
            <div className="flex items-start gap-3 md:gap-4 w-full">
                {/* Ikon Berwarna */}
                <div className={`p-2.5 md:p-3.5 rounded-xl border ${bg} ${color} shrink-0 transition-colors shadow-sm`}>
                    <Icon className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 md:gap-2 mb-1.5">
                        <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${bg} ${color}`}>{label}</span>
                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-600">
                            {file.kategori || 'FILE'}
                        </span>
                    </div>
                    
                    <h3 className="font-black text-xs md:text-base text-slate-800 break-words whitespace-normal leading-snug group-hover:text-indigo-600 transition-colors">
                        {file.nama}
                    </h3>
                    
                    {(file.noSurat || file.hal) && (
                        <div className="mt-2 space-y-0.5 md:space-y-1">
                            {file.noSurat && <p className="text-[10px] md:text-xs font-bold text-slate-700 break-words"><span className="text-slate-400 font-semibold mr-1">No:</span>{file.noSurat}</p>}
                            {file.hal && <p className="text-[10px] md:text-xs text-slate-500 break-words line-clamp-2">{file.hal}</p>}
                        </div>
                    )}

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 pt-2.5 border-t border-slate-100">
                        <div className="flex items-center gap-1 text-[9px] md:text-[11px] font-semibold text-slate-500">
                            <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5 text-orange-400" /> 
                            <span>Tgl: <span className="text-slate-800 font-bold">{file.tanggalSurat || '-'}</span></span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] md:text-[11px] font-semibold text-slate-500">
                            <Clock className="w-3 h-3 md:w-3.5 md:h-3.5 text-blue-400" /> 
                            <span>Up: <span className="text-slate-800 font-bold">{file.tanggal || '-'}</span></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}