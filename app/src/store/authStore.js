import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client, { setAuthToken } from '../api/client';

const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            token: null,
            isLoading: false,
            error: null,

            login: async (email, password) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await client.post('/auth/login', { email, password });
                    const { user, token } = response.data;
                    setAuthToken(token);
                    set({ user, token, isLoading: false });
                } catch (error) {
                    set({ error: error.response?.data?.error || 'Login failed', isLoading: false });
                }
            },

            register: async (name, email, password) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await client.post('/auth/register', { name, email, password });
                    const { user, token } = response.data;
                    setAuthToken(token);
                    set({ user, token, isLoading: false });
                } catch (error) {
                    set({ error: error.response?.data?.error || 'Registration failed', isLoading: false });
                }
            },

            loginWithGoogle: async (idToken) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await client.post('/auth/google', { idToken });
                    const { user, token } = response.data;
                    setAuthToken(token);
                    set({ user, token, isLoading: false });
                } catch (error) {
                    set({ error: error.response?.data?.error || 'Google Login failed', isLoading: false });
                }
            },

            logout: () => {
                setAuthToken(null);
                set({ user: null, token: null });
            }
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);

export default useAuthStore;
