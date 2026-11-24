import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const API_BASE_URL = 'https://ecom.manavsewa.tech/api/v1';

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
  profileimage: string;
  shopname?: string;
}

const SESSION_KEY = 'manavSewa.auth.session';
const ONBOARDED_KEY = 'manavSewa.onboarded';

async function readValue(key: string): Promise<string | null> {
  try {
    return Platform.OS === 'web'
      ? globalThis.localStorage?.getItem(key) ?? null
      : await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeValue(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function removeValue(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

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

  if (!response.ok || result?.success === false || !result?.token || !result.user) {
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
  const stored = await readValue(SESSION_KEY);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored) as Partial<AuthSession> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.token !== 'string' || !parsed.token) return null;
    if (!parsed.user || typeof parsed.user !== 'object' || !parsed.user.id) return null;
    return {
      token: parsed.token,
      user: parsed.user,
      customer: parsed.customer ?? undefined,
    };
  } catch {
    return null;
  }
}

export async function saveSession(session: AuthSession): Promise<void> {
  await writeValue(SESSION_KEY, JSON.stringify({
    token: session.token,
    user: session.user,
    customer: session.customer ?? null,
  }));
}

export async function clearStoredSession(): Promise<void> {
  await removeValue(SESSION_KEY);
}

export async function readOnboarded(): Promise<boolean> {
  return (await readValue(ONBOARDED_KEY)) === 'true';
}

export async function saveOnboarded(value: boolean): Promise<void> {
  await writeValue(ONBOARDED_KEY, value ? 'true' : 'false');
}