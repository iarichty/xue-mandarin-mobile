// In-memory access token mirror for Axios interceptor (avoids circular imports with Redux store).
let accessToken: string | null = null;

export const getAccessToken = (): string | null => accessToken;
export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};

type SessionLostReason = 'SESSION_REVOKED' | 'EXPIRED' | 'NO_SESSION';
type SessionLostListener = (reason: SessionLostReason) => void;

const listeners = new Set<SessionLostListener>();

export function onSessionLost(listener: SessionLostListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitSessionLost(reason: SessionLostReason): void {
  listeners.forEach((fn) => fn(reason));
}
