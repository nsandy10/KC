"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function setLocale(formData: FormData) {
  const locale = formData.get("locale") === "ta" ? "ta" : "en";
  cookies().set("locale", locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });

  // Re-render every page so the new language shows on the current page and on later pages.
  revalidatePath("/", "layout");

  // Stay on the same page (path and query). Only allow in-site paths.
  const next = String(formData.get("next") ?? "/");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}
