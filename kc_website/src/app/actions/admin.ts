"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { uploadToStorage } from "@/lib/storage";
import { downloadOpenPicture } from "@/lib/commons";

async function audit(actor: string, action: string, entity: string, entityId: string, detail?: string) {
  await db.auditLog.create({ data: { action, entity, entityId, detail: `${actor}: ${detail ?? ""}` } });
}

export async function verifySubmission(formData: FormData) {
  const { userId } = await requireAdmin();
  const id = String(formData.get("id"));

  const sub = await db.paymentSubmission.findUnique({ where: { id } });
  if (!sub || sub.status !== "PENDING") redirect("/admin/collections?error=not_pending");

  await db.$transaction([
    db.paymentSubmission.update({
      where: { id },
      data: { status: "VERIFIED", verifiedAt: new Date(), verifiedBy: userId },
    }),
    db.paymentSchedule.update({
      where: { id: sub.scheduleId },
      data: { status: "PAID", paidAt: new Date() },
    }),
  ]);

  await audit(userId, "VERIFY_PAYMENT", "PaymentSubmission", id);
  revalidatePath("/admin");
  redirect("/admin/collections?ok=verified");
}

export async function rejectSubmission(formData: FormData) {
  const { userId } = await requireAdmin();
  const id = String(formData.get("id"));
  const reason = String(formData.get("reason") ?? "").trim() || "Not found in bank statement";

  const sub = await db.paymentSubmission.findUnique({ where: { id } });
  if (!sub || sub.status !== "PENDING") redirect("/admin/collections?error=not_pending");

  await db.$transaction([
    db.paymentSubmission.update({
      where: { id },
      data: { status: "REJECTED", rejectReason: reason, verifiedAt: new Date(), verifiedBy: userId },
    }),
    // Put the month back to DUE so the member can resubmit
    db.paymentSchedule.update({
      where: { id: sub.scheduleId },
      data: { status: "DUE" },
    }),
  ]);

  await audit(userId, "REJECT_PAYMENT", "PaymentSubmission", id, reason);
  redirect("/admin/collections?ok=rejected");
}

export async function markKcPaid(formData: FormData) {
  const { userId } = await requireAdmin();
  const scheduleId = String(formData.get("scheduleId"));

  const s = await db.paymentSchedule.findUnique({ where: { id: scheduleId } });
  if (!s || s.status !== "KC_PAYS") redirect("/admin/collections?error=not_kc");

  await db.paymentSchedule.update({
    where: { id: scheduleId },
    data: { status: "PAID", paidAt: new Date() },
  });
  await audit(userId, "KC_PAYOUT", "PaymentSchedule", scheduleId);
  redirect("/admin/collections?ok=kc_paid");
}

export async function updatePlan(formData: FormData) {
  const { userId } = await requireAdmin();
  const id = String(formData.get("id"));

  const totalAmount = Number(formData.get("totalAmount"));
  if (!Number.isInteger(totalAmount) || totalAmount <= 0) redirect("/admin/plans?error=invalid_amount");

  await db.chitPlan.update({
    where: { id },
    data: {
      nameEn: String(formData.get("nameEn") ?? ""),
      nameTa: String(formData.get("nameTa") ?? ""),
      totalAmount,
      shotsFree: Number(formData.get("shotsFree") ?? 0),
      badge: String(formData.get("badge") ?? "").trim() || null,
      active: formData.get("active") === "on",
    },
  });

  await audit(userId, "UPDATE_PLAN", "ChitPlan", id);
  revalidatePath("/plans");
  redirect("/admin/plans?ok=saved");
}

export async function saveCms(formData: FormData) {
  const { userId } = await requireAdmin();
  const keys = [
    "about_en", "about_ta", "contact_address", "contact_phone", "contact_email", "contact_whatsapp",
    "terms_en", "terms_ta",
  ];

  for (const key of keys) {
    const value = String(formData.get(key) ?? "");
    await db.cmsContent.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  await audit(userId, "UPDATE_CMS", "CMS", "all");
  revalidatePath("/", "layout");
  redirect("/admin/cms?ok=saved");
}

// Admin attaches a picture to one cracker. The picture shows on the Crackers Catalogue page.
export async function uploadProductImage(formData: FormData) {
  const { userId } = await requireAdmin();
  const productId = String(formData.get("productId") ?? "");
  const file = formData.get("image");
  const types: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) redirect("/admin/catalogue?error=no_product");
  if (!(file instanceof File) || file.size === 0 || file.size > 3 * 1024 * 1024 || !types[file.type]) {
    redirect("/admin/catalogue?error=bad_image");
  }

  const path = `products/${product.id}-${Date.now()}.${types[file.type]}`;
  const url = await uploadToStorage(path, Buffer.from(await file.arrayBuffer()), file.type);
  if (!url) redirect("/admin/catalogue?error=storage_not_configured");

  await db.product.update({ where: { id: product.id }, data: { imageUrl: url } });
  await audit(userId, "UPDATE_PRODUCT_IMAGE", "Product", product.id);
  revalidatePath("/crackers");
  redirect("/admin/catalogue?ok=image");
}

