import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Get the local IP address for physical device or emulator testing.
// IMPORTANT: For Android Emulator, use 'http://10.0.2.2:3000'
// For iOS Simulator, 'http://localhost:3000' works.
// For physical devices, you must replace this with your actual local IP address, e.g., 'http://192.168.1.XX:3000'
let baseURL = 'http://172.20.10.2:3000'; // IP local del PC para que la app lo detecte en el teléfono

// if (Platform.OS === 'android') {
//     // 10.0.2.2 is the special alias to your host loopback interface in Android Emulator
//     // Commented out to allow physical device testing
//     // baseURL = 'http://10.0.2.2:3000';
// }

const api = axios.create({
    baseURL: `${baseURL}/api`,
    timeout: 10000,
});

export const TOKEN_KEY = 'taskdayfast_jwt';

export const setToken = async (token: string) => {
    if (Platform.OS === 'web') {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
};

export const getToken = async (): Promise<string | null> => {
    if (Platform.OS === 'web') {
        return localStorage.getItem(TOKEN_KEY);
    } else {
        try {
            return await SecureStore.getItemAsync(TOKEN_KEY);
        } catch (e) {
            console.warn('SecureStore is not available on this platform', e);
            return null;
        }
    }
};

export const removeToken = async () => {
    if (Platform.OS === 'web') {
        localStorage.removeItem(TOKEN_KEY);
    } else {
        try {
            await SecureStore.deleteItemAsync(TOKEN_KEY);
        } catch (e) {
            console.warn('SecureStore deleteItem error', e);
        }
    }
};

// Interceptor to attach JWT token to all requests
api.interceptors.request.use(
    async (config) => {
        try {
            const token = await getToken();
            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error fetching token', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
