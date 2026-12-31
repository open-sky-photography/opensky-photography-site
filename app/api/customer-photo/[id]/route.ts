
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "crypto";
import sharp from "sharp";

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

  let session: CustomerSession;

  try {
    session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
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

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const customerId = await getCustomerId();
    const { id } = await context.params;
    const photoId = Number(id);

    if (!Number.isSafeInteger(photoId) || photoId <= 0) {
      return new NextResponse("Invalid photo", { status: 400 });
    }

    const supabase = getSupabase();

    const { data: photo, error: photoError } = await supabase
      .from("photo_selections")
      .select("photo_path")
      .eq("id", photoId)
      .eq("customer_id", customerId)
      .single();

    if (photoError || !photo) {
      return new NextResponse("Photo not found", { status: 404 });
    }

    const { data: file, error: downloadError } = await supabase.storage
      .from("Open Sky Photography")
      .download(photo.photo_path);

    if (downloadError || !file) {
      throw new Error("Original photo download failed");
    }

    const originalBuffer = Buffer.from(await file.arrayBuffer());

    if (originalBuffer.length > 20 * 1024 * 1024) {
      return new NextResponse("Photo too large", { status: 413 });
    }

    const watermark = Buffer.from(`
      <svg width="1200" height="180" xmlns="http://www.w3.org/2000/svg">
        <rect width="1200" height="180" fill="none"/>
        <text
          x="600"
          y="110"
          font-size="58"
          font-family="sans-serif"
          font-weight="bold"
          text-anchor="middle"
          fill="white"
          fill-opacity="0.70"
          stroke="black"
          stroke-opacity="0.60"
          stroke-width="2"
          paint-order="stroke"
        >OPEN SKY PHOTOGRAPHY</text>
      </svg>
    `);

    const preview = await sharp(originalBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .composite([
        {
          input: watermark,
          gravity: "center",
        },
      ])
      .jpeg({ quality: 78 })
      .toBuffer();

    return new NextResponse(new Uint8Array(preview), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Customer photo error:", error);

    return new NextResponse("Photo load nahi hui", {
      status: 500,
    });
  }
}
