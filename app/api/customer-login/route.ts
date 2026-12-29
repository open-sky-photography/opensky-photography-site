
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac } from "crypto";

export async function POST(request: Request) {
  try {
    const { accessCode } = await request.json();

    if (!accessCode || typeof accessCode !== "string") {
      return NextResponse.json(
        { error: "Access Code daliyega." },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data, error } = await supabase
      .from("customers")
      .select("id, customer_name")
      .eq("access_code", accessCode.trim())
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(
        { error: "Galat Access Code." },
        { status: 401 }
      );
    }

    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    if (!secret) {
      throw new Error("Server configuration missing");
    }

    const payload = Buffer.from(
      JSON.stringify({
        customerId: data.id,
        exp: Date.now() + 24 * 60 * 60 * 1000,
      })
    ).toString("base64url");

    const signature = createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const response = NextResponse.json({
      success: true,
      message: "Access Code verified successfully!",
    });

    response.cookies.set("customer_session", `${payload}.${signature}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Server error. Dobara koshish kijiye." },
      { status: 500 }
    );
  }
}
