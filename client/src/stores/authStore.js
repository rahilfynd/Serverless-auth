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
      pendingOtp: false,
      pendingEmail: null,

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
          
          // Step 1: OTP requested (treat any success without token as OTP step)
          if (response.ok && data.success && !data.access_token) {
            set({ loading: false, pendingOtp: true, pendingEmail: email });
            return { success: true, pendingOtp: true, message: data.message };
          }

          // Fallback: direct login with token (if ever returned)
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
              pendingOtp: false,
              pendingEmail: null,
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

      verifyOtp: async (otp) => {
        const { pendingEmail } = get();
        if (!pendingEmail) {
          return { success: false, message: 'No pending OTP session' };
        }
        set({ loading: true });
        try {
          const response = await fetch('https://asia-south1.workflow.boltic.app/1d9bea84-23d6-4112-9abf-b01782a57cce/users', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: pendingEmail, otp: Number(otp) }),
          });

          const data = await response.json();

          if (response.ok && data.success && data.access_token) {
            Cookies.set('access_token', data.access_token, { expires: 7 });
            Cookies.set('role', data.role, { expires: 7 });
            Cookies.set('email', pendingEmail, { expires: 7 });

            set({
              isAuthenticated: true,
              user: data,
              accessToken: data.access_token,
              role: data.role,
              email: pendingEmail,
              loading: false,
              pendingOtp: false,
              pendingEmail: null,
            });

            return { success: true, data };
          } else {
            set({ loading: false });
            return { success: false, message: data.message || 'Invalid OTP' };
          }
        } catch (error) {
          console.error('Verify OTP error:', error);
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
          pendingOtp: false,
          pendingEmail: null,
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
