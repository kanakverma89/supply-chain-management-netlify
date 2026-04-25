import type { Context } from "@netlify/functions";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
};

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders,
    },
  });

export const errorResponse = (message: string, status = 500, details?: unknown) =>
  json(
    {
      error: message,
      ...(details ? { details } : {}),
    },
    status,
  );

export const handleOptions = (req: Request) =>
  req.method === "OPTIONS"
    ? new Response(null, {
        status: 204,
        headers: corsHeaders,
      })
    : null;

export const parseJson = async <T>(req: Request): Promise<T> => {
  const text = await req.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
};

export const getIdParam = (context: Context): string | undefined => context.params?.id;
