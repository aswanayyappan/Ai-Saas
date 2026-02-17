import { useAuthStore } from "../store/auth.store";

export const useAuth = () => {
  const store = useAuthStore();
  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    loading: store.isLoading,
    login: store.login,
    signup: store.signup,
    logout: store.logout,
  };
};
