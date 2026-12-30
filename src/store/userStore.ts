import { migrateBrandedStorageKey } from '@/lib/branded-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  apiLogin,
  apiSignup,
  clearAuthTokens,
  decodeJwtPayload,
  getAuthToken,
  setAuthTokens,
  type LoginResponse,
} from '@/lib/auth';
import {
  createRemoteAddress,
  editRemoteAddress,
  getAccountStorageKeys,
  loadRemoteUserData,
  removeRemoteAddress,
  syncRemoteUserProfile,
} from '@/lib/services/userService';

export interface UserAddress {
  id: number;
  fullName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

export interface UserOrder {
  id: string;
  orderDate: string;
  items: {
    id: number;
    productId: number;
    name: string;
    image: string;
    price: number;
    quantity: number;
  }[];
  totalPrice: number;
  status:
    | 'pending'
    | 'processing'
    | 'shipped'
    | 'delivered'
    | 'cancelled'
    | 'PendingPayment'
    | 'PaymentFailed'
    | 'Completed'
    | (string & {});
  paymentMethod?: string;
  refId?: string;
  paymentUrl?: string;
  authority?: string;
  expiresAt?: string;
}

export interface User {
  id: string | number;
  username: string;
  phoneNumber: string;
  name?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  addresses: UserAddress[];
  orders: UserOrder[];
}

export interface SavedUserProfile {
  id?: string | number;
  username?: string;
  phoneNumber?: string;
  name?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  addresses: UserAddress[];
}

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydratingProfile: boolean;
  profileHydratedForUserId: string | null;
  savedProfiles: Record<string, SavedUserProfile>;
  login: (phoneNumber: string, password: string) => Promise<void>;
  signup: (username: string, phoneNumber: string, password: string) => Promise<void>;
  logout: () => void;
  hydrateProfile: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  updateAddress: (addressId: number, address: Partial<UserAddress>) => void;
  removeAddress: (addressId: number) => void;
}

function parseJwtPayload(token: string): Record<string, unknown> {
  return decodeJwtPayload(token) ?? {};
}

function pickString(...candidates: unknown[]): string {
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim() !== '') {
      return val.trim();
    }
  }
  return '';
}

function buildUserFromToken(
  token: string,
  fallback: Partial<User>,
  loginData?: LoginResponse['data'],
): User {
  const claims = parseJwtPayload(token);
  const payloadUser = loginData?.user;

  const id =
    payloadUser?.id ??
    loginData?.id ??
    claims.sub ??
    claims.nameid ??
    claims.userId ??
    claims.uid ??
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

  const phoneNumber = pickString(
    payloadUser?.phoneNumber,
    loginData?.phoneNumber,
    claims.phone_number,
    claims.phoneNumber,
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/mobilephone'],
    fallback.phoneNumber,
  );

  const username = pickString(
    payloadUser?.username,
    loginData?.username,
    claims.unique_name,
    claims.username,
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
    fallback.username,
    phoneNumber,
  );

  const firstName = pickString(
    payloadUser?.firstName,
    payloadUser?.name,
    loginData?.firstName,
    loginData?.name,
    claims.given_name,
    claims.firstName,
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname'],
    fallback.name,
  );

  const lastName = pickString(
    payloadUser?.lastName,
    loginData?.lastName,
    claims.family_name,
    claims.lastName,
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname'],
    fallback.lastName,
  );

  const email = pickString(
    payloadUser?.email,
    loginData?.email,
    claims.email,
    claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
    fallback.email,
  );

  return buildDefaultUser({
    ...fallback,
    id: id == null ? fallback.id : String(id),
    username,
    phoneNumber,
    phone: phoneNumber || fallback.phone,
    name: firstName,
    lastName,
    email,
    avatar: payloadUser?.avatar ?? fallback.avatar,
  });
}

function buildDefaultUser(overrides: Partial<User>): User {
  return {
    id: overrides.id ?? 0,
    username: overrides.username ?? '',
    phoneNumber: overrides.phoneNumber ?? '',
    name: overrides.name ?? '',
    lastName: overrides.lastName ?? '',
    email: overrides.email ?? '',
    phone: overrides.phone ?? overrides.phoneNumber ?? '',
    avatar: overrides.avatar,
    addresses: overrides.addresses ?? [],
    orders: overrides.orders ?? [],
  };
}

