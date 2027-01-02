import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "crypto";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const accessCode = body.accessCode;
    const qrToken = body.qrToken;

    if (!accessCode || typeof accessCode !== "string") {
      return NextResponse.json(
        { error: "Access Code daliyega." },
        { status: 400 }
      );
    }

    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!secret || !url) {
      throw new Error("Server configuration missing");
    }

    let qrCustomerId: number | null = null;

    if (qrToken) {
      if (typeof qrToken !== "string") {
        return NextResponse.json({ error: "Invalid QR Code." }, { status: 401 });
      }

      const parts = qrToken.split(".");
      if (parts.length !== 2) {
        return NextResponse.json({ error: "Invalid QR Code." }, { status: 401 });
      }

      const [qrPayload, receivedSignature] = parts;

      const expectedSignature = createHmac("sha256", secret)
        .update(qrPayload)
        .digest("base64url");

      const expected = Buffer.from(expectedSignature);
      const received = Buffer.from(receivedSignature);

      if (
        expected.length !== received.length ||
        !timingSafeEqual(expected, received)
      ) {
        return NextResponse.json({ error: "Invalid QR Code." }, { status: 401 });
      }

      let qrData;

      try {
        qrData = JSON.parse(
          Buffer.from(qrPayload, "base64url").toString("utf8")
        );
      } catch {
        return NextResponse.json({ error: "Invalid QR Code." }, { status: 401 });
      }

      if (
        qrData.version !== 1 ||
        !Number.isInteger(qrData.customerId) ||
        !Number.isFinite(qrData.exp) ||
        qrData.exp < Date.now()
      ) {
        return NextResponse.json(
          { error: "QR Code expired or invalid." },
          { status: 401 }
        );
      }

      qrCustomerId = qrData.customerId;
    }

    const supabase = createClient(url, secret);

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

    if (qrCustomerId !== null && data.id !== qrCustomerId) {
      return NextResponse.json(
        { error: "Yeh Access Code is QR ke liye nahi hai." },
        { status: 401 }
      );
    }

    const sessionPayload = Buffer.from(
      JSON.stringify({
        customerId: data.id,
        exp: Date.now() + 24 * 60 * 60 * 1000,
      })
    ).toString("base64url");

    const sessionSignature = createHmac("sha256", secret)
      .update(sessionPayload)
      .digest("base64url");

    const response = NextResponse.json({
      success: true,
      message: "Access Code verified successfully!",
    });

    response.cookies.set(
      "customer_session",
      `${sessionPayload}.${sessionSignature}`,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      }
    );

    return response;
  } catch (error) {
    console.error("Customer login error:", error);

    return NextResponse.json(
      { error: "Server error. Dobara koshish kijiye." },
      { status: 500 }
    );
  }
}
