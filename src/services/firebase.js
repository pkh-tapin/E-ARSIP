import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyCCWghHoB-YWITU1eWxWhEYODjuPzVgbl4",
    authDomain: "arsip-pkh-tapin.firebaseapp.com",
    databaseURL: "https://arsip-pkh-tapin-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "arsip-pkh-tapin",
    storageBucket: "arsip-pkh-tapin.firebasestorage.app",
    messagingSenderId: "394229382365",
    appId: "1:394229382365:web:4fbd373fb5488d22e02f34"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbynbDyrrPkY6vBkJkryaHItZX1UTsqJQWbHHpHKLRARcVXlSeCf97Xj4wjgdZCL4rrN/exec';
export const DEFAULT_DRIVE_FOLDER = "https://drive.google.com/drive/folders/1UU30WaxtqKg8ZuhbyYUgv3tmrRD2OliO?hl=id";