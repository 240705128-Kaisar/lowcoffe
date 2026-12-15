import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';

export const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use(async (cfg) => {
  const token = await AsyncStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export function errMsg(e: any): string {
  return e?.response?.data?.message ?? 'Tidak bisa terhubung ke server';
}
