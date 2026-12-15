import { Platform } from 'react-native';

// Saat tes di HP, ganti dengan IPv4 laptop (lihat hasil perintah: ipconfig)
const IP_LAPTOP = '192.168.1.10';

export const API_URL =
  Platform.OS === 'web' ? 'http://localhost:3000' : `http://${IP_LAPTOP}:3000`;
