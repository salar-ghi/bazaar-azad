import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { useUserStore } from './userStore';
import { clearAuthTokens, getAuthToken, setAuthTokens } from '../lib/auth';
import { mapApiAddress, toApiAddressPayload } from '../lib/services/userService';

function encodeBase64UrlUtf8(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function makeJwt(claims) {
  const header = encodeBase64UrlUtf8({ alg: 'HS256', typ: 'JWT' });
  const payload = encodeBase64UrlUtf8(claims);
  return `${header}.${payload}.sig`;
}

describe('userStore profile & address persistence across sign-out and sign-in', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearAuthTokens();
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isHydratingProfile: false,
      profileHydratedForUserId: null,
      savedProfiles: {},
    });
  });

  afterEach(() => {
    clearAuthTokens();
    globalThis.fetch = originalFetch;
  });

  test('restores saved name, lastName, email, and addresses after logout and re-login for the same user without leaking to another user', async () => {
    const tokenUserA = makeJwt({ sub: '42', unique_name: 'salar_a' });
    const tokenUserB = makeJwt({ sub: '99', unique_name: 'reza_b' });

    globalThis.fetch = async (url, init) => {
      const urlStr = String(url);
      if (urlStr.endsWith('/Auth/login')) {
        const body = JSON.parse(String(init?.body ?? '{}'));
        const isUserA = body.PhoneNumber === '09121112233';
        return new Response(
          JSON.stringify({
            success: true,
            message: 'OK',
            data: {
              token: isUserA ? tokenUserA : tokenUserB,
              refreshToken: 'refresh-1',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      // Simulate backend without /api/User profile endpoints implemented yet (404)
      return new Response('Not Found', { status: 404 });
    };

    // 1. User A logs in and enters profile info + address
    await useUserStore.getState().login('09121112233', 'secret123');
    useUserStore.getState().updateUser({
      name: 'سالار',
      lastName: 'محمدی',
      email: 'salar@example.com',
    });
    useUserStore.getState().addAddress({
      fullName: 'سالار محمدی',
      state: 'تهران',
      city: 'تهران',
      address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲',
      zipCode: '1234567890',
      isDefault: true,
    });

    expect(useUserStore.getState().user?.name).toBe('سالار');
    expect(useUserStore.getState().user?.addresses).toHaveLength(1);

    // 2. User A signs out
    useUserStore.getState().logout();
    expect(useUserStore.getState().isAuthenticated).toBe(false);
    expect(useUserStore.getState().user).toBeNull();

    // 3. Different User B signs in — must NOT receive User A's profile or addresses
    await useUserStore.getState().login('09129998877', 'secret123');
    expect(useUserStore.getState().user?.id).toBe('99');
    expect(useUserStore.getState().user?.name).toBe('');
    expect(useUserStore.getState().user?.lastName).toBe('');
    expect(useUserStore.getState().user?.email).toBe('');
    expect(useUserStore.getState().user?.addresses).toEqual([]);

    // 4. User B signs out and User A signs back in — User A's data MUST be restored
    useUserStore.getState().logout();
    await useUserStore.getState().login('09121112233', 'secret123');

    const restored = useUserStore.getState().user;
    expect(restored?.id).toBe('42');
    expect(restored?.name).toBe('سالار');
    expect(restored?.lastName).toBe('محمدی');
    expect(restored?.email).toBe('salar@example.com');
    expect(restored?.addresses).toHaveLength(1);
    expect(restored?.addresses[0]).toMatchObject({
      fullName: 'سالار محمدی',
      state: 'تهران',
      city: 'تهران',
      address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲',
      zipCode: '1234567890',
      isDefault: true,
    });
  });

  test('hydrates profile and addresses from /api/User/profile without calling legacy /api/User/{id} and maintains single default address', async () => {
    const token = makeJwt({ sub: '77', unique_name: 'mina' });
    const requestedUrls = [];

    globalThis.fetch = async (url, init) => {
      const urlStr = String(url);
      requestedUrls.push(urlStr);
      if (urlStr.endsWith('/Auth/login')) {
        return new Response(
          JSON.stringify({
            success: true,
            message: 'OK',
            data: { token, refreshToken: 'r' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (urlStr.endsWith('/User/profile') && (!init?.method || init.method === 'GET')) {
        return new Response(
          JSON.stringify({
            id: 77,
            firstName: 'مینا',
            lastName: 'کریمی',
            email: 'mina@example.com',
            phoneNumber: '09123334455',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (urlStr.includes('/User/addresses/search/user?userId=77')) {
        return new Response(
          JSON.stringify([
            {
              id: 501,
              userId: '77',
              fullName: 'مینا کریمی',
              street: 'بلوار فردوس، پلاک ۸',
              city: 'تهران',
              state: 'تهران',
              zipCode: '1481111111',
              isPrimary: true,
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
    };

    await useUserStore.getState().login('09123334455', 'secret123');
    await useUserStore.getState().hydrateProfile();

    expect(requestedUrls.some((u) => u.endsWith('/User/profile'))).toBe(true);
    expect(requestedUrls.some((u) => u.endsWith('/User/77'))).toBe(false);

    const user = useUserStore.getState().user;
    expect(user?.name).toBe('مینا');
    expect(user?.lastName).toBe('کریمی');
    expect(user?.email).toBe('mina@example.com');
    expect(user?.addresses).toHaveLength(1);
    expect(user?.addresses[0]).toEqual({
      id: 501,
      fullName: 'مینا کریمی',
      address: 'بلوار فردوس، پلاک ۸',
      city: 'تهران',
      state: 'تهران',
      zipCode: '1481111111',
      isDefault: true,
    });

    // Adding a new default address clears isDefault on the previous default address
    useUserStore.getState().addAddress({
      fullName: 'مینا کریمی',
      address: 'خیابان شریعتی، پلاک ۲۰',
      city: 'تهران',
      state: 'تهران',
      zipCode: '1911111111',
      isDefault: true,
    });

    const addrs = useUserStore.getState().user?.addresses ?? [];
    expect(addrs).toHaveLength(2);
    expect(addrs.filter((a) => a.isDefault)).toHaveLength(1);
    expect(addrs[1].isDefault).toBe(true);

    // Verify bidirectional DTO mapping compatibility
    const payload = toApiAddressPayload(77, addrs[1]);
    expect(payload.street).toBe('خیابان شریعتی، پلاک ۲۰');
    expect(payload.address).toBe('خیابان شریعتی، پلاک ۲۰');
    expect(payload.isPrimary).toBe(true);
    expect(payload.isDefault).toBe(true);
    expect(mapApiAddress(payload).address).toBe('خیابان شریعتی، پلاک ۲۰');
  });

  test('skips /api/User/profile requests when unauthenticated or lacking a Bearer token', async () => {
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return new Response('{}', { status: 200 });
    };

    // Unauthenticated visitor
    await useUserStore.getState().hydrateProfile();
    expect(fetchCalls).toBe(0);

    // Persisted authenticated user snapshot without an active Bearer token
    useUserStore.setState({
      isAuthenticated: true,
      user: {
        id: '77',
        username: 'mina',
        phoneNumber: '09123334455',
        addresses: [],
        orders: [],
      },
    });
    await useUserStore.getState().hydrateProfile();
    expect(fetchCalls).toBe(0);
    expect(useUserStore.getState().isAuthenticated).toBe(false);
    expect(useUserStore.getState().user).toBeNull();
  });

  test('skips /api/User/* calls and clears stale auth when JWT exp claim is expired', async () => {
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return new Response('{}', { status: 200 });
    };

    const expiredToken = makeJwt({
      sub: '77',
      unique_name: 'mina',
      exp: Math.floor(Date.now() / 1000) - 60,
    });
    setAuthTokens(expiredToken, 'refresh-expired');

    expect(getAuthToken()).toBeNull();

    useUserStore.setState({
      isAuthenticated: true,
      user: {
        id: '77',
        username: 'mina',
        phoneNumber: '09123334455',
        addresses: [],
        orders: [],
      },
    });

    await useUserStore.getState().hydrateProfile();
    expect(fetchCalls).toBe(0);
    expect(useUserStore.getState().isAuthenticated).toBe(false);
    expect(useUserStore.getState().user).toBeNull();
  });

  test('clears stale auth state once when /api/User/profile returns 401 without retrying', async () => {
    const validToken = makeJwt({
      sub: '88',
      unique_name: 'ali',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    setAuthTokens(validToken, 'refresh-valid');

    let userCalls = 0;
    globalThis.fetch = async (url) => {
      const urlStr = String(url);
      if (urlStr.includes('/User/')) {
        userCalls += 1;
        return new Response('Unauthorized', { status: 401 });
      }
      return new Response('{}', { status: 200 });
    };

    useUserStore.setState({
      isAuthenticated: true,
      user: {
        id: '88',
        username: 'ali',
        phoneNumber: '09120000000',
        addresses: [],
        orders: [],
      },
    });

    await useUserStore.getState().hydrateProfile();
    // Promise.allSettled sends profile + addresses once each, never retries
    expect(userCalls).toBe(2);
    expect(getAuthToken()).toBeNull();
    expect(useUserStore.getState().isAuthenticated).toBe(false);
    expect(useUserStore.getState().user).toBeNull();
  });
});
