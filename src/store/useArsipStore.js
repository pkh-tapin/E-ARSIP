import { create } from 'zustand';
import { ref, onValue, push, update, remove, serverTimestamp } from 'firebase/database';
import { db, GAS_API_URL } from '../services/firebase';
import Swal from 'sweetalert2';

export const useArsipStore = create((set, get) => ({
    dataArsip: [],
    firebaseData: [],
    gasData: [],
    isLoading: true,
    activeDashboardTab: 'SEMUA',
    syncQueue: [],
    isSyncing: false,

    setActiveTab: (tab) => set({ activeDashboardTab: tab }),

    showToast: (msg, type = 'success') => {
        Swal.fire({ title: type === 'success' ? 'Berhasil' : 'Informasi', text: msg, icon: type, toast: true, position: 'top', showConfirmButton: false, timer: 3000, customClass: { popup: 'rounded-xl shadow-lg' } });
    },

    saveToFirebase: async (payload) => {
        try {
            const safePayload = { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
            Object.keys(safePayload).forEach(key => { if (!safePayload[key] || safePayload[key] === "undefined") safePayload[key] = ''; });
            await push(ref(db, "arsip"), safePayload);
        } catch (e) { console.error(e); }
    },

    updateToFirebase: async (id, payload) => {
        try {
            await update(ref(db, `arsip/${id}`), { ...payload, updatedAt: serverTimestamp() });
            get().showToast('Pembaruan data mutlak tersimpan!', 'success');
        } catch (e) { get().showToast('Gagal memperbarui', 'error'); }
    },

    // --- LOGIKA HAPUS FISIK ---
    deleteFromFirebase: async (id, driveId) => {
        try {
            await remove(ref(db, `arsip/${id}`));
            if (driveId && !driveId.includes('link-')) {
                // Tembak API Apps Script untuk hapus file di Drive
                fetch(GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'delete', fileId: driveId }) }).catch(e => console.log(e));
            }
            get().showToast('Data & File Fisik Dihapus', 'success');
        } catch (e) { get().showToast('Gagal menghapus arsip', 'error'); }
    },

    updateMergedData: () => {
        const { firebaseData, gasData, syncQueue, isSyncing } = get();
        const mergedMap = new Map();
        const scannedDriveIds = new Set(); 
        
        firebaseData.forEach(item => { 
            mergedMap.set(item.nama, item); 
            if(item.driveId) scannedDriveIds.add(item.driveId); 
        });
        
        const newQueue = [...syncQueue];
        gasData.forEach(item => {
            if(!mergedMap.has(item.nama) && !scannedDriveIds.has(item.id)) {
                let cat = 'FILE';
                const lN = item.nama.toLowerCase();
                if (lN.includes('sk') || lN.includes('keputusan')) cat = 'SK';
                else if (lN.includes('tugas')) cat = 'SURAT TUGAS';
                item.kategori = cat;
                mergedMap.set(item.nama, item); 
                if(!newQueue.find(q => q.id === item.id)) newQueue.push(item);
            }
        });
        
        const sortedData = Array.from(mergedMap.values()).sort((a, b) => {
            const tA = a.createdAt ? (typeof a.createdAt === 'number' ? a.createdAt : 0) : (Date.parse(a.tanggal) || 0);
            const tB = b.createdAt ? (typeof b.createdAt === 'number' ? b.createdAt : 0) : (Date.parse(b.tanggal) || 0);
            return tB - tA;
        });

        set({ dataArsip: sortedData, syncQueue: newQueue });
        if (newQueue.length > 0 && !isSyncing) get().runBackgroundSync();
    },

    runBackgroundSync: async () => {
        set({ isSyncing: true });
        while (get().syncQueue.length > 0) {
            const file = get().syncQueue[0];
            let finalData = { ...file }; 
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 20000); 
                const response = await fetch(GAS_API_URL, { method: 'POST', headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: 'scanDrive', fileId: file.id || file.driveId }), signal: controller.signal });
                clearTimeout(timeoutId);
                if (response.ok) {
                    const res = await response.json();
                    if(res.status === 'success' && res.data) {
                        finalData.noSurat = res.data.noSurat || ''; finalData.sifat = res.data.sifat || 'Biasa'; finalData.hal = res.data.hal || ''; finalData.tanggalSurat = res.data.tanggalSurat || file.tanggal; finalData.kategori = res.data.kategori || file.kategori;
                    }
                }
            } catch (e) {}
            finalData.hal = finalData.hal || file.nama.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
            
            // Simpan hasil scan AI
            await get().saveToFirebase(finalData);
            set(state => ({ syncQueue: state.syncQueue.slice(1) }));
            await new Promise(r => setTimeout(r, 1000));
        }
        set({ isSyncing: false });
    },

    fetchData: (forceFetchDrive = false) => {
        onValue(ref(db, 'arsip'), (snapshot) => {
            let tempArr = [];
            snapshot.forEach((child) => tempArr.push({ id: child.key, ...child.val() }));
            set({ firebaseData: tempArr, isLoading: false });
            get().updateMergedData();
        });
        if (forceFetchDrive || !get().gasData.length) {
            set({ isLoading: forceFetchDrive });
            fetch(GAS_API_URL).then(res => res.json()).then(res => {
                if(Array.isArray(res)) set({ gasData: res });
                get().updateMergedData();
                set({ isLoading: false });
            }).catch(e => set({ isLoading: false }));
        }
    }
}));