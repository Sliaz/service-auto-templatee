import "server-only";

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
}

export function isTurnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

/**
 * Verifies a Cloudflare Turnstile token server-side when `TURNSTILE_SECRET_KEY`
 * is configured. Returns `{ ok: true }` when Turnstile is not configured yet
 * (local dev / demo) so development works without external keys.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string,
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true };
  }

  if (!token || token.trim().length === 0) {
    return {
      ok: false,
      error: "Confirmă verificarea anti-spam de mai jos și încearcă din nou.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.set("secret", secret);
    formData.set("response", token.trim());
    if (remoteIp && remoteIp !== "unknown") {
      formData.set("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    if (!res.ok) {
      return {
        ok: false,
        error: "Nu am putut valida verificarea anti-spam. Încearcă din nou.",
      };
    }

    const payload = (await res.json()) as TurnstileVerifyResponse;
    if (!payload.success) {
      return {
        ok: false,
        error: "Verificarea anti-spam a expirat. Încearcă din nou.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Nu am putut valida verificarea anti-spam. Încearcă din nou sau sună-ne.",
    };
  }
}
