import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac } from "crypto";

const ADMIN_ID = "cefd8687-47c8-45cf-a89e-d8df6242a87c";

function getConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error("Server configuration missing");
  }

  return { url, anonKey, serviceKey };
}

async function verifyAdmin(request: NextRequest) {
  const { url, anonKey, serviceKey } = getConfig();

  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) return null;

  const authClient = createClient(url, anonKey);
  const { data, error } = await authClient.auth.getUser(token);

  if (error || data.user?.id !== ADMIN_ID) return null;

  return createClient(url, serviceKey);
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await verifyAdmin(request);

    if (!supabase) {
      return NextResponse.json(
        { error: "Admin login required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = Number(body.customerId);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid customer ID" },
        { status: 400 }
      );
    }

    const { data: customer, error } = await supabase
      .from("customers")
      .select("id")
      .eq("id", id)
      .single();

    if (error || !customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    const { serviceKey } = getConfig();

    const payload = Buffer.from(
      JSON.stringify({
        version: 1,
        customerId: customer.id,
        exp: Date.now() + 2 * 365 * 24 * 60 * 60 * 1000,
      })
    ).toString("base64url");

    const signature = createHmac("sha256", serviceKey)
      .update(payload)
      .digest("base64url");

    const qrToken = `${payload}.${signature}`;

    const galleryUrl = new URL("/customer", request.url);
    galleryUrl.searchParams.set("qr", qrToken);

    return NextResponse.json({
      success: true,
      url: galleryUrl.toString(),
    });
  } catch (error) {
    console.error("Customer QR error:", error);

    return NextResponse.json(
      { error: "QR link generate nahi hua." },
      { status: 500 }
    );
  }
}