function findSavedAccountProfile(
  savedProfiles: Record<string, SavedUserProfile>,
  identity: { id?: string | number | null; phoneNumber?: string | null; username?: string | null },
): SavedUserProfile | undefined {
  const keys = getAccountStorageKeys(identity);
  for (const key of keys) {
    if (savedProfiles[key]) {
      return savedProfiles[key];
    }
  }
  return undefined;
}

function mergeUserWithSavedProfile(base: User, saved?: SavedUserProfile): User {
  if (!saved) return base;
  return {
    ...base,
    username:
      base.username && base.username !== base.phoneNumber
        ? base.username
        : saved.username || base.username,
    name: base.name || saved.name || '',
    lastName: base.lastName || saved.lastName || '',
    email: base.email || saved.email || '',
    phone: base.phone || saved.phone || base.phoneNumber,
    avatar: base.avatar || saved.avatar,
    addresses: base.addresses.length > 0 ? base.addresses : [...(saved.addresses ?? [])],
  };
}

function upsertSavedProfiles(
  savedProfiles: Record<string, SavedUserProfile>,
  user: User | null,
): Record<string, SavedUserProfile> {
  if (!user) return savedProfiles;
  const keys = getAccountStorageKeys(user);
  if (keys.length === 0) return savedProfiles;
  const snapshot: SavedUserProfile = {
    id: user.id,
    username: user.username,
    phoneNumber: user.phoneNumber,
    name: user.name,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    addresses: user.addresses ?? [],
  };
  const next = { ...savedProfiles };
  for (const key of keys) {
    next[key] = snapshot;
  }
  return next;
}

function hasValidRemoteUserId(id?: string | number | null): id is string | number {
  return id !== undefined && id !== null && String(id).trim() !== '' && String(id) !== '0';
}

let inflightProfilePromise: Promise<void> | null = null;
let inflightProfileUserId: string | null = null;

