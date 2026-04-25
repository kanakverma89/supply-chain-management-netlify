declare global {
  // Netlify injects this in function runtime; the fallback keeps local tooling happy.
  var Netlify:
    | {
        env?: {
          get(key: string): string | undefined;
        };
      }
    | undefined;
}

const readEnv = (key: string): string | undefined =>
  globalThis.Netlify?.env?.get(key) ?? process.env[key];

export const requireEnv = (key: string): string => {
  const value = readEnv(key);

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

export const optionalEnv = (key: string): string | undefined => readEnv(key);
