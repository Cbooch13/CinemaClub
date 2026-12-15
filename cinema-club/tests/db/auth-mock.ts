// Stand-in for '@/lib/auth/server': lets a test choose who is signed in.
// Use with: vi.mock('@/lib/auth/server', () => import('./auth-mock').then((m) => m.authMock));
type TestUser = { id: string; name: string };

let currentUser: TestUser | null = null;

// null = signed out
export function setUser(user: TestUser | null) {
  currentUser = user;
}

export const authMock = {
  auth: {
    getSession: async () => ({ data: currentUser ? { user: currentUser } : null }),
  },
};
