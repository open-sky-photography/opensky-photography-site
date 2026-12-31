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

export async function GET(request: NextRequest) {
  try {
    const supabase = await verifyAdmin(request);

    if (!supabase) {
      return NextResponse.json(
        { error: "Admin login required." },
        { status: 401 }
      );
    }

    const { data: customers, error: customerError } = await supabase
      .from("customers")
      .select(
        "id, customer_name, mobile, event_name, event_date, selection_limit, selection_submitted, submitted_at"
      )
      .order("id", { ascending: false });

    if (customerError) throw customerError;

    const { data: photos, error: photoError } = await supabase
      .from("photo_selections")
      .select("id, customer_id, photo_path")
      .eq("selected", true);

    if (photoError) throw photoError;

    return NextResponse.json({
      customers: customers || [],
      photos: photos || [],
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return NextResponse.json(
      { error: "Dashboard load nahi hua." },
      { status: 500 }
    );
  }
}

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

    // Admin: Reopen customer photo selection
    if (body.action === "reopen_selection") {
      const customerId = Number(body.customer_id);

      if (!Number.isSafeInteger(customerId) || customerId <= 0) {
        return NextResponse.json(
          { error: "Invalid customer ID." },
          { status: 400 }
        );
      }

      const { data: customer, error } = await supabase
        .from("customers")
        .update({
          selection_submitted: false,
          submitted_at: null,
        })
        .eq("id", customerId)
        .select("id, customer_name, selection_submitted")
        .maybeSingle();

      if (error) throw error;

      if (!customer) {
        return NextResponse.json(
          { error: "Customer nahi mila." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        customer,
        message: "Photo selection dobara open kar diya gaya hai.",
      });
    }

    // Admin: Add new customer
    const customer_name = String(body.customer_name || "").trim();
    const mobile = String(body.mobile || "").trim();
    const event_name = String(body.event_name || "").trim();
    const event_date = String(body.event_date || "").trim();
    const access_code = String(body.access_code || "").trim();
    const selection_limit = Number(body.selection_limit);

    if (
      !customer_name ||
      !mobile ||
      !event_name ||
      !event_date ||
      !access_code ||
      !Number.isSafeInteger(selection_limit) ||
      selection_limit < 1
    ) {
      return NextResponse.json(
        { error: "Customer ki sabhi details sahi bhariye." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("customers")
      .insert({
        customer_name,
        mobile,
        event_name,
        event_date,
        selection_limit,
        access_code,
      })
      .select(
        "id, customer_name, mobile, event_name, event_date, selection_limit"
      )
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      customer: data,
      message: "Customer successfully added.",
    });
  } catch (error) {
    console.error("Admin customers POST error:", error);

    return NextResponse.json(
      { error: "Request complete nahi hua. Server error." },
      { status: 500 }
    );
  }
}