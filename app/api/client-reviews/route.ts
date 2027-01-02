import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      throw new Error("Server configuration missing");
    }

    const supabase = createClient(url, serviceKey);

    const { data, error } = await supabase
      .from("client_reviews")
      .select("id, customer_name, review_text, rating, created_at")
      .eq("is_approved", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      reviews: data || [],
    });
  } catch (error) {
    console.error("Public reviews error:", error);

    return NextResponse.json(
      { error: "Reviews load nahi hue." },
      { status: 500 }
    );
  }
}