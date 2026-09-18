import { GAS_API_URL } from './firebase';

export const driveApi = {
    scanFile: async (fileId) => {
        const res = await fetch(GAS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ action: 'scanDrive', fileId })
        });
        return res.json();
    },
    deleteFile: async (fileId) => {
        const res = await fetch(GAS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ action: 'delete', fileId })
        });
        return res.json();
    }
};