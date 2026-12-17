import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { AUTH_EXPIRED_EVENT, getErrorMessage } from "../api/client";
import { fetchSession, loginAdmin, logoutAdmin } from "../api/auth";
import { AuthContext } from "./authContext";

// Viewer access needs no login; remember the choice for this browser tab.
const VIEWER_KEY = "mm.viewer";
const MAX_TIMEOUT_MS = 2 ** 31 - 1;
// How often an admin tab re-checks its session, so it notices quickly when
// the same admin account logs in on another device.
const SESSION_CHECK_MS = 30_000;
const DEFAULT_EXPIRED_MESSAGE = "Your admin session has ended. Please log in again.";

const viewerState = () => ({
  status: "ready",
  role: "viewer",
  user: { username: "Viewer", role: "viewer" },
  expiresAt: null,
});

const guestState = () => ({ status: "ready", role: null, user: null, expiresAt: null });

export default function AuthProvider({ children }) {
  const [session, setSession] = useState({ status: "loading", role: null, user: null, expiresAt: null });

  // Restore an existing admin cookie session, else a viewer session.
  useEffect(() => {
    let active = true;

    fetchSession()
      .then((data) => {
        if (!active) return;
        setSession({ status: "ready", role: "admin", user: data.user, expiresAt: data.expiresAt });
      })
      .catch((error) => {
        if (!active) return;
        // 401 just means "not signed in". Anything else (server down, rate
        // limited) means we could not tell, so say so instead of failing silently.
        if (error.response?.status !== 401) {
          toast.error(`Could not check your admin session: ${getErrorMessage(error)}`, { id: "session-check" });
        }
        setSession(sessionStorage.getItem(VIEWER_KEY) === "1" ? viewerState() : guestState());
      });

    return () => {
      active = false;
    };
  }, []);

  // `reason` is the server's message when there is one (e.g. "signed in on
  // another device"); a timer or event without one gets the default text.
  const expireAdmin = useCallback((reason) => {
    const message = typeof reason === "string" && reason ? reason : DEFAULT_EXPIRED_MESSAGE;
    setSession((current) => {
      if (current.role !== "admin") return current;
      toast.error(message, { id: "session-expired", duration: 6000 });
      return guestState();
    });
  }, []);

  // The API reports a 401 on a write: the session is gone.
  useEffect(() => {
    const onExpired = (event) => expireAdmin(event.detail);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [expireAdmin]);

  // While signed in as admin, re-check the session every 30 s and whenever
  // the tab comes back into view. A login on another device makes /me
  // return 401, and this tab then signs out with the server's message.
  useEffect(() => {
    if (session.role !== "admin") return undefined;

    let checking = false;
    const check = async () => {
      if (checking || document.visibilityState === "hidden") return;
      checking = true;
      try {
        // The backend may have renewed the session; keep the expiry timer in step.
        const data = await fetchSession();
        setSession((current) =>
          current.role === "admin" && current.expiresAt !== data.expiresAt ? { ...current, expiresAt: data.expiresAt } : current
        );
      } catch (error) {
        // Only a definite 401 ends the session; network blips are ignored.
        if (error.response?.status === 401) expireAdmin(error.response.data?.message);
      } finally {
        checking = false;
      }
    };
    const onVisible = () => document.visibilityState === "visible" && check();

    const timer = setInterval(check, SESSION_CHECK_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", check);
    };
  }, [session.role, expireAdmin]);

  // Log out in the UI as soon as the token expires, not on the next write.
  useEffect(() => {
    if (session.role !== "admin" || !session.expiresAt) return undefined;
    const ms = new Date(session.expiresAt).getTime() - Date.now();
    if (!Number.isFinite(ms) || ms > MAX_TIMEOUT_MS) return undefined;
    const timer = setTimeout(expireAdmin, Math.max(ms, 0));
    return () => clearTimeout(timer);
  }, [session.role, session.expiresAt, expireAdmin]);

  const signInAdmin = useCallback(async (username, password) => {
    const data = await loginAdmin(username, password);
    sessionStorage.removeItem(VIEWER_KEY);
    setSession({ status: "ready", role: "admin", user: data.user, expiresAt: data.expiresAt });
    return data.user;
  }, []);

  const enterAsViewer = useCallback(() => {
    sessionStorage.setItem(VIEWER_KEY, "1");
    setSession(viewerState());
  }, []);

  const signOut = useCallback(async () => {
    const wasAdmin = session.role === "admin";
    sessionStorage.removeItem(VIEWER_KEY);
    setSession(guestState());
    if (wasAdmin) {
      try {
        await logoutAdmin();
      } catch {
        // The cookie expires on its own; nothing else to undo.
      }
    }
  }, [session.role]);

  const value = useMemo(
    () => ({
      ...session,
      isAdmin: session.role === "admin",
      isViewer: session.role === "viewer",
      signInAdmin,
      enterAsViewer,
      signOut,
    }),
    [session, signInAdmin, enterAsViewer, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
