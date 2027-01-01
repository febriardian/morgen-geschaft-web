import { API_BASE } from "../../config/constants.js";

export function reviewTimestamp(value) {
  if (!value) return 0;
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  if (typeof value?.seconds === "number") return value.seconds * 1000;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function reviewDateLabel(value, locale) {
  const timestamp = reviewTimestamp(value);
  if (!timestamp) return locale === "en" ? "Date unavailable" : "Tanggal tidak tersedia";
  return new Date(timestamp).toLocaleDateString(locale === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function reviewerInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.length ? parts.map((part) => part[0]?.toUpperCase()).join("") : "?";
}

export function reviewPhoto(item) {
  const raw =
    item.photoUrl || item.photoDataUrl || item.photo || item.image || item.reviewImage || "";
  if (raw.startsWith("/uploads/") && API_BASE) return `${API_BASE}${raw}`;
  return raw;
}
