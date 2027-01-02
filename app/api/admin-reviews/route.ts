import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const ADMIN_ID = "cefd8687-47c8-45cf-a89e-d8df6242a87c";

function getServerConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error("Server configuration missing");
  }

  return { url, anonKey, serviceKey };
}

async function verifyAdmin(request: NextRequest) {
  const { url, anonKey, serviceKey } = getServerConfig();

  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) return null;

  const authClient = createClient(url, anonKey);
  const { data, error } = await authClient.auth.getUser(token);

  if (error || data.user?.id !== ADMIN_ID) {
    return null;
  }

  return createClient(url, serviceKey);
}

// GET: सभी Reviews प्राप्त करें
export async function GET(request: NextRequest) {
  try {
    const supabase = await verifyAdmin(request);

    if (!supabase) {
      return NextResponse.json(
        { error: "Admin login required." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("client_reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ reviews: data || [] });
  } catch (error) {
    console.error("Reviews GET error:", error);

    return NextResponse.json(
      { error: "Reviews load nahi hue." },
      { status: 500 }
    );
  }
}

// POST: Review जोड़ना, Approve करना या Delete करना
export async function POST(request: NextRequest) {
  try {
    const supabase = await verifyAdmin(request);

    if (!supabase) {
      return NextResponse.json(
        { error: "Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    // नया Review जोड़ना
    if (body.action === "add") {
      const customer_name = String(body.customer_name || "").trim();
      const review_text = String(body.review_text || "").trim();
      const rating = Number(body.rating || 5);

      if (
        !customer_name ||
        !review_text ||
        customer_name.length > 100 ||
        review_text.length > 1000 ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5
      ) {
        return NextResponse.json(
          { error: "Review details sahi bhariye." },
          { status: 400 }
        );
      }

      const { data, error } = await supabase
        .from("client_reviews")
        .insert({
          customer_name,
          review_text,
          rating,
          is_approved: false,
        })
        .select("*")
        .single();

      if (error) throw error;

      return NextResponse.json({
        success: true,
        review: data,
        message: "Review successfully added.",
      });
    }

    // Review Approve या Unapprove करना
    if (body.action === "approval") {
      const id = Number(body.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return NextResponse.json(
          { error: "Invalid review ID." },
          { status: 400 }
        );
      }

      const { data, error } = await supabase
        .from("client_reviews")
        .update({ is_approved: body.is_approved === true })
        .eq("id", id)
        .select("*")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return NextResponse.json(
          { error: "Review nahi mila." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        review: data,
      });
    }

    // Review Delete करना
    if (body.action === "delete") {
      const id = Number(body.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return NextResponse.json(
          { error: "Invalid review ID." },
          { status: 400 }
        );
      }

      const { error } = await supabase
        .from("client_reviews")
        .delete()
        .eq("id", id);

      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: "Review deleted successfully.",
      });
    }

    return NextResponse.json(
      { error: "Invalid action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Reviews POST error:", error);

    return NextResponse.json(
      { error: "Review operation complete nahi hua." },
      { status: 500 }
    );
  }
}