import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { importPKCS8, SignJWT } from "https://esm.sh/jose@5.9.6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EXPO_PUSH_ENDPOINT = "https://exp.host/--/api/v2/push/send";
const GOOGLE_OAUTH_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const EXPO_PUSH_TOKEN_PATTERN = /^(Expo|Exponent)PushToken\[[^\]]+\]$/;
const FCM_TOKEN_PATTERN = /^[A-Za-z0-9\-_:]+$/;

type BroadcastPayload = {
  title?: string;
  body?: string;
  type?: string;
  data?: Record<string, unknown> | null;
};

type ServiceAccountJson = {
  project_id: string;
  client_email: string;
  private_key: string;
};

type PushTokenRow = {
  user_id: string | null;
  token: string | null;
  platform?: string | null;
};

function jsonResponse(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function chunkArray<T>(items: T[], size: number) {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

function isExpoPushToken(value: string) {
  return EXPO_PUSH_TOKEN_PATTERN.test(value.trim());
}

function isFcmRegistrationToken(value: string) {
  const trimmedValue = value.trim();
  return FCM_TOKEN_PATTERN.test(trimmedValue) && trimmedValue.includes(":");
}

function serializeDataPayload(data: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      typeof value === "string" ? value : JSON.stringify(value),
    ])
  );
}

async function getGoogleAccessToken(serviceAccount: ServiceAccountJson) {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const algorithm = "RS256";
  const cryptoKey = await importPKCS8(serviceAccount.private_key, algorithm);

  const assertion = await new SignJWT({ scope: GOOGLE_FCM_SCOPE })
    .setProtectedHeader({ alg: algorithm, typ: "JWT" })
    .setIssuer(serviceAccount.client_email)
    .setSubject(serviceAccount.client_email)
    .setAudience(GOOGLE_OAUTH_TOKEN_ENDPOINT)
    .setIssuedAt(nowInSeconds)
    .setExpirationTime(nowInSeconds + 3600)
    .sign(cryptoKey);

  const response = await fetch(GOOGLE_OAUTH_TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  const responseBody = await response.json().catch(() => null);

  if (!response.ok || !responseBody?.access_token) {
    throw new Error(
      responseBody?.error_description ||
        responseBody?.error ||
        `Google OAuth token request failed with ${response.status}.`
    );
  }

  return String(responseBody.access_token);
}

async function sendExpoNotifications(tokens: string[], payload: BroadcastPayload, expoAccessToken?: string | null) {
  let sentCount = 0;
  let failedCount = 0;
  const pushErrors: unknown[] = [];

  const chunks = chunkArray(
    tokens.map((to) => ({
      to,
      title: payload.title,
      body: payload.body,
      sound: "default",
      data: payload.data || {},
    })),
    100
  );

  for (const chunk of chunks) {
    const response = await fetch(EXPO_PUSH_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(expoAccessToken ? { Authorization: `Bearer ${expoAccessToken}` } : {}),
      },
      body: JSON.stringify(chunk),
    });

    const responseBody = await response.json().catch(() => null);

    if (!response.ok) {
      failedCount += chunk.length;
      pushErrors.push(responseBody || { error: `Expo request failed with ${response.status}` });
      continue;
    }

    const tickets = Array.isArray(responseBody?.data) ? responseBody.data : [];

    tickets.forEach((ticket: { status?: string; details?: unknown }) => {
      if (ticket?.status === "ok") {
        sentCount += 1;
      } else {
        failedCount += 1;
        if (ticket?.details) {
          pushErrors.push(ticket.details);
        }
      }
    });
  }

  return { sentCount, failedCount, pushErrors };
}

