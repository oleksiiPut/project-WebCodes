import axios from 'axios';
import type { User } from '@/types/user';
const client = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 15000
});

export async function getMe(signal?: AbortSignal) {
  const { data } = await client.get<User>('/auth/me', { signal });
  return data;
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout');
}
