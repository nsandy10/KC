import Link from "next/link";
import { db } from "@/lib/db";
import { uploadCatalogue, uploadProductImage, useOpenPicture, removeAllProducts } from "@/app/actions/admin";
import RemoveCatalogueButton from "@/components/RemoveCatalogueButton";
import { searchOpenPictures, type OpenPicture } from "@/lib/commons";
import { card, btn } from "@/lib/ui";

const notices: Record<string, string> = {
  image: "Picture saved.",
  bad_image: "Picture must be JPG, PNG or WEBP, up to 3 MB.",
  no_product: "That cracker was not found.",
  download_failed: "Could not download that picture. Try another one or upload your own.",
  storage_not_configured: "Picture storage is not configured yet (Supabase settings).",
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: { find?: string; ok?: string; error?: string };
}) {
  const [imports, products] = await Promise.all([
    db.catalogueImport.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    db.product.findMany({ orderBy: { updatedAt: "desc" }, take: 100 }),
  ]);

  // "Find open picture" for one cracker: search Wikimedia Commons by its English name.
  const target = searchParams.find ? products.find((p) => p.id === searchParams.find) : undefined;
  let found: OpenPicture[] = [];
  let searchFailed = false;
  if (target) {
    try {
      found = await searchOpenPictures(target.nameEn);
    } catch {
      searchFailed = true;
    }
  }

  const notice =
    searchParams.ok === "removed"
      ? "Catalogue removed. The site shows Coming Soon until you upload a new list."
      : searchParams.ok ? "Picture saved." : searchParams.error ? notices[searchParams.error] : undefined;

  return (
    <div className="space-y-6">
      {notice && (
        <p className="rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-3 text-sm text-gold">{notice}</p>
      )}

      <form action={uploadCatalogue} className={`${card} space-y-4`}>
        <p className="text-sm text-shuttle">
          Excel/CSV columns: <code>code, name_en, name_ta, category, price_inr, stock, active</code>
          <br />PDF, Word, and text files are stored as attachments. Products are imported from Excel, CSV, or comma-separated text.
        </p>
        <input type="file" name="file" required accept=".xlsx,.xls,.csv,.txt,.pdf,.doc,.docx" className="text-sm" />
        <button className={btn}>Upload</button>
      </form>

      <div className={card}>
        <h2 className="mb-3 font-semibold">Recent uploads</h2>
        {imports.map((i) => (
          <p key={i.id} className="text-sm">
            {i.fileName} · {i.rowsOk} ok · {i.rowsFailed} failed · {i.createdAt.toLocaleString("en-IN")}
            {i.errors && <span className="block whitespace-pre-wrap text-xs text-red-700">{i.errors}</span>}
          </p>
        ))}
      </div>

      {products.length > 0 && (
        <form action={removeAllProducts} className={`${card} flex flex-wrap items-center justify-between gap-4`}>
          <p className="text-sm text-shuttle">
            Remove every cracker from the catalogue. The site goes back to Coming Soon. You can upload the list again later.
          </p>
          <RemoveCatalogueButton />
        </form>
      )}

      {target && (
        <div className={`${card} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Open pictures for “{target.nameEn}”</h2>
              <p className="text-xs text-shuttle">From Wikimedia Commons. Each picture keeps its licence and author.</p>
            </div>
            <Link href="/admin/catalogue" className="text-sm text-gold">Close</Link>
          </div>

          {searchFailed && <p className="text-sm text-red-700">Search is not reachable right now. Upload your own picture below.</p>}
          {!searchFailed && found.length === 0 && (
            <p className="text-sm text-shuttle">No open pictures found for this name. Upload your own picture below.</p>
          )}

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((pic) => (
              <li key={pic.pageUrl} className="flex flex-col gap-3 rounded-[12px] ring-1 ring-black/5 shadow-sm p-3">
                <div className="flex h-40 items-center justify-center overflow-hidden rounded-[10px] bg-section">
                  <img src={pic.thumbUrl} alt="" className="h-full w-full object-contain" />
                </div>
                <p className="truncate text-sm font-semibold" title={pic.title}>{pic.title}</p>
                <p className="text-xs text-shuttle">{pic.license} · {pic.author}</p>
                <form action={useOpenPicture} className="mt-auto">
                  <input type="hidden" name="productId" value={target.id} />
                  <input type="hidden" name="thumbUrl" value={pic.thumbUrl} />
                  <input type="hidden" name="pageUrl" value={pic.pageUrl} />
                  <input type="hidden" name="license" value={pic.license} />
                  <input type="hidden" name="author" value={pic.author} />
                  <button className={btn}>Use this picture</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={`${card} space-y-4`}>
        <div>
          <h2 className="font-semibold">Cracker pictures</h2>
          <p className="text-sm text-shuttle">
            Find an open picture for each cracker, or upload your own. JPG, PNG or WEBP, up to 3 MB. Pictures show on the Crackers Catalogue page.
          </p>
        </div>
        <ul className="space-y-3">
          {products.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 rounded-[12px] ring-1 ring-black/5 shadow-sm p-3 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-section">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt="" className="h-full w-full object-contain" />
                ) : (
                  <span className="text-[10px] text-shuttle">No picture</span>
                )}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-semibold">{p.nameEn}</p>
                <p className="text-xs text-shuttle">
                  {p.code} {p.active ? "" : "· (hidden)"}
                </p>
                {p.imageCredit && <p className="truncate text-[11px] text-shuttle">{p.imageCredit}</p>}
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <Link href={`/admin/catalogue?find=${p.id}`} className="text-sm text-gold">
                  Find open picture
                </Link>
                <form action={uploadProductImage} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input type="hidden" name="productId" value={p.id} />
                  <input type="file" name="image" required accept="image/jpeg,image/png,image/webp" className="text-xs" />
                  <button className={btn}>Upload my picture</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
        {products.length === 0 && <p className="text-sm text-shuttle">No products yet. Upload the catalogue file first.</p>}
      </div>
    </div>
  );
}
