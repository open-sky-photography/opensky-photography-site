import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const ADMIN_ID = "cefd8687-47c8-45cf-a89e-d8df6242a87c";

async function verifyAdmin(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error("Server configuration missing");
  }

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
        { error: "Admin login required." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const customerId = Number(formData.get("customerId"));
    const files = formData.getAll("files");

    if (!Number.isSafeInteger(customerId) || customerId < 1) {
      return NextResponse.json(
        { error: "Customer ID sahi nahi hai." },
        { status: 400 }
      );
    }

    if (!files.length || files.some((item) => !(item instanceof File))) {
      return NextResponse.json(
        { error: "Photos select kijiye." },
        { status: 400 }
      );
    }

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("id")
      .eq("id", customerId)
      .single();

    if (customerError || !customer) {
      return NextResponse.json(
        { error: "Customer nahi mila." },
        { status: 404 }
      );
    }

    const uploadedPhotos = [];

    for (const item of files) {
      const file = item as File;

      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Sirf image files upload kar sakte hain." },
          { status: 400 }
        );
      }

      if (file.size > 20 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Ek photo ka size 20 MB se kam hona chahiye." },
          { status: 400 }
        );
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const photoPath = `${customerId}/${randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("Open Sky Photography")
        .upload(photoPath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: photo, error: insertError } = await supabase
        .from("photo_selections")
        .insert({
          customer_id: customerId,
          photo_path: photoPath,
          selected: false,
        })
        .select("id, customer_id, photo_path, selected")
        .single();

      if (insertError) {
        await supabase.storage
          .from("Open Sky Photography")
          .remove([photoPath]);

        throw insertError;
      }

      uploadedPhotos.push(photo);
    }

    return NextResponse.json({
      success: true,
      message: "Photos successfully uploaded.",
      photos: uploadedPhotos,
    });
  } catch (error) {
    console.error("Photo upload error:", error);

    return NextResponse.json(
      { error: "Photo upload nahi ho paya. Dobara try kijiye." },
      { status: 500 }
    );
  }
}