import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "crypto";

type CustomerSession = {
  customerId: number;
  exp: number;
};

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Server configuration missing");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function getCustomerId(): Promise<number> {
  const cookieStore = await cookies();
  const token = cookieStore.get("customer_session")?.value;

  if (!token) {
    throw new Error("Login required");
  }

  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret) {
    throw new Error("Server configuration missing");
  }

  const parts = token.split(".");

  if (parts.length !== 2) {
    throw new Error("Invalid session");
  }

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

  let session: CustomerSession;

  try {
    session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as CustomerSession;
  } catch {
    throw new Error("Invalid session");
  }

  if (
    !Number.isSafeInteger(session.customerId) ||
    session.customerId <= 0 ||
    !Number.isFinite(session.exp) ||
    session.exp < Date.now()
  ) {
    throw new Error("Session expired");
  }

  return session.customerId;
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

    if (customerError) {
      throw customerError;
    }

    const { data: photos, error: photoError } = await supabase
      .from("photo_selections")
      .select("id, photo_path, selected")
      .eq("customer_id", customerId)
      .order("id", { ascending: false });

    if (photoError) {
      throw photoError;
    }

    const result = await Promise.all(
      (photos || []).map(async (photo) => {
        const { data, error } = await supabase.storage
          .from("Open Sky Photography")
          .createSignedUrl(photo.photo_path, 3600);

        if (error || !data) {
          return null;
        }

        return {
          id: photo.id,
          url: data.signedUrl,
          selected: photo.selected ?? false,
        };
      })
    );

    return NextResponse.json({
      photos: result.filter((photo) => photo !== null),
      limit: customer.selection_limit ?? 220,
      submitted: customer.selection_submitted ?? false,
    });
  } catch (error) {
    console.error("Gallery GET error:", error);

    return NextResponse.json(
      { error: "Gallery load nahi hui. Dobara login kijiye." },
      { status: 401 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const customerId = await getCustomerId();
    const supabase = getSupabase();

    let body: {
      action?: string;
      id?: number;
      selected?: boolean;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400 }
      );
    }

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("selection_limit, selection_submitted")
      .eq("id", customerId)
      .single();

    if (customerError) {
      throw customerError;
    }

    if (customer.selection_submitted) {
      return NextResponse.json(
        { error: "Final Submit ho chuka hai. Selection locked hai." },
        { status: 403 }
      );
    }

    if (body.action === "submit") {
      const { count, error: countError } = await supabase
        .from("photo_selections")
        .select("id", { count: "exact", head: true })
        .eq("customer_id", customerId)
        .eq("selected", true);

      if (countError) {
        throw countError;
      }

      if (!count || count < 1) {
        return NextResponse.json(
          { error: "Pehle kam se kam ek photo select kijiye." },
          { status: 400 }
        );
      }

      const { data: updated, error: updateError } = await supabase
        .from("customers")
        .update({
          selection_submitted: true,
          submitted_at: new Date().toISOString(),
        })
        .eq("id", customerId)
        .eq("selection_submitted", false)
        .select("id")
        .maybeSingle();

      if (updateError) {
        throw updateError;
      }

      if (!updated) {
        return NextResponse.json(
          { error: "Selection pehle hi submit ho chuka hai." },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        submitted: true,
        message: "Aapki photo selection successfully submit ho gayi hai.",
      });
    }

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

    if (selected) {
      const { count, error: countError } = await supabase
        .from("photo_selections")
        .select("id", { count: "exact", head: true })
        .eq("customer_id", customerId)
        .eq("selected", true);

      if (countError) {
        throw countError;
      }

      const limit = customer.selection_limit ?? 220;

      if ((count ?? 0) >= limit) {
        return NextResponse.json(
          { error: `Selection limit ${limit} photos hai.` },
          { status: 400 }
        );
      }
    }

    const { data: updatedPhoto, error: updateError } = await supabase
      .from("photo_selections")
      .update({ selected })
      .eq("id", id)
      .eq("customer_id", customerId)
      .select("id, selected")
      .maybeSingle();

    if (updateError) {
      throw updateError;
    }

    if (!updatedPhoto) {
      return NextResponse.json(
        { error: "Photo nahi mili." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      id: updatedPhoto.id,
      selected: updatedPhoto.selected,
    });
  } catch (error) {
    console.error("Gallery POST error:", error);

    return NextResponse.json(
      { error: "Server error. Dobara login kijiye." },
      { status: 500 }
    );
  }
}