migrateBrandedStorageKey('bazarAzad-user', typeof window === 'undefined' ? undefined : window.localStorage);

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isHydratingProfile: false,
      profileHydratedForUserId: null,
      savedProfiles: {},

      login: async (phoneNumber, password) => {
        set({ isLoading: true });
        try {
          const res = await apiLogin({ phoneNumber, password });
          if (!res?.data?.token) {
            throw new Error(res?.message || 'Login failed');
          }
          setAuthTokens(res.data.token, res.data.refreshToken);
          const tokenUser = buildUserFromToken(
            res.data.token,
            { phoneNumber, username: phoneNumber },
            res.data,
          );
          const saved = findSavedAccountProfile(get().savedProfiles, tokenUser);
          const mergedUser = mergeUserWithSavedProfile(tokenUser, saved);
          const canHydrate = hasValidRemoteUserId(mergedUser.id);
          set((state) => ({
            user: mergedUser,
            isAuthenticated: true,
            isLoading: false,
            isHydratingProfile: canHydrate,
            profileHydratedForUserId: null,
            savedProfiles: upsertSavedProfiles(state.savedProfiles, mergedUser),
          }));
          if (canHydrate) {
            void get().hydrateProfile();
          }
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      signup: async (username, phoneNumber, password) => {
        set({ isLoading: true });
        try {
          await apiSignup({ username, phoneNumber, password });
          // After signup, auto-login so token/refresh are stored.
          const res = await apiLogin({ phoneNumber, password });
          if (res?.data?.token) {
            setAuthTokens(res.data.token, res.data.refreshToken);
            const tokenUser = buildUserFromToken(
              res.data.token,
              { username, phoneNumber },
              res.data,
            );
            const saved = findSavedAccountProfile(get().savedProfiles, tokenUser);
            const mergedUser = mergeUserWithSavedProfile(tokenUser, saved);
            const canHydrate = hasValidRemoteUserId(mergedUser.id);
            set((state) => ({
              user: mergedUser,
              isAuthenticated: true,
              isLoading: false,
              isHydratingProfile: canHydrate,
              profileHydratedForUserId: null,
              savedProfiles: upsertSavedProfiles(state.savedProfiles, mergedUser),
            }));
            if (canHydrate) {
              void get().hydrateProfile();
            }
          } else {
            set({ isLoading: false });
          }
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: () => {
        clearAuthTokens();
        inflightProfilePromise = null;
        inflightProfileUserId = null;
        set((state) => ({
          user: null,
          isAuthenticated: false,
          isHydratingProfile: false,
          profileHydratedForUserId: null,
          savedProfiles: upsertSavedProfiles(state.savedProfiles, state.user),
        }));
      },

      hydrateProfile: async () => {
        const current = get().user;
        if (!get().isAuthenticated || !current || !hasValidRemoteUserId(current.id)) {
          set({ isHydratingProfile: false, profileHydratedForUserId: null });
          return;
        }
        if (!getAuthToken()) {
          clearAuthTokens();
          set((state) => ({
            user: null,
            isAuthenticated: false,
            isHydratingProfile: false,
            profileHydratedForUserId: null,
            savedProfiles: upsertSavedProfiles(state.savedProfiles, state.user),
          }));
          return;
        }
        const targetId = String(current.id);
        if (inflightProfilePromise && inflightProfileUserId === targetId) {
          return inflightProfilePromise;
        }

        inflightProfileUserId = targetId;
        set({ isHydratingProfile: true });

        const task = (async () => {
          try {
            const { profile, addresses, unauthorized } = await loadRemoteUserData(current.id);
            if (unauthorized) {
              clearAuthTokens();
              set((state) => {
                if (!state.user || String(state.user.id) !== targetId) {
                  return state;
                }
                return {
                  user: null,
                  isAuthenticated: false,
                  isHydratingProfile: false,
                  profileHydratedForUserId: null,
                  savedProfiles: upsertSavedProfiles(state.savedProfiles, state.user),
                };
              });
              return;
            }
            set((state) => {
              if (!state.isAuthenticated || !state.user || String(state.user.id) !== targetId) {
                return state;
              }
              const nextUser: User = {
                ...state.user,
                name: profile.name || state.user.name || '',
                lastName: profile.lastName || state.user.lastName || '',
                email: profile.email || state.user.email || '',
                username:
                  profile.username ||
                  state.user.username ||
                  state.user.phoneNumber,
                phoneNumber: profile.phoneNumber || state.user.phoneNumber,
                phone: profile.phone || state.user.phone || state.user.phoneNumber,
                avatar: profile.avatar || state.user.avatar,
                addresses:
                  addresses && addresses.length > 0
                    ? addresses
                    : state.user.addresses,
              };
              return {
                user: nextUser,
                isHydratingProfile: false,
                profileHydratedForUserId: targetId,
                savedProfiles: upsertSavedProfiles(state.savedProfiles, nextUser),
              };
            });
          } catch {
            // Keep locally persisted profile when backend profile endpoints are unavailable
            set((state) => {
              if (!state.isAuthenticated || !state.user || String(state.user.id) !== targetId) {
                return state;
              }
              return {
                isHydratingProfile: false,
                profileHydratedForUserId: targetId,
              };
            });
          } finally {
            if (inflightProfileUserId === targetId) {
              inflightProfilePromise = null;
              inflightProfileUserId = null;
            }
            set((state) =>
              state.isHydratingProfile &&
              (!state.isAuthenticated || !state.user || String(state.user.id) !== targetId)
                ? { isHydratingProfile: false }
                : state,
            );
          }
        })();

        inflightProfilePromise = task;
        return task;
      },

      updateUser: (userData) => {
        let snapshotForSync: User | null = null;
        set((state) => {
          if (!state.user) return state;
          const nextUser: User = { ...state.user, ...userData };
          snapshotForSync = nextUser;
          return {
            user: nextUser,
            savedProfiles: upsertSavedProfiles(state.savedProfiles, nextUser),
          };
        });
        if (
          snapshotForSync &&
          hasValidRemoteUserId((snapshotForSync as User).id) &&
          getAuthToken()
        ) {
          const u = snapshotForSync as User;
          void syncRemoteUserProfile(u.id, {
            name: u.name,
            lastName: u.lastName,
            email: u.email,
            phoneNumber: u.phoneNumber,
            username: u.username,
          });
        }
      },

      addAddress: (address) => {
        let activeUserId: string | number | null = null;
        let localId = 0;
        set((state) => {
          if (!state.user) return state;
          activeUserId = state.user.id;
          localId = Math.max(0, ...state.user.addresses.map((a) => a.id)) + 1;
          const shouldBeDefault = address.isDefault || state.user.addresses.length === 0;
          const existing = shouldBeDefault
            ? state.user.addresses.map((a) => ({ ...a, isDefault: false }))
            : state.user.addresses;
          const newAddress: UserAddress = {
            ...address,
            id: localId,
            isDefault: shouldBeDefault,
          };
          const nextUser: User = {
            ...state.user,
            addresses: [...existing, newAddress],
          };
          return {
            user: nextUser,
            savedProfiles: upsertSavedProfiles(state.savedProfiles, nextUser),
          };
        });

        if (hasValidRemoteUserId(activeUserId) && getAuthToken()) {
          const ownerId = activeUserId;
          const tempId = localId;
          void createRemoteAddress(ownerId, address).then((created) => {
            if (!created || created.id === tempId) return;
            set((state) => {
              if (!state.user || String(state.user.id) !== String(ownerId)) return state;
              const nextUser: User = {
                ...state.user,
                addresses: state.user.addresses.map((a) =>
                  a.id === tempId ? { ...a, id: created.id } : a,
                ),
              };
              return {
                user: nextUser,
                savedProfiles: upsertSavedProfiles(state.savedProfiles, nextUser),
              };
            });
          });
        }
      },

      updateAddress: (addressId, addressData) => {
        let activeUserId: string | number | null = null;
        let updatedTarget: UserAddress | null = null;
        set((state) => {
          if (!state.user) return state;
          activeUserId = state.user.id;
          const makingDefault = addressData.isDefault === true;
          const nextAddresses = state.user.addresses.map((addr) => {
            if (addr.id === addressId) {
              const merged = { ...addr, ...addressData };
              updatedTarget = merged;
              return merged;
            }
            return makingDefault ? { ...addr, isDefault: false } : addr;
          });
          const nextUser: User = {
            ...state.user,
            addresses: nextAddresses,
          };
          return {
            user: nextUser,
            savedProfiles: upsertSavedProfiles(state.savedProfiles, nextUser),
          };
        });

        if (hasValidRemoteUserId(activeUserId) && updatedTarget && getAuthToken()) {
          void editRemoteAddress(activeUserId, addressId, updatedTarget);
        }
      },

      removeAddress: (addressId) => {
        let activeUserId: string | number | null = null;
        set((state) => {
          if (!state.user) return state;
          activeUserId = state.user.id;
          const remaining = state.user.addresses.filter((addr) => addr.id !== addressId);
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true };
          }
          const nextUser: User = {
            ...state.user,
            addresses: remaining,
          };
          return {
            user: nextUser,
            savedProfiles: upsertSavedProfiles(state.savedProfiles, nextUser),
          };
        });

        if (hasValidRemoteUserId(activeUserId) && getAuthToken()) {
          void removeRemoteAddress(addressId);
        }
      },
    }),
    {
      name: 'bazarAzad-user',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        savedProfiles: state.savedProfiles,
      }),
      merge: (persistedState, currentState) => {
        const incoming = (persistedState ?? {}) as Partial<UserStore>;
        const user = incoming.user ?? currentState.user;
        const savedProfiles = upsertSavedProfiles(
          incoming.savedProfiles ?? currentState.savedProfiles,
          user,
        );
        const hasValidSession = Boolean(incoming.isAuthenticated && getAuthToken());
        if (incoming.isAuthenticated && !hasValidSession) {
          clearAuthTokens();
        }
        return {
          ...currentState,
          ...incoming,
          isAuthenticated: hasValidSession,
          user:
            hasValidSession && user
              ? mergeUserWithSavedProfile(user, findSavedAccountProfile(savedProfiles, user))
              : null,
          isHydratingProfile: false,
          profileHydratedForUserId: null,
          savedProfiles,
        };
      },
    },
  ),
);
