// Each browser tab keeps its own sign-in, so admin, seller, delivery and customer
// can be open side by side. A new tab starts with the last account that signed in.
const KEY = "qd_session";
const read = store => { try { return JSON.parse(store.getItem(KEY)); } catch { return null; } };

export function getSession() {
  const mine = read(sessionStorage);
  if (mine) return mine.token ? mine : null;       // {} means "signed out in this tab"
  const last = read(localStorage);
  if (last) sessionStorage.setItem(KEY, JSON.stringify(last));
  return last;
}
export function saveSession(session) {
  const text = JSON.stringify({ token: session.token, user: session.user });
  sessionStorage.setItem(KEY, text);
  localStorage.setItem(KEY, text);
}
export function clearSession() {
  if (read(localStorage)?.token === read(sessionStorage)?.token) localStorage.removeItem(KEY);
  sessionStorage.setItem(KEY, "{}");
}
