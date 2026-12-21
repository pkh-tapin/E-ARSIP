import React, { useState } from 'react';
import { Settings as SettingsIcon, Edit, Trash2, X, Save, AlertCircle, ExternalLink } from 'lucide-react';
import { useArsipStore } from '../store/useArsipStore';
import { GAS_API_URL } from '../services/firebase';
import Swal from 'sweetalert2';

export default function Settings() {
    const { dataArsip, updateToFirebase, deleteFromFirebase, showToast } = useArsipStore();
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [originalName, setOriginalName] = useState('');

    const firebaseDataOnly = dataArsip.filter(f => f.id || f.docId || f.driveId);

    const resolveDocKey = (item) => item?.docId || item?.id || item?.driveId;

    const handleEdit = (file) => {
        const key = resolveDocKey(file);
        setEditingId(key);
        setEditForm({ ...file, id: key });
        setOriginalName(file.nama || '');
    };

    const handleSaveEdit = async () => {
        if (!editingId) return;
        const trimmedName = (editForm.nama || '').trim();
        if (!trimmedName) {
            showToast?.('Nama dokumen tidak boleh kosong!', 'error');
            return;
        }

        const targetId = editingId;
        const payload = {
            ...editForm,
            id: targetId,
            nama: trimmedName,
            updatedAt: new Date().toISOString()
        };

        const isDriveFile =
            payload.driveId &&
            !String(payload.driveId).startsWith('link-') &&
            trimmedName !== (originalName || '').trim();

        try {
            await updateToFirebase(targetId, payload);

            if (isDriveFile && GAS_API_URL) {
                fetch(GAS_API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify({
                        action: 'rename',
                        fileId: payload.driveId,
                        newName: trimmedName
                    })
                })
                    .then(r => r.json())
                    .then(async (res) => {
                        if (res?.status === 'success' && res.url) {
                            await updateToFirebase(targetId, {
                                nama: res.nama || trimmedName,
                                driveUrl: res.url,
                                url: payload.linkAlternatif || res.url
                            });
                        }
                    })
                    .catch(err => console.warn('Rename Drive gagal:', err));
            }

            setEditingId(null);
            setOriginalName('');
            showToast?.('Perubahan berhasil disimpan!', 'success');
        } catch (err) {
            console.error('Gagal menyimpan edit:', err);
            Swal.fire({
                title: 'Gagal Menyimpan',
                text: err?.message || 'Periksa koneksi atau aturan Firebase.',
                icon: 'error'
            });
        }
    };

    // --- HAPUS 2 LANGKAH (VERIFIKASI KETAT) ---
    const handleDelete = (file) => {
        const key = resolveDocKey(file);
        Swal.fire({
            title: 'Langkah 1: Konfirmasi',
            html: `Hapus <b>${file.nama}</b> dari sistem?`,
            icon: 'warning', showCancelButton: true, confirmButtonText: 'Lanjut', cancelButtonText: 'Batal',
            customClass: { popup: 'rounded-2xl', confirmButton: 'bg-slate-900 text-white px-4 py-2 rounded-lg font-bold', cancelButton: 'bg-slate-100 text-slate-700 px-4 py-2 ml-2 rounded-lg font-bold' }
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Langkah 2: Hapus Fisik',
                    html: '<span class="text-sm">Peringatan! Data akan <b>dihapus dari Google Drive & Database</b>.<br/><br/>Ketik <b>HAPUS</b> untuk verifikasi akhir.</span>',
                    input: 'text',
                    inputValidator: (value) => { if (value !== 'HAPUS') return 'Ketik HAPUS (Huruf Besar)' },
                    showCancelButton: true, confirmButtonText: 'Eksekusi', cancelButtonText: 'Batal',
                    customClass: { popup: 'rounded-2xl border-2 border-red-100', confirmButton: 'bg-red-500 text-white px-4 py-2 rounded-lg font-bold', cancelButton: 'bg-slate-100 text-slate-700 px-4 py-2 ml-2 rounded-lg font-bold' }
                }).then((res2) => {
                    if (res2.isConfirmed) {
                        deleteFromFirebase(key, file.driveId || key);
                    }
                });
            }
        });
    };

    return (
        <div className="w-full max-w-6xl mx-auto pb-28 md:pb-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-slate-900 text-white rounded-xl shadow-lg"><SettingsIcon className="w-6 h-6" /></div>
                <div>
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Manajemen Data Mutlak</h2>
                    <p className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">Edit atau Hapus Data Arsip</p>
                </div>
            </div>

            {editingId ? (
                <div className="elegant-card p-5 md:p-6 bg-slate-50/50">
                    <div className="flex justify-between items-center mb-5 border-b border-slate-200 pb-4">
                        <h3 className="font-black text-sm text-slate-800 uppercase tracking-widest">Formulir Edit Mutlak</h3>
                        <button type="button" onClick={() => setEditingId(null)} className="p-1.5 bg-white text-slate-500 rounded-lg hover:text-red-500 border border-slate-200 shadow-sm"><X className="w-4 h-4"/></button>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Nama Dokumen</label>
                            <input type="text" value={editForm.nama || ''} onChange={e => setEditForm({...editForm, nama: e.target.value})} className="w-full elegant-input py-2.5 px-3 text-xs font-bold" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Kategori</label>
                            <select value={editForm.kategori || 'FILE'} onChange={e => setEditForm({...editForm, kategori: e.target.value})} className="w-full elegant-input py-2.5 px-3 text-xs font-black text-emerald-700 cursor-pointer">
                                <option value="SURAT MASUK">SURAT MASUK</option><option value="SURAT KELUAR">SURAT KELUAR</option><option value="SK">SK (KEPUTUSAN)</option><option value="SURAT TUGAS">SURAT TUGAS</option><option value="LAPORAN">LAPORAN</option><option value="TEMPLATE SURAT">TEMPLATE SURAT</option><option value="DATA">DATA & DOKUMEN</option><option value="FILE">FILE UMUM</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">No Surat</label>
                            <input type="text" value={editForm.noSurat || ''} onChange={e => setEditForm({...editForm, noSurat: e.target.value})} className="w-full elegant-input py-2.5 px-3 text-xs font-bold" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Sifat</label>
                            <select value={editForm.sifat || 'Biasa'} onChange={e => setEditForm({...editForm, sifat: e.target.value})} className="w-full elegant-input py-2.5 px-3 text-xs font-bold cursor-pointer">
                                <option value="Biasa">Biasa</option><option value="Penting">Penting</option><option value="Rahasia">Rahasia</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="mt-5 flex justify-end gap-2 pt-4 border-t border-slate-200">
                        <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-wider">Batal</button>
                        <button type="button" onClick={handleSaveEdit} className="px-5 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-2 shadow-sm"><Save className="w-3.5 h-3.5"/> Simpan</button>
                    </div>
                </div>
            ) : (
                <div className="elegant-card overflow-hidden w-full">
                    <div className="bg-orange-50 border-b border-orange-100 p-3 md:p-4 flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <p className="text-[9px] md:text-[10px] text-orange-800 font-bold leading-relaxed uppercase tracking-wide">Peringatan: Aksi penghapusan di sini bersifat permanen dan akan melenyapkan file fisik dari server Google Drive Anda.</p>
                    </div>
                    
                    <div className="overflow-x-auto w-full">
                        <table className="w-full text-left table-fixed min-w-[500px] md:min-w-full">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-black uppercase text-[8px] md:text-[9px] tracking-widest">
                                    <th className="p-4 md:p-5 w-1/2">Informasi Dokumen</th>
                                    <th className="p-4 md:p-5 w-24 md:w-32 text-center">Kategori</th>
                                    <th className="p-4 md:p-5 w-20 md:w-28 text-center hidden md:table-cell">Tanggal</th>
                                    <th className="p-4 md:p-5 w-28 md:w-36 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {firebaseDataOnly.map((file, idx) => {
                                    const rowKey = resolveDocKey(file) || idx;
                                    return (
                                        <tr key={rowKey} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4 md:p-5 align-top pt-5">
                                                <div className="font-black text-slate-900 text-[10px] md:text-[11px] break-words whitespace-normal leading-snug">{file.nama}</div>
                                            </td>
                                            <td className="p-4 md:p-5 align-top text-center pt-5">
                                                <span className="bg-slate-100 text-slate-600 px-2 py-1.5 rounded text-[8px] md:text-[9px] font-black uppercase tracking-widest border border-slate-200">{file.kategori || 'FILE'}</span>
                                            </td>
                                            <td className="p-4 md:p-5 text-slate-500 text-[9px] md:text-[10px] font-bold align-top text-center hidden md:table-cell pt-5">{file.tanggal}</td>
                                            <td className="p-4 md:p-5 text-center align-top pt-4 md:pt-4">
                                                <div className="flex justify-center gap-1.5 md:gap-2">
                                                    {(file.driveUrl || file.url) && (
                                                        <a
                                                            href={file.driveUrl || file.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title="Buka File (Tanpa Loading)"
                                                            className="p-2 bg-white text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors border border-slate-200 shadow-sm"
                                                        >
                                                            <ExternalLink className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                                        </a>
                                                    )}
                                                    <button type="button" onClick={() => handleEdit(file)} className="p-2 bg-white text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-colors border border-slate-200 shadow-sm"><Edit className="w-3.5 h-3.5 md:w-4 md:h-4" /></button>
                                                    <button type="button" onClick={() => handleDelete(file)} className="p-2 bg-white text-rose-600 hover:bg-rose-600 hover:text-white rounded-lg transition-colors border border-slate-200 shadow-sm"><Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
