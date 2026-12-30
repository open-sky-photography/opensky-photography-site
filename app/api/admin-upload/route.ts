import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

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

export async function POST(request: NextRequest) {
  try {
    const supabase = await verifyAdmin(request);

    if (!supabase) {
      return NextResponse.json(
        { error: "Admin login required" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const customerId = Number(formData.get("customerId"));
    const files = formData.getAll("files");

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return NextResponse.json(
        { error: "Invalid customer ID" },
        { status: 400 }
      );
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Please select photos" },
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
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    let uploaded = 0;

    for (const item of files) {
      if (!(item instanceof File)) continue;

      const file = item;

      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Only image files are allowed" },
          { status: 400 }
        );
      }

      if (file.size > 20 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Each photo must be under 20 MB" },
          { status: 400 }
        );
      }

      const extension = file.name.split(".").pop() || "jpg";
      const filePath = `${customerId}/${randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("Open Sky Photography")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: uploadError.message },
          { status: 500 }
        );
      }

      const { error: insertError } = await supabase
        .from("photo_selections")
        .insert({
          customer_id: customerId,
          photo_path: filePath,
          selected: false,
        });

      if (insertError) {
        await supabase.storage
          .from("Open Sky Photography")
          .remove([filePath]);

        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );
      }

      uploaded++;
    }

    if (uploaded === 0) {
      return NextResponse.json(
        { error: "No valid image files found" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      uploaded,
      message: "Photos uploaded successfully",
    });
  } catch (error) {
    console.error("Admin upload error:", error);

    return NextResponse.json(
      { error: "Photo upload failed. Please try again." },
      { status: 500 }
    );
  }
}