import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "crypto";

async function getCustomerId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("customer_session")?.value;

  if (!token) throw new Error("Login required");

  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Server configuration missing");

  const parts = token.split(".");
  if (parts.length !== 2) throw new Error("Invalid session");

  const [payload, signature] = parts;

  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest();

  const actual = Buffer.from(signature, "base64url");

  if (
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  ) {
    throw new Error("Invalid session");
  }

  const session = JSON.parse(
    Buffer.from(payload, "base64url").toString("utf8")
  );

  if (
    !Number.isInteger(session.customerId) ||
    !Number.isFinite(session.exp) ||
    session.exp < Date.now()
  ) {
    throw new Error("Session expired");
  }

  return session.customerId as number;
}

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secret) {
    throw new Error("Server configuration missing");
  }

  return createClient(url, secret);
}

export async function GET() {
  try {
    const customerId = await getCustomerId();
    const supabase = getSupabase();

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("selection_limit, selection_submitted")
      .eq("id", customerId)
      .single();

    if (customerError) throw customerError;

    const { data, error } = await supabase
      .from("photo_selections")
      .select("id, photo_path, selected")
      .eq("customer_id", customerId);

    if (error) throw error;

    const photos = await Promise.all(
      (data || []).map(async (photo) => {
        const { data: signed, error: signError } =
          await supabase.storage
            .from("Open Sky Photography")
            .createSignedUrl(photo.photo_path, 3600);

        if (signError || !signed) return null;

        return {
          id: photo.id,
          url: signed.signedUrl,
          selected: photo.selected ?? false,
        };
      })
    );

    return NextResponse.json({
      photos: photos.filter(Boolean),
      limit: customer.selection_limit ?? 220,
      submitted: customer.selection_submitted ?? false,
    });
  } catch {
    return NextResponse.json(
      { error: "Session invalid hai. Dobara Login kijiye." },
      { status: 401 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const customerId = await getCustomerId();
    const supabase = getSupabase();

    const body = await request.json();

    // FINAL SUBMIT
    if (body.action === "submit") {
      const { data: customer, error: customerError } = await supabase
        .from("customers")
        .select("selection_submitted")
        .eq("id", customerId)
        .single();

      if (customerError) throw customerError;

      if (customer.selection_submitted) {
        return NextResponse.json(
          { error: "Selection pehle hi submit ho chuka hai." },
          { status: 400 }
        );
      }

      const { data: selectedPhotos, error: selectedError } =
        await supabase
          .from("photo_selections")
          .select("id")
          .eq("customer_id", customerId)
          .eq("selected", true);

      if (selectedError) throw selectedError;

      if (!selectedPhotos || selectedPhotos.length === 0) {
        return NextResponse.json(
          { error: "Pehle kam se kam ek photo select kijiye." },
          { status: 400 }
        );
      }

      const { error: updateError } = await supabase
        .from("customers")
        .update({ selection_submitted: true })
        .eq("id", customerId)
        .eq("selection_submitted", false);

      if (updateError) throw updateError;

      return NextResponse.json({
        success: true,
        submitted: true,
        message: "Aapki photo selection successfully submit ho gayi hai.",
      });
    }

    // NORMAL PHOTO SELECTION
    const id = Number(body.id);
    const selected = body.selected;

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof selected !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Invalid photo selection." },
        { status: 400 }
      );
    }

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("selection_limit, selection_submitted")
      .eq("id", customerId)
      .single();

    if (customerError) throw customerError;

    if (customer.selection_submitted) {
      return NextResponse.json(
        { error: "Final Submit ho chuka hai. Ab selection change nahi kar sakte." },
        { status: 403 }
      );
    }

    if (selected) {
      const { count, error: countError } = await supabase
        .from("photo_selections")
        .select("id", { count: "exact", head: true })
        .eq("customer_id", customerId)
        .eq("selected", true);

      if (countError) throw countError;

      const limit = customer.selection_limit ?? 220;

      if ((count ?? 0) >= limit) {
        return NextResponse.json(
          { error: `Selection limit ${limit} photos hai.` },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabase
      .from("photo_selections")
      .update({ selected })
      .eq("id", id)
      .eq("customer_id", customerId)
      .select("id, selected")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Photo nahi mili." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      id: data.id,
      selected: data.selected,
    });
  } catch {
    return NextResponse.json(
      { error: "Selection save nahi hua. Dobara login kijiye." },
      { status: 401 }
    );
  }
}