import { createClient } from "@supabase/supabase-js";

// Server-only. Uses the secret key, so never import this in a client component.
export async function uploadToStorage(path: string, body: Buffer, contentType: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key);
  const { error } = await supabase.storage.from("uploads").upload(path, body, {
    contentType,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from("uploads").getPublicUrl(path).data.publicUrl;
}

// Short-lived link to a private file (used for payment screenshots in the admin view).
export async function signedUrl(path: string, seconds = 900): Promise<string | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key);
  const { data, error } = await supabase.storage.from("uploads").createSignedUrl(path, seconds);
  if (error) return null;
  return data.signedUrl;
}
