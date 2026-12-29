
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import JSZip from "jszip";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const adminId = "cefd8687-47c8-45cf-a89e-d8df6242a87c";

function makeSafeName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers
      .get("authorization")
      ?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Login required" },
        { status: 401 }
      );
    }

    const authClient = createClient(supabaseUrl, anonKey);
    const { data: userData, error: authError } =
      await authClient.auth.getUser(token);

    if (authError || userData.user?.id !== adminId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const customerId = Number(body.customerId);

    if (!Number.isSafeInteger(customerId) || customerId < 1) {
      return NextResponse.json(
        { error: "Invalid customer ID" },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("customer_name, event_name")
      .eq("id", customerId)
      .single();

    if (customerError || !customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    const { data: photos, error } = await supabase
      .from("photo_selections")
      .select("id, photo_path")
      .eq("customer_id", customerId)
      .eq("selected", true);

    if (error) throw error;

    if (!photos || photos.length === 0) {
      return NextResponse.json(
        { error: "No selected photos found" },
        { status: 404 }
      );
    }

    if (photos.length > 500) {
      return NextResponse.json(
        { error: "Too many photos" },
        { status: 400 }
      );
    }

    const zip = new JSZip();
    const folder = zip.folder("Selected Photos");

    if (!folder) {
      throw new Error("ZIP folder could not be created");
    }

    let addedCount = 0;

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];

      const { data, error: downloadError } = await supabase.storage
        .from("Open Sky Photography")
        .download(photo.photo_path);

      if (downloadError || !data) {
        console.error("Photo download error:", downloadError);
        continue;
      }

      const filename =
        photo.photo_path.split("/").pop() || `photo-${i + 1}.jpg`;

      folder.file(`${i + 1}-${filename}`, data);
      addedCount++;
    }

    if (addedCount === 0) {
      return NextResponse.json(
        { error: "No photos could be downloaded from storage." },
        { status: 500 }
      );
    }

    const zipData = await zip.generateAsync({
      type: "uint8array",
      compression: "DEFLATE",
    });

    const zipArrayBuffer = new ArrayBuffer(zipData.byteLength);
    new Uint8Array(zipArrayBuffer).set(zipData);

    const zipBlob = new Blob([zipArrayBuffer], {
      type: "application/zip",
    });

    const customerName = makeSafeName(customer.customer_name || "Customer");
    const eventName = makeSafeName(customer.event_name || "Event");

    const zipFilename =
      `${customerName}-${eventName}-Selected-Photos.zip`;

    return new NextResponse(zipBlob, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${zipFilename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("ZIP download error:", error);

    return NextResponse.json(
      { error: "ZIP download failed" },
      { status: 500 }
    );
  }
}
