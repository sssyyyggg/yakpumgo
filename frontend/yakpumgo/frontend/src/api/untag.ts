const UNTAG_HTTP_HOST = (import.meta.env.VITE_UNTAG_HTTP_HOST as string | undefined) || "localhost";
const UNTAG_HTTP_PORT = (import.meta.env.VITE_UNTAG_HTTP_PORT as string | undefined) || "8091";
const UNTAG_HTTP_BASE = `http://${UNTAG_HTTP_HOST}:${UNTAG_HTTP_PORT}`;

export const postUntagToRpi = async (userId: number): Promise<void> => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 2000);

  try {
    const res = await fetch(`${UNTAG_HTTP_BASE}/user/untag`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`UNTAG HTTP error! status: ${res.status}`);
    }
  } finally {
    window.clearTimeout(timeoutId);
  }
};
