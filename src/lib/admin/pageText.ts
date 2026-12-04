// Rebuilds a page's text form from untrusted data. Only known fields are kept,
// and only those that differ from the original.
import { pageFields, type Changes, type Item, type PageKey } from "@/lib/pageText";

const MAX_ROWS = 20;

export function sanitizePage(key: PageKey, input: unknown, isAllowedMedia: (url: string) => boolean): Changes {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const changes: Changes = {};

  const text = (value: unknown, label: string, type: string) => {
    const result = typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
    const max = type === "text" ? 300 : type === "image" || type === "video" ? 600 : 2000;
    if (result.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
    if (result && (type === "image" || type === "video") && !isAllowedMedia(result)) {
      throw new Error(`${label}: upload the file using the button.`);
    }
    return result;
  };

  for (const field of pageFields(key)) {
    const value = source[field.name];
    if (field.type === "items") {
      const list = Array.isArray(value) ? value : [];
      if (list.length > MAX_ROWS) throw new Error(`${field.label}: add at most ${MAX_ROWS}.`);
      const rows = list
        .map((row, index): Item =>
          Object.fromEntries(
            field.columns.map((column) => [
              column.name,
              text((row as Item | null)?.[column.name], `${field.label} ${index + 1}, ${column.label}`, column.type),
            ]),
          ),
        )
        .filter((row) => Object.values(row).some(Boolean));
      // A card without its first box (name or heading) or picture would look broken.
      rows.forEach((row, index) => {
        const missing = field.columns.find((column, i) => (i === 0 || column.type === "image") && !row[column.name]);
        if (missing) throw new Error(`${field.label} ${index + 1}: ${missing.label} is required.`);
      });
      if (rows.length && JSON.stringify(rows) !== JSON.stringify(field.value)) changes[field.name] = rows;
    } else {
      const result = text(value, field.label, field.type);
      if (result && result !== field.value) changes[field.name] = result;
    }
  }
  return changes;
}
