import { plannedRoutes } from "./plannedRoutes";
import { knownRoutes } from "./knownRoutes";
import { normalizeTr, damerauLevenshtein } from "../searchUtils";

export function isPlannedRoute(pathname: string) {
  if (!pathname || pathname.length > 300) return false;
  return plannedRoutes.some((x) => pathname === x || pathname.startsWith(x + "/"));
}
export function findRouteSuggestion(pathname: string) {
  if (!pathname || pathname.length > 160) return null;
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length !== 1) return null;
  const raw = parts[0], lower = raw.toLocaleLowerCase("tr-TR");
  for (const route of knownRoutes) {
    const target = route.path.slice(1);
    if (raw !== lower && lower === target.toLocaleLowerCase("tr-TR")) return route;
    const a = normalizeTr(lower), b = normalizeTr(target);
    const threshold = Math.max(a.length, b.length) >= 6 ? 2 : 1;
    if (a && b && damerauLevenshtein(a, b) <= threshold) return route;
  }
  return null;
}
export function guessQueryFromPath(pathname: string) {
  if (!pathname || pathname.length > 300) return null;
  let segment = pathname.split("/").filter(Boolean).at(-1) || "";
  try { segment = decodeURIComponent(segment); } catch { return null; }
  const words = segment.replace(/[-_+]+/g, " ").replace(/\d+/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const useful = words.filter((w) => /[\p{L}]{3,}/u.test(w));
  if (!useful.length) return null;
  const text = useful.join(" ").slice(0, 40).trim();
  const digits = (segment.match(/\d/g) || []).length;
  if (digits / Math.max(1, segment.length) > .45 || normalizeTr(text).replace(/\s/g, "").length < 3) return null;
  return text;
}
