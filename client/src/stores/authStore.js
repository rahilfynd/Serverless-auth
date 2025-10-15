import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      isAuthenticated: false,
      user: null,
      accessToken: null,
      role: null,
      email: null,
      loading: false,

      // Actions
      login: async (email, password) => {
        set({ loading: true });
        try {
          const response = await fetch('https://asia-south1.workflow.boltic.app/1d9bea84-23d6-4112-9abf-b01782a57cce/users', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

          if (response.ok && data.access_token) {
            // Set cookies
            Cookies.set('access_token', data.access_token, { expires: 7 });
            Cookies.set('role', data.role, { expires: 7 });
            Cookies.set('email', email, { expires: 7 });

            set({
              isAuthenticated: true,
              user: data,
              accessToken: data.access_token,
              role: data.role,
              email: email,
              loading: false,
            });

            return { success: true, data };
          } else {
            set({ loading: false });
            return { success: false, message: data.message || 'Login failed' };
          }
        } catch (error) {
          console.error('Login error:', error);
          set({ loading: false });
          return { success: false, message: 'Network error occurred' };
        }
      },

      logout: () => {
        // Clear cookies first
        Cookies.remove('access_token');
        Cookies.remove('role');
        Cookies.remove('email');

        // Clear localStorage (Zustand persist)
        localStorage.removeItem('auth-storage');

        // Reset state
        set({
          isAuthenticated: false,
          user: null,
          accessToken: null,
          role: null,
          email: null,
          loading: false,
        });
      },

      initializeAuth: () => {
        const accessToken = Cookies.get('access_token');
        const role = Cookies.get('role');
        const email = Cookies.get('email');

        if (accessToken && role && email) {
          set({
            isAuthenticated: true,
            accessToken,
            role,
            email,
            user: { access_token: accessToken, role, email },
          });
        } else {
          // Clear any partial state if cookies are missing
          set({
            isAuthenticated: false,
            user: null,
            accessToken: null,
            role: null,
            email: null,
            loading: false,
          });
        }
      },

      getAuthHeaders: () => {
        const { accessToken, email } = get();
        return {
          'Content-Type': 'application/json',
          'access_token': accessToken,
          'email': email,
        };
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
        role: state.role,
        email: state.email,
      }),
    }
  )
);

export default useAuthStore;
