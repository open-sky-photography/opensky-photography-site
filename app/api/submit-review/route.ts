import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration missing." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const customerName =
      typeof body.customer_name === "string"
        ? body.customer_name.trim()
        : "";

    const reviewText =
      typeof body.review_text === "string"
        ? body.review_text.trim()
        : "";

    const rating = Number(body.rating);

    if (customerName.length < 2 || customerName.length > 100) {
      return NextResponse.json(
        { error: "Name 2 से 100 characters के बीच होना चाहिए।" },
        { status: 400 }
      );
    }

    if (reviewText.length < 10 || reviewText.length > 1000) {
      return NextResponse.json(
        { error: "Review 10 से 1000 characters के बीच लिखें।" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "कृपया 1 से 5 स्टार Rating चुनें।" },
        { status: 400 }
      );
    }

    const supabase = createClient(url, serviceKey);

    const { error } = await supabase
      .from("client_reviews")
      .insert({
        customer_name: customerName,
        review_text: reviewText,
        rating,
        is_approved: false,
      });

    if (error) {
      console.error("Submit review error:", error);

      return NextResponse.json(
        { error: "Review submit नहीं हुआ। कृपया दोबारा कोशिश करें।" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "आपका Review सफलतापूर्वक जमा हो गया है। Admin की मंजूरी के बाद प्रकाशित होगा।",
    });
  } catch (error) {
    console.error("Review API error:", error);

    return NextResponse.json(
      { error: "कुछ गलत हुआ। कृपया दोबारा कोशिश करें।" },
      { status: 500 }
    );
  }
}