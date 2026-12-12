import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { AUTH_EXPIRED_EVENT, getErrorMessage } from "../api/client";
import { fetchSession, loginAdmin, logoutAdmin } from "../api/auth";
import { AuthContext } from "./authContext";

// Viewer access needs no login; remember the choice for this browser tab.
const VIEWER_KEY = "mm.viewer";
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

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

  const expireAdmin = useCallback(() => {
    setSession((current) => {
      if (current.role !== "admin") return current;
      toast.error("Your admin session has ended. Please log in again.", { id: "session-expired" });
      return guestState();
    });
  }, []);

  // The API reports a 401 on a write: the session is gone.
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, expireAdmin);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, expireAdmin);
  }, [expireAdmin]);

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