// Admin picks an open-licence picture found on Wikimedia Commons. We copy it to our storage and keep its licence and author.
export async function useOpenPicture(formData: FormData) {
  const { userId } = await requireAdmin();
  const productId = String(formData.get("productId") ?? "");
  const thumbUrl = String(formData.get("thumbUrl") ?? "");
  const pageUrl = String(formData.get("pageUrl") ?? "");
  const license = String(formData.get("license") ?? "");
  const author = String(formData.get("author") ?? "");

  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) redirect("/admin/catalogue?error=no_product");

  const picture = await downloadOpenPicture(thumbUrl);
  const ext: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  if (!picture || !ext[picture.contentType]) redirect(`/admin/catalogue?find=${productId}&error=download_failed`);

  const path = `products/${product.id}-${Date.now()}.${ext[picture.contentType]}`;
  const url = await uploadToStorage(path, picture.bytes, picture.contentType);
  if (!url) redirect("/admin/catalogue?error=storage_not_configured");

  const credit = `${license} · ${author} · ${pageUrl}`;
  await db.product.update({ where: { id: product.id }, data: { imageUrl: url, imageCredit: credit } });
  await audit(userId, "USE_OPEN_PICTURE", "Product", product.id, credit);
  revalidatePath("/crackers");
  redirect("/admin/catalogue?ok=image");
}

export async function uploadCatalogue(formData: FormData) {
  const { userId } = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) redirect("/admin/catalogue?error=no_file");

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  let fileUrl: string | null = null;
  try {
    fileUrl = await uploadToStorage(`catalogue/${Date.now()}-${file.name}`, buf, file.type || "application/octet-stream");
  } catch (e) {
    console.error("Storage upload failed", e);
  }

  let ok = 0;
  let failed = 0;
  const errors: string[] = [];

  if (["xlsx", "xls", "csv", "txt"].includes(ext)) {
    const wb = XLSX.read(buf, { type: "buffer" });
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]], { defval: "" });

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const code = String(r.code ?? "").trim();
      const nameEn = String(r.name_en ?? "").trim();
      if (!code || !nameEn) {
        failed++;
        errors.push(`Row ${i + 2}: code and name_en are required`);
        continue;
      }

      const priceRaw = String(r.price_inr ?? "").trim();
      const pricePaise = priceRaw === "" ? null : Math.round(Number(priceRaw) * 100);
      const listRaw = String(r.list_price_inr ?? "").trim();
      const listPaise = listRaw === "" ? null : Math.round(Number(listRaw) * 100);
      const stockRaw = String(r.stock ?? "").trim();
      const stock = stockRaw === "" ? null : Number(stockRaw);

      if ((pricePaise !== null && !Number.isFinite(pricePaise)) || (listPaise !== null && !Number.isFinite(listPaise)) || (stock !== null && !Number.isFinite(stock))) {
        failed++;
        errors.push(`Row ${i + 2}: price or stock is not a number`);
        continue;
      }

      const data = {
        nameEn,
        nameTa: String(r.name_ta ?? "").trim() || null,
        category: String(r.category ?? "").trim() || null,
        pricePaise,
        listPricePaise: listPaise,
        stock,
        active: String(r.active ?? "yes").trim().toLowerCase() !== "no",
      };
      await db.product.upsert({ where: { code }, create: { code, ...data }, update: data });
      ok++;
    }
  } else {
    errors.push("Saved as an attachment only. Products are imported from .xlsx, .xls, .csv, or comma-separated .txt files.");
  }

  await db.catalogueImport.create({
    data: { fileName: file.name, fileUrl, rowsOk: ok, rowsFailed: failed, errors: errors.join("\n") || null },
  });
  await audit(userId, "CATALOGUE_UPLOAD", "CatalogueImport", file.name, `${ok} ok, ${failed} failed`);
  revalidatePath("/crackers");
  redirect("/admin/catalogue?ok=uploaded");
}

// Removes one of a member's plans. The plan leaves the member's dashboard; its payment records are kept.
export async function removeMembershipAction(formData: FormData) {
  const { userId } = await requireAdmin();
  const id = String(formData.get("id"));

  const m = await db.membership.findUnique({ where: { id } });
  if (!m || m.status !== "ACTIVE") redirect("/admin/users?error=not_active");

  await db.membership.update({ where: { id }, data: { status: "CANCELLED" } });
  await audit(userId, "REMOVE_PLAN", "Membership", id);
  revalidatePath("/dashboard");
  revalidatePath("/admin/users");
  redirect("/admin/users?ok=removed");
}

// Removes every cracker so the site goes back to Coming Soon. The uploaded CSV can be imported again later.
export async function removeAllProducts() {
  const { userId } = await requireAdmin();
  const { count } = await db.product.deleteMany({});
  await audit(userId, "REMOVE_CATALOGUE", "Product", "all", `${count} products removed`);
  revalidatePath("/");
  revalidatePath("/crackers");
  revalidatePath("/admin/catalogue");
  redirect("/admin/catalogue?ok=removed");
}