async function sendFcmNotifications(
  tokens: string[],
  payload: BroadcastPayload,
  serviceAccount: ServiceAccountJson,
) {
  const accessToken = await getGoogleAccessToken(serviceAccount);
  const fcmEndpoint = `https://fcm.googleapis.com/v1/projects/${serviceAccount.project_id}/messages:send`;
  const dataPayload = serializeDataPayload(payload.data || {});

  let sentCount = 0;
  let failedCount = 0;
  const pushErrors: unknown[] = [];

  for (const token of tokens) {
    const response = await fetch(fcmEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          token,
          notification: {
            title: payload.title,
            body: payload.body,
          },
          data: dataPayload,
          android: {
            priority: "high",
            notification: {
              sound: "default",
            },
          },
          apns: {
            headers: {
              "apns-priority": "10",
            },
            payload: {
              aps: {
                sound: "default",
              },
            },
          },
        },
      }),
    });

    const responseBody = await response.json().catch(() => null);

    if (response.ok) {
      sentCount += 1;
    } else {
      failedCount += 1;
      pushErrors.push({
        token,
        error: responseBody?.error || responseBody || `FCM request failed with ${response.status}`,
      });
    }
  }

  return { sentCount, failedCount, pushErrors };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const expoAccessToken = Deno.env.get("EXPO_ACCESS_TOKEN");
  const fcmServiceAccountJson = Deno.env.get("FCM_SERVICE_ACCOUNT_JSON");

  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
    return jsonResponse(500, { error: "Supabase secrets are not configured." });
  }

  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return jsonResponse(401, { error: "Missing authorization header." });
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
  });
  const serviceClient = createClient(supabaseUrl, supabaseServiceRoleKey);

  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser();

  if (authError || !user) {
    return jsonResponse(401, { error: "Unauthorized." });
  }

  const { data: adminProfile, error: adminProfileError } = await serviceClient
    .from("profiles")
    .select("id, is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (adminProfileError) {
    return jsonResponse(500, { error: adminProfileError.message });
  }

  if (!adminProfile?.is_admin) {
    return jsonResponse(403, { error: "Admin access required." });
  }

  let body: BroadcastPayload;

  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: "Invalid JSON payload." });
  }

  const title = body.title?.trim();
  const messageBody = body.body?.trim();
  const type = (body.type || "broadcast").trim();
  const data = body.data && typeof body.data === "object" ? body.data : {};

  if (!title) {
    return jsonResponse(400, { error: "Title is required." });
  }

  if (!messageBody) {
    return jsonResponse(400, { error: "Body is required." });
  }

  const { data: pushTokenRows, error: pushTokenError } = await serviceClient
    .from("user_push_tokens")
    .select("user_id, token, platform");

  if (pushTokenError) {
    return jsonResponse(500, { error: pushTokenError.message });
  }

  const rows = (pushTokenRows || []) as PushTokenRow[];
  const expoTokens = Array.from(
    new Set(
      rows
        .map((row) => row.token?.trim())
        .filter((token): token is string => Boolean(token && isExpoPushToken(token)))
    )
  );
  const fcmTokens = Array.from(
    new Set(
      rows
        .map((row) => row.token?.trim())
        .filter((token): token is string => Boolean(token && isFcmRegistrationToken(token) && !isExpoPushToken(token)))
    )
  );
  const uniqueUserIds = Array.from(new Set(rows.map((row) => row.user_id).filter(Boolean)));

  const notificationRows = uniqueUserIds.map((userId) => ({
    user_id: userId,
    title,
    body: messageBody,
    type,
    data,
    is_read: false,
  }));

  if (notificationRows.length > 0) {
    const { error: notificationsInsertError } = await serviceClient.from("notifications").insert(notificationRows);

    if (notificationsInsertError) {
      return jsonResponse(500, { error: notificationsInsertError.message });
    }
  }

  let sentCount = 0;
  let failedCount = 0;
  const pushErrors: unknown[] = [];

  if (expoTokens.length > 0) {
    const expoResult = await sendExpoNotifications(expoTokens, { title, body: messageBody, type, data }, expoAccessToken);
    sentCount += expoResult.sentCount;
    failedCount += expoResult.failedCount;
    pushErrors.push(...expoResult.pushErrors);
  }

  if (fcmTokens.length > 0) {
    if (!fcmServiceAccountJson) {
      failedCount += fcmTokens.length;
      pushErrors.push({
        provider: "fcm",
        error: "FCM_SERVICE_ACCOUNT_JSON is not configured.",
      });
    } else {
      try {
        const serviceAccount = JSON.parse(fcmServiceAccountJson) as ServiceAccountJson;

        if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
          throw new Error("FCM_SERVICE_ACCOUNT_JSON is missing project_id, client_email, or private_key.");
        }

        const fcmResult = await sendFcmNotifications(fcmTokens, { title, body: messageBody, type, data }, serviceAccount);
        sentCount += fcmResult.sentCount;
        failedCount += fcmResult.failedCount;
        pushErrors.push(...fcmResult.pushErrors);
      } catch (fcmError) {
        failedCount += fcmTokens.length;
        pushErrors.push({
          provider: "fcm",
          error: fcmError instanceof Error ? fcmError.message : String(fcmError),
        });
      }
    }
  }

  return jsonResponse(200, {
    success: true,
    title,
    body: messageBody,
    type,
    usersQueued: uniqueUserIds.length,
    tokensTargeted: expoTokens.length + fcmTokens.length,
    expoTokensTargeted: expoTokens.length,
    fcmTokensTargeted: fcmTokens.length,
    pushSent: sentCount,
    pushFailed: failedCount,
    pushErrors,
  });
});
