import { autumn } from "autumn-js/better-auth";
import { betterAuth } from "better-auth";
import type { Auth } from "better-auth";
import { withCloudflare } from "better-auth-cloudflare";
import { admin } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./db/schema";

const authCache = new WeakMap<Cloudflare.Env, Auth>();

export const createAuth = (
  env?: Cloudflare.Env,
  cf?: IncomingRequestCfProperties
): Auth => {
  if (!env) {
    throw new Error("Environment is required for auth initialization");
  }

  const cached = authCache.get(env);
  if (cached) {
    return cached;
  }

  const db = drizzle(env.D1, { schema, logger: false }) as any;
  const betterAuthUrl = env.VITE_BETTER_AUTH_URL;

  const auth = betterAuth({
    ...withCloudflare(
      {
        autoDetectIpAddress: true,
        geolocationTracking: true,
        cf: cf || {},
        d1: {
          db,
          options: {
            usePlural: true,
            debugLogs: false,
          },
        },
      },
      {
        trustedOrigins: [
          betterAuthUrl,
          "https://runable.cloud",
          "https://runable.com",
        ],
        emailAndPassword: {
          enabled: true,
        },
        rateLimit: {
          enabled: true,
        },
        baseURL: betterAuthUrl,
        secret: env.BETTER_AUTH_SECRET || "dev-secret-change-me",
        plugins: [autumn(), admin()],
      }
    ),
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            console.log(
              `Before hook for ${user.email} ${user.name} ADMIN_EMAIL: ${env.ADMIN_EMAIL}`
            );

            if (user.email === env.ADMIN_EMAIL) {
              return {
                data: {
                  ...user,
                  firstName: user.name.split(" ")[0],
                  lastName: user.name.split(" ")[1],
                  role: "admin",
                },
              };
            }
            return {
              data: {
                ...user,
                firstName: user.name.split(" ")[0],
                lastName: user.name.split(" ")[1],
              },
            };
          },
        },
      },
    },
  });

  authCache.set(env, auth);
  return auth;
};
