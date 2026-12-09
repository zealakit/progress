export function toStyleString(
  vars: Readonly<Record<string, string | undefined>> | undefined,
  userStyle?: string,
): string | undefined {
  const parts: string[] = [];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      if (v !== undefined) {
        parts.push(`${k}: ${v}`);
      }
    }
  }
  if (userStyle && userStyle.trim() !== "") {
    parts.push(userStyle.trim().replace(/;$/, ""));
  }
  return parts.length > 0 ? parts.join("; ") : undefined;
}

export function omitStyle(
  props: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (k !== "style" && v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}
