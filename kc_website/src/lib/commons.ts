// Open-licence pictures from Wikimedia Commons. Each result carries its licence and author,
// which are shown next to the picture on the catalogue page.
export type OpenPicture = {
  title: string;
  thumbUrl: string;
  pageUrl: string;
  license: string;
  author: string;
};

const UA = "KC-Kanagu-Crackers/1.0 (catalogue pictures; admin use)";

export async function searchOpenPictures(query: string): Promise<OpenPicture[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "400",
  });

  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": UA },
    cache: "no-store",
  });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          title: string;
          imageinfo?: {
            thumburl?: string;
            descriptionurl?: string;
            extmetadata?: Record<string, { value?: string } | undefined>;
          }[];
        }
      >;
    };
  };

  const pages = Object.values(data.query?.pages ?? {});
  const results: OpenPicture[] = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info?.thumburl || !info.descriptionurl) continue;
    const meta = info.extmetadata ?? {};
    const license = meta.LicenseShortName?.value ?? "";
    if (!license) continue;
    results.push({
      title: p.title.replace(/^File:/, ""),
      thumbUrl: info.thumburl,
      pageUrl: info.descriptionurl,
      license,
      author: (meta.Artist?.value ?? "Unknown").replace(/<[^>]+>/g, "").trim(),
    });
  }
  return results;
}

// Downloads a picture from Wikimedia (only from upload.wikimedia.org) so it can be stored on our side.
export async function downloadOpenPicture(url: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  if (!url.startsWith("https://upload.wikimedia.org/")) return null;
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) return null;
  const contentType = (res.headers.get("content-type") ?? "").split(";")[0];
  return { bytes: Buffer.from(await res.arrayBuffer()), contentType };
}
