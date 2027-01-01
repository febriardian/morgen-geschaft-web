export function formatReturnDate(value, locale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString(locale === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fileValidation(files, maxCount = 3) {
  const selected = Array.from(files || []);
  if (selected.length > maxCount) {
    return {
      files: [],
      error: `Maksimal ${maxCount} foto untuk satu kiriman.`,
    };
  }
  const invalid = selected.find(
    (file) =>
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024
  );
  if (invalid) {
    return {
      files: [],
      error: "Gunakan JPG, PNG, atau WebP dengan ukuran maksimal 2 MB per foto.",
    };
  }
  return { files: selected, error: "" };
}
