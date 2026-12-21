import React, { useState, useRef } from 'react';
import { CloudUpload, FileUp, Save, Loader, Link, Sparkles } from 'lucide-react';
import { useArsipStore } from '../store/useArsipStore';
import { GAS_API_URL } from '../services/firebase';
import Swal from 'sweetalert2';

export default function InputData() {
    const [mode, setMode] = useState('file');
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isScanningAI, setIsScanningAI] = useState(false); // State Loading AI
    
    const [docCategory, setDocCategory] = useState('FILE');
    const [sifatSurat, setSifatSurat] = useState('Biasa');
    const [noSurat, setNoSurat] = useState('');
    const [halSurat, setHalSurat] = useState('');
    const [ythSurat, setYthSurat] = useState('');
    const [linkUrl, setLinkUrl] = useState('');
    const [linkDriveOpsional, setLinkDriveOpsional] = useState(''); // Fitur Baru
    const [linkName, setLinkName] = useState('');
    
    const fileInputRef = useRef(null);
    const { dataArsip, saveToFirebase, updateToFirebase, showToast } = useArsipStore();

    // Helper: Konversi file ke Base64 dengan Promise agar bisa di-await
    const readFileAsBase64 = (targetFile) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target.result;
                const base64Data = result.includes(',') ? result.split(',')[1] : result;
                resolve(base64Data);
            };
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(targetFile);
        });
    };

    // Helper: Pastikan mimeType selalu valid untuk Google Drive & Gemini
    const getMimeType = (targetFile) => {
        if (targetFile.type) return targetFile.type;
        const name = targetFile.name.toLowerCase();
        if (name.endsWith('.pdf')) return 'application/pdf';
        if (name.endsWith('.doc')) return 'application/msword';
        if (name.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        if (name.endsWith('.xls')) return 'application/vnd.ms-excel';
        if (name.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        if (name.endsWith('.png')) return 'image/png';
        if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg';
        return 'application/octet-stream';
    };

    // ==========================================
    // AUTO-FILL AI KETIKA FILE DIPILIH
    // ==========================================
    const handleFileChange = async (e) => {
        const selected = e.target.files?.[0];
        if (!selected) return;

        setFile(selected);
        setHalSurat(selected.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ")); // Default Name
        
        // Mulai Proses Scan AI secara Real-time
        setIsScanningAI(true);
        try {
            const base64Data = await readFileAsBase64(selected);
            const mimeType = getMimeType(selected);

            const response = await fetch(GAS_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: JSON.stringify({ action: 'scanDirect', fileData: base64Data, mimeType: mimeType })
            });
            const res = await response.json();
            
            if (res.status === 'success' && res.data) {
                // AUTO FILL KE FORMULIR
                if (res.data.noSurat) setNoSurat(res.data.noSurat);
                if (res.data.sifat) setSifatSurat(res.data.sifat);
                if (res.data.hal) setHalSurat(res.data.hal);
                if (res.data.yth) setYthSurat(res.data.yth);
                if (res.data.kategori && res.data.kategori !== "FILE") setDocCategory(res.data.kategori);
                
                showToast('AI Berhasil Mengekstrak Data!', 'success');
            }
        } catch (error) {
            console.log("AI Scan failed", error);
        } finally {
            setIsScanningAI(false);
        }
    };

    const handleSubmit = async () => {
        if (mode === 'file' && !file) return showToast('Pilih berkas terlebih dahulu!', 'error');
        if (mode === 'link' && (!linkName.trim() || !linkUrl.trim())) return showToast('Lengkapi data tautan!', 'error');
        
        let existingFile = null;
        
        // --- CEK FILE GANDA (TIMPA DATA) ---
        if (mode === 'file') {
            existingFile = dataArsip.find(f => f.nama.toLowerCase() === file.name.toLowerCase());
            if (existingFile) {
                const confirm = await Swal.fire({
                    title: 'File Sudah Ada!',
                    html: `Sistem mendeteksi file <b>${file.name}</b> sudah terdaftar.<br/>Ingin <b>mengganti file lama</b> dengan yang baru?`,
                    icon: 'warning', showCancelButton: true, confirmButtonText: 'Ya, Timpa File', cancelButtonText: 'Batal',
                    customClass: { popup: 'rounded-xl', confirmButton: 'bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold', cancelButton: 'bg-slate-200 text-slate-800 px-4 py-2 ml-2 rounded-lg font-bold' }
                });
                if (!confirm.isConfirmed) return; 
            }
        }

        setIsUploading(true);
        try {
            if (mode === 'file') {
                Swal.fire({ 
                    title: 'Sistem Bekerja...', 
                    text: 'Mengunggah ke Google Drive dan mengamankan arsip.', 
                    icon: 'info', 
                    toast: true, 
                    position: 'top', 
                    showConfirmButton: false, 
                    timer: 5000 
                });

                const base64Data = await readFileAsBase64(file);
                const mimeType = getMimeType(file);

                const response = await fetch(GAS_API_URL, {
                    method: 'POST', 
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify({ 
                        action: 'upload', 
                        fileName: file.name, 
                        mimeType: mimeType, 
                        fileData: base64Data 
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP Error: ${response.status}`);
                }

                const res = await response.json();
                
                if (res.status === 'success' && res.id) {
                    const payload = {
                        driveId: res.id, 
                        driveUrl: res.url || '', // URL asli Google Drive tetap tersimpan
                        nama: file.name, 
                        tipe: file.name.split('.').pop().toLowerCase(),
                        url: linkDriveOpsional.trim() || res.url, // Jika ada link opsional, gunakan itu. Jika tidak, gunakan url asli.
                        ukuran: (file.size / 1024 / 1024).toFixed(2) + " MB", 
                        kategori: docCategory, 
                        sifat: sifatSurat, 
                        noSurat: noSurat.trim(), 
                        hal: halSurat.trim(), 
                        yth: ythSurat.trim(),
                        linkAlternatif: linkDriveOpsional.trim() // Menyimpan link opsional sebagai data ekstra
                    };

                    // --- PROSES TIMPA DATA ---
                    if (existingFile && existingFile.id) {
                        if (existingFile.driveId && !String(existingFile.driveId).startsWith('link-')) {
                            fetch(GAS_API_URL, { 
                                method: 'POST', 
                                headers: { 'Content-Type': 'text/plain' },
                                body: JSON.stringify({ action: 'delete', fileId: existingFile.driveId }) 
                            }).catch(e => console.log('Gagal hapus file lama di Drive:', e));
                        }
                        await updateToFirebase(existingFile.id, payload);
                        showToast('File Lama Berhasil Ditimpa & Masuk Google Drive!', 'success');
                    } else {
                        await saveToFirebase(payload);
                        showToast('Arsip Berhasil Masuk Google Drive & Disimpan!', 'success');
                    }
                    resetForm();
                } else {
                    showToast(res.message || 'Gagal mengunggah file ke Google Drive!', 'error');
                }
            } else {
                await saveToFirebase({ 
                    driveId: 'link-' + Date.now(), 
                    nama: linkName.trim().toUpperCase(), 
                    tipe: 'link', 
                    ukuran: 'Akses Web', 
                    url: linkUrl.trim(), 
                    kategori: docCategory, 
                    sifat: sifatSurat, 
                    noSurat: noSurat.trim(),
                    hal: halSurat.trim(), 
                    yth: ythSurat.trim() 
                });
                showToast('Tautan Disimpan!', 'success');
                resetForm();
            }
        } catch (error) { 
            console.error('Upload Error:', error);
            showToast("Gagal terhubung ke Server / Google Drive", 'error'); 
        } finally { 
            setIsUploading(false); 
        }
    };

    const resetForm = () => { 
        setFile(null); 
        if (fileInputRef.current) fileInputRef.current.value = '';
        setNoSurat(''); 
        setHalSurat(''); 
        setYthSurat(''); 
        setLinkUrl(''); 
        setLinkName(''); 
        setLinkDriveOpsional(''); 
        setDocCategory('FILE'); 
        setSifatSurat('Biasa'); 
    };

    return (
        <div className="animate-in slide-in-from-bottom-8 duration-300 relative max-w-4xl mx-auto pb-28 md:pb-8">
            {isUploading && (
                <div className="fixed md:absolute inset-0 z-50 bg-white/90 backdrop-blur-sm rounded-none md:rounded-2xl flex items-center justify-center flex-col shadow-xl">
                    <Loader className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
                    <p className="font-black text-indigo-900 tracking-widest uppercase text-xs text-center px-4">Sinkronisasi Ke Google Drive & Cloud...</p>
                </div>
            )}

            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg"><CloudUpload className="w-6 h-6" /></div>
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Formulir Entri Data</h2>
                    <p className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">Unggah / Tautkan Arsip Baru</p>
                </div>
            </div>
            
            <div className="flex gap-2 mb-6">
                <button type="button" onClick={() => setMode('file')} className={`flex-1 py-3 text-[10px] md:text-xs font-black uppercase tracking-wider rounded-xl transition-all flex justify-center items-center gap-2 border ${mode === 'file' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                    <FileUp className="w-4 h-4" /> Unggah Berkas
                </button>
                <button type="button" onClick={() => setMode('link')} className={`flex-1 py-3 text-[10px] md:text-xs font-black uppercase tracking-wider rounded-xl transition-all flex justify-center items-center gap-2 border ${mode === 'link' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                    <Link className="w-4 h-4" /> Tautan Web
                </button>
            </div>
            
            <div className="elegant-card p-5 md:p-8 relative shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-indigo-50/50">
                
                {/* OVERLAY LOADING AI AUTO-FILL */}
                {isScanningAI && (
                    <div className="absolute inset-0 z-40 bg-white/70 backdrop-blur-sm flex items-center justify-center border-2 border-indigo-200 rounded-2xl">
                        <div className="bg-indigo-900 text-white px-5 md:px-6 py-3 rounded-full flex items-center gap-3 shadow-xl animate-bounce">
                            <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-amber-400 animate-spin" />
                            <span className="text-[10px] md:text-xs font-black tracking-widest uppercase">AI Sedang Membaca & Mengisi Form...</span>
                        </div>
                    </div>
                )}

                {mode === 'file' ? (
                    <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 md:p-12 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer relative group mb-5">
                        <input ref={fileInputRef} type="file" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
                        <div className="w-14 h-14 md:w-16 md:h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-4 group-hover:scale-110 group-hover:bg-indigo-600 transition-all shadow-sm border border-slate-200 group-hover:border-indigo-600">
                            <FileUp className="w-7 h-7 md:w-8 md:h-8 text-slate-400 group-hover:text-white" />
                        </div>
                        <p className="text-xs md:text-sm text-slate-900 font-black px-2 break-all">{file ? file.name : "Ketuk / Seret File Anda Kesini"}</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-4 mb-5">
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Link Tautan Web/Drive</label>
                            <input type="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." className="w-full elegant-input py-3 px-4 text-xs font-bold bg-slate-50" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Nama / Judul Tautan</label>
                            <input type="text" value={linkName} onChange={(e) => {setLinkName(e.target.value); setHalSurat(e.target.value);}} placeholder="Ketik judul..." className="w-full elegant-input py-3 px-4 text-xs font-bold bg-slate-50" />
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Kategori Dokumen</label>
                        <select value={docCategory} onChange={(e) => setDocCategory(e.target.value)} className="w-full elegant-input py-3 px-3 text-xs font-black text-indigo-700 cursor-pointer bg-slate-50">
                            <option value="SURAT MASUK">SURAT MASUK</option>
                            <option value="SURAT KELUAR">SURAT KELUAR</option>
                            <option value="SK">SK (KEPUTUSAN)</option>
                            <option value="SURAT TUGAS">SURAT TUGAS</option>
                            <option value="LAPORAN">LAPORAN</option>
                            <option value="TEMPLATE SURAT">TEMPLATE SURAT</option>
                            <option value="DATA">DATA & DOKUMEN</option>
                            <option value="FILE">FILE UMUM</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Sifat Surat</label>
                        <select value={sifatSurat} onChange={(e) => setSifatSurat(e.target.value)} className="w-full elegant-input py-3 px-3 text-xs font-bold cursor-pointer bg-slate-50">
                            <option value="Biasa">Biasa</option>
                            <option value="Penting">Penting</option>
                            <option value="Rahasia">Rahasia</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Nomor Surat (Opsional)</label>
                        <input type="text" value={noSurat} onChange={(e) => setNoSurat(e.target.value)} placeholder="001/PKH..." className="w-full elegant-input py-3 px-4 text-xs font-bold bg-slate-50" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Asal / Tujuan (Yth)</label>
                        <input type="text" value={ythSurat} onChange={(e) => setYthSurat(e.target.value)} placeholder="Tujuan..." className="w-full elegant-input py-3 px-4 text-xs font-bold bg-slate-50" />
                    </div>

                    {/* FITUR BARU YANG DIMINTA: LINK GOOGLE DRIVE TAMBAHAN SAAT UPLOAD FILE */}
                    {mode === 'file' && (
                        <div className="space-y-1 md:col-span-2">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Link Google Drive Tambahan (Opsional)</label>
                            <input type="url" value={linkDriveOpsional} onChange={(e) => setLinkDriveOpsional(e.target.value)} placeholder="Jika ada, tempel link tambahan disini..." className="w-full elegant-input py-3 px-4 text-xs font-bold bg-indigo-50/30 border-indigo-100 placeholder-indigo-300 focus:border-indigo-400" />
                        </div>
                    )}

                    <div className="space-y-1 md:col-span-2">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Perihal / Ringkasan Isi</label>
                        <textarea value={halSurat} onChange={(e) => setHalSurat(e.target.value)} placeholder="Ketik ringkasan dokumen..." rows="2" className="w-full elegant-input py-2.5 px-4 text-xs font-medium resize-none bg-slate-50"></textarea>
                    </div>
                </div>
                
                {/* TOMBOL SIMPAN: Sticky di mobile agar selalu terlihat, static di desktop */}
                <div className="sticky bottom-4 z-30 mt-5 pt-2 md:static md:mt-5 md:pt-0 bg-white/80 backdrop-blur-md md:bg-transparent rounded-2xl">
                    <button 
                        type="button"
                        onClick={handleSubmit} 
                        disabled={isUploading || isScanningAI} 
                        className="w-full py-3.5 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 active:scale-95 transition-all text-white rounded-xl text-xs font-black tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                    >
                        {isUploading ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {isUploading ? 'MENYIMPAN KE GOOGLE DRIVE...' : 'SIMPAN DATA'}
                    </button>
                </div>
            </div>
        </div>
    );
}
