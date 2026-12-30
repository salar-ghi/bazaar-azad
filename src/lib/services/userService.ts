import {
  ApiError,
  addUserAddress,
  deleteUserAddress,
  fetchUserAddresses,
  fetchUserProfile,
  updateUserAddress,
  updateUserProfile,
  type ApiUserAddress,
  type ApiUserProfile,
} from '@/lib/api';
import { clearAuthTokens, getAuthToken } from '@/lib/auth';
import type { User, UserAddress } from '@/store/userStore';

export function normalizePhoneKey(phone?: string | null): string {
  if (!phone) return '';
  const ascii = phone
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\D/g, '');
  if (ascii.startsWith('98') && ascii.length === 12) {
    return `0${ascii.slice(2)}`;
  }
  return ascii;
}

export function getAccountStorageKeys(identity: {
  id?: string | number | null;
  phoneNumber?: string | null;
  username?: string | null;
}): string[] {
  const keys: string[] = [];
  if (identity.id !== undefined && identity.id !== null && String(identity.id).trim() !== '' && String(identity.id) !== '0') {
    keys.push(`id:${String(identity.id).trim()}`);
  }
  const normPhone = normalizePhoneKey(identity.phoneNumber);
  if (normPhone) {
    keys.push(`phone:${normPhone}`);
  }
  const uname = (identity.username ?? '').trim().toLowerCase();
  if (uname && normalizePhoneKey(uname) !== normPhone) {
    keys.push(`username:${uname}`);
  }
  return keys;
}

export function mapApiAddress(raw: ApiUserAddress, fallbackId = 1): UserAddress {
  return {
    id: typeof raw.id === 'number' && raw.id > 0 ? raw.id : fallbackId,
    fullName: (raw.fullName ?? raw.recipientName ?? '').trim(),
    address: (raw.address ?? raw.street ?? '').trim(),
    city: (raw.city ?? '').trim(),
    state: (raw.state ?? raw.province ?? '').trim(),
    zipCode: (raw.zipCode ?? raw.postalCode ?? '').trim(),
    isDefault: Boolean(raw.isDefault ?? raw.isPrimary ?? false),
  };
}

export function toApiAddressPayload(
  userId: string | number,
  address: Omit<UserAddress, 'id'> & { id?: number },
): ApiUserAddress {
  return {
    ...(address.id ? { id: address.id } : {}),
    userId: String(userId),
    fullName: address.fullName,
    recipientName: address.fullName,
    street: address.address,
    address: address.address,
    city: address.city,
    state: address.state,
    province: address.state,
    zipCode: address.zipCode,
    postalCode: address.zipCode,
    country: 'IR',
    isPrimary: address.isDefault,
    isDefault: address.isDefault,
  };
}

export function mapApiProfileFields(raw?: ApiUserProfile | null): Partial<User> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Partial<User> = {};
  const firstName = (raw.firstName ?? raw.name ?? '').trim();
  const lastName = (raw.lastName ?? raw.family ?? '').trim();
  const email = (raw.email ?? '').trim();
  const username = (raw.username ?? raw.userName ?? '').trim();
  const phoneNumber = (raw.phoneNumber ?? raw.phone ?? '').trim();

  if (firstName) result.name = firstName;
  if (lastName) result.lastName = lastName;
  if (email) result.email = email;
  if (username) result.username = username;
  if (phoneNumber) {
    result.phoneNumber = phoneNumber;
    result.phone = phoneNumber;
  }
  if (raw.avatar) result.avatar = raw.avatar;
  if (Array.isArray(raw.addresses)) {
    result.addresses = raw.addresses.map((addr, idx) => mapApiAddress(addr, idx + 1));
  }
  return result;
}

function isUnauthorizedRejection(res: PromiseSettledResult<unknown>): boolean {
  return (
    res.status === 'rejected' &&
    res.reason instanceof ApiError &&
    res.reason.statusCode === 401
  );
}

export async function loadRemoteUserData(
  userId: string | number,
  signal?: AbortSignal,
): Promise<{ profile: Partial<User>; addresses: UserAddress[] | null; unauthorized?: boolean }> {
  if (!getAuthToken()) {
    clearAuthTokens();
    return { profile: {}, addresses: null, unauthorized: true };
  }

  const [profileRes, addressesRes] = await Promise.allSettled([
    fetchUserProfile(userId, signal),
    fetchUserAddresses(userId, signal),
  ]);

  if (isUnauthorizedRejection(profileRes) || isUnauthorizedRejection(addressesRes)) {
    clearAuthTokens();
    return { profile: {}, addresses: null, unauthorized: true };
  }

  const profile =
    profileRes.status === 'fulfilled' ? mapApiProfileFields(profileRes.value) : {};

  let addresses: UserAddress[] | null = null;
  if (addressesRes.status === 'fulfilled') {
    addresses = addressesRes.value.map((a, idx) => mapApiAddress(a, idx + 1));
  } else if (profile.addresses) {
    addresses = profile.addresses;
  }

  return { profile, addresses };
}

export async function syncRemoteUserProfile(
  userId: string | number,
  user: Pick<User, 'name' | 'lastName' | 'email' | 'phoneNumber' | 'username'>,
): Promise<Partial<User> | null> {
  if (!getAuthToken()) return null;
  try {
    const updated = await updateUserProfile(userId, {
      id: userId,
      name: user.name,
      firstName: user.name,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      username: user.username,
    });
    return updated ? mapApiProfileFields(updated) : null;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      clearAuthTokens();
    }
    return null;
  }
}

export async function createRemoteAddress(
  userId: string | number,
  address: Omit<UserAddress, 'id'>,
): Promise<UserAddress | null> {
  if (!getAuthToken()) return null;
  try {
    const created = await addUserAddress(toApiAddressPayload(userId, address));
    return created ? mapApiAddress(created) : null;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      clearAuthTokens();
    }
    return null;
  }
}

export async function editRemoteAddress(
  userId: string | number,
  addressId: number,
  address: UserAddress,
): Promise<boolean> {
  if (!getAuthToken()) return false;
  try {
    await updateUserAddress(addressId, toApiAddressPayload(userId, address));
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      clearAuthTokens();
    }
    return false;
  }
}

export async function removeRemoteAddress(addressId: number): Promise<boolean> {
  if (!getAuthToken()) return false;
  try {
    await deleteUserAddress(addressId);
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      clearAuthTokens();
    }
    return false;
  }
}
