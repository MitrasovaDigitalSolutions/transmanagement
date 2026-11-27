import { cache } from "react";
import NextAuth, {
  CredentialsSignin,
  type NextAuthConfig,
  type Session,
} from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { serverEnv } from "@/config/server-env";
import { ApiError } from "@/lib/api-error";
import { apiClient } from "@/lib/http/api-client";
import type { AuthUser } from "@/types/domain.types";

class InvalidCredentialsError extends CredentialsSignin {
  public code = "invalid";
}

class RateLimitedError extends CredentialsSignin {
  public code = "rate_limited";
}

interface LoginData {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    roles: string[];
  };
}

const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: "TransManagement Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials.email === "string"
            ? credentials.email.trim()
            : "";
        const password =
          typeof credentials.password === "string" ? credentials.password : "";

        if (!email || !password) {
          throw new InvalidCredentialsError();
        }

        try {
          const loginResult = await apiClient.post<LoginData>(
            "/auth/login",
            { email, password },
            { baseUrl: serverEnv.API_URL }
          );

          if (!loginResult.token) {
            throw new InvalidCredentialsError();
          }

          const me = await apiClient.get<AuthUser>("/auth/me", {
            baseUrl: serverEnv.API_URL,
            token: loginResult.token,
          });

          return {
            id: String(me.id),
            name: me.name,
            email: me.email,
            accessToken: loginResult.token,
            roles: Array.isArray(me.roles) ? me.roles : [],
            permissions: Array.isArray(me.permissions) ? me.permissions : [],
          };
        } catch (error) {
          if (ApiError.isApiError(error)) {
            if (error.status === 429) {
              throw new RateLimitedError();
            }
            if (error.status === 422 || error.status === 401) {
              throw new InvalidCredentialsError();
            }
          }
          throw error;
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  callbacks: {
    jwt({ token, user }) {
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (user) {
        token.accessToken = user.accessToken;
        token.userId = user.id;
        token.roles = user.roles;
        token.permissions = user.permissions;
      }
      return token;
    },
    session({ session, token }) {
      session.accessToken =
        typeof token.accessToken === "string" ? token.accessToken : "";
      session.user.id = typeof token.userId === "string" ? token.userId : "";
      session.user.roles = Array.isArray(token.roles) ? token.roles : [];
      session.user.permissions = Array.isArray(token.permissions)
        ? token.permissions
        : [];
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export const getAppSession = cache(
  async (): Promise<Session | null> => auth()
);

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const session = await getAppSession();
  if (!session?.accessToken) {
    return null;
  }

  try {
    return await apiClient.get<AuthUser>("/auth/me", {
      baseUrl: serverEnv.API_URL,
      token: session.accessToken,
    });
  } catch (error) {
    if (ApiError.isApiError(error) && error.status === 401) {
      return null;
    }
    return {
      id: Number(session.user.id) || 0,
      name: session.user.name,
      email: session.user.email,
      roles: session.user.roles,
      permissions: session.user.permissions,
    };
  }
});
