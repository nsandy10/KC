import { db } from "./db";

export async function getCms(keys: string[]): Promise<Record<string, string>> {
  const rows = await db.cmsContent.findMany({ where: { key: { in: keys } } });
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
