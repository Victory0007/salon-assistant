export function parseToolArguments(raw) {
  if (!raw?.trim()) {
    return {};
  }
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
