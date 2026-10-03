import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const API_BASE_URL = 'https://api.shilomist.com/api/v1';

export type Gender = 'MALE' | 'FEMALE';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  gender: Gender;
  dateOfBirth: string | null;
  avatar: string;
  profileimage: string;
}

export interface AuthCustomerAddress {
  id: string;
  city: string;
  state: string;
  latitude: string;
  longitude: string;
  pincode: string;
  flatnumber: number | string;
  customerid: string | null;
  shopkeeperid: string | null;
}

export interface AuthCustomer {
  id: string;
  createdAt: string;
  userid: string;
  houseaddress: AuthCustomerAddress[];
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  customer?: AuthCustomer;
}

export interface SignupDetails {
  email: string;
  password: string;
  name: string;
  gender: Gender;
  phone: string;
  dateOfBirth?: string;
}

const SESSION_KEY = 'gharkart.auth.session';

async function requestAuth(path: string, body: object): Promise<AuthSession> {
  const response = await fetch(`${API_BASE_URL}/user/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const result = await response.json().catch(() => null) as {
    success?: boolean;
    token?: string;
    user?: AuthUser;
    customer?: AuthCustomer;
    message?: string;
    error?: string;
  } | null;

  if (!response.ok || !result?.success || !result.token || !result.user) {
    throw new Error(result?.message || result?.error || 'Authentication failed. Please try again.');
  }

  return { token: result.token, user: result.user, customer: result.customer };
}

export function signIn(email: string, password: string) {
  return requestAuth('signin', { email, password });
}

export function signUp(details: SignupDetails) {
  return requestAuth('signup', details);
}

export async function readStoredSession(): Promise<AuthSession | null> {
  const stored = Platform.OS === 'web'
    ? globalThis.localStorage?.getItem(SESSION_KEY) ?? null
    : await SecureStore.getItemAsync(SESSION_KEY);
  if (!stored) return null;

  try {
    const session = JSON.parse(stored) as AuthSession;
    return session.token && session.user?.id ? session : null;
  } catch {
    return null;
  }
}

export async function saveSession(session: AuthSession): Promise<void> {
  const value = JSON.stringify({ token: session.token, user: session.user });
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(SESSION_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, value);
}

export async function clearStoredSession(): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}