import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";
import { slugifyArabicOrLatin } from "@/lib/utils/format";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ products: [], configured: false });
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data ?? [], configured: true });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });
  }

  const body = await req.json();
  const name = String(body?.name ?? "").trim();
  const price = Number(body?.price ?? 0);

  if (!name || price <= 0) {
    return NextResponse.json({ error: "يرجى إدخال اسم المنتج والسعر" }, { status: 400 });
  }

  const slug = body?.slug ? String(body.slug).trim() : `${slugifyArabicOrLatin(name)}-${Date.now().toString(36)}`;

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      slug,
      name,
      subtitle: String(body?.subtitle ?? ""),
      description: String(body?.description ?? ""),
      category: body?.category ?? "tracksuits",
      collection_tag: body?.collection_tag ?? "trending",
      price,
      compare_at_price: body?.compare_at_price ? Number(body.compare_at_price) : null,
      images: Array.isArray(body?.images) && body.images.length ? body.images : ["/images/logo.jpg"],
      badge_text: body?.badge_text || null,
      is_active: true,
    })
    .select()
    .single();

  if (error || !product) {
    return NextResponse.json({ error: error?.message || "تعذر إضافة المنتج" }, { status: 400 });
  }

  const variants = Array.isArray(body?.variants) ? body.variants : [];
  if (variants.length > 0) {
    const rows = variants.map((v: { size: string; color_name: string; color_hex: string; stock: number }, idx: number) => ({
      product_id: product.id,
      size: v.size || "L",
      color_name: v.color_name || "أسود",
      color_hex: v.color_hex || "#161C20",
      sku: `HT-${product.id.slice(0, 4).toUpperCase()}-${idx + 1}-${Date.now().toString(36).slice(-3)}`,
      stock: Number(v.stock ?? 0),
      is_active: true,
    }));
    await supabase.from("product_variants").insert(rows);
  }

  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });
  }

  const body = await req.json();
  if (body?.add_variant) {
    const v = body.add_variant;
    const productId = String(v.product_id ?? "");
    if (!productId || !v.size || !v.color_name) {
      return NextResponse.json({ error: "بيانات المقاس واللون مطلوبة" }, { status: 400 });
    }
    const { error } = await supabase.from("product_variants").insert({
      product_id: productId,
      size: String(v.size).trim(),
      color_name: String(v.color_name).trim(),
      color_hex: String(v.color_hex || "#161C20"),
      sku: `HT-${productId.slice(0, 4).toUpperCase()}-${Date.now().toString(36).slice(-4)}`,
      stock: Math.max(0, Number(v.stock ?? 0)),
      is_active: true,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body?.variant_id) {
    const { error } = await supabase
      .from("product_variants")
      .update({ stock: Number(body.stock ?? 0) })
      .eq("id", body.variant_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body?.product_id && body?.sort_order !== undefined) {
    const { error } = await supabase
      .from("products")
      .update({ sort_order: Number(body.sort_order) })
      .eq("id", body.product_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body?.product_id) {
    const { error } = await supabase
      .from("products")
      .update({ is_active: Boolean(body.is_active) })
      .eq("id", body.product_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "طلب غير مكتمل" }, { status: 400 });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "معرف المنتج مطلوب" }, { status: 400 });

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
