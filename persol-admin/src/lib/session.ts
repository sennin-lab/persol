import { clearToken, getToken } from './api';

export const isLoggedIn = (): boolean => getToken() !== null;
export const logout = (): void => clearToken();
