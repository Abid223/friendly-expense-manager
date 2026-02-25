import axios from 'axios';

// Replace with your local IP when testing on mobile (e.g., http://192.168.1.100:5000/api)
// Or create an app/.env file with EXPO_PUBLIC_API_URL=http://your-ip:5000/api
// For Expo Web or Android Emulator, use localhost or 10.0.2.2 as needed
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

const client = axios.create({
    baseURL: API_URL,
});

export const setAuthToken = (token) => {
    if (token) {
        client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete client.defaults.headers.common['Authorization'];
    }
};

export default client;
