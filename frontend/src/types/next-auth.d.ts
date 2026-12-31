import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface User {
    id: string;
    username: string;
    role: 'student' | 'staff';
    accessToken: string;
  }

  interface Session {
    accessToken: string;
    user: {
      id: string;
      name?: string | null;
      username: string;
      role: 'student' | 'staff';
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    username?: string;
    role?: 'student' | 'staff';
    accessToken?: string;
  }
}
