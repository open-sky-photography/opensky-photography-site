
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function UploadPage() {
  const [customerId, setCustomerId] = useState("1");
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function uploadPhotos() {
    if (!customerId || !files || files.length === 0) {
      setMessage("Customer ID aur photos select kijiye.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { data: userData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !userData.user) {
        setMessage("Admin login nahi hai. Pehle login kijiye.");
        return;
      }

      let uploaded = 0;

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setMessage("Sirf image files upload kijiye.");
          return;
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const filePath =
          `customer-${customerId}/${Date.now()}-${uploaded}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("Open Sky Photography")
          .upload(filePath, file, { upsert: false });

        if (uploadError) {
          setMessage("Upload Error: " + uploadError.message);
          return;
        }

        const { error: insertError } = await supabase
          .from("photo_selections")
          .insert({
            customer_id: Number(customerId),
            photo_path: filePath,
            selected: false,
          });

        if (insertError) {
          setMessage(
            "Photo upload ho gayi, lekin database entry nahi bani: " +
              insertError.message
          );
          return;
        }

        uploaded++;
      }

      setMessage(`${uploaded} photos successfully upload ho gayi!`);
      setFiles(null);
    } catch {
      setMessage("Kuch error aaya. Dobara check kijiye.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 700, margin: "auto", padding: 25 }}>
      <h1>Open Sky Photography</h1>
      <h2>Wedding Photo Upload</h2>

      <label>Customer ID</label>
      <input
        type="number"
        value={customerId}
        onChange={(e) => setCustomerId(e.target.value)}
        style={{ display: "block", padding: 12, width: "100%", margin: "10px 0 20px" }}
      />

      <label>Select Wedding Photos</label>
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => setFiles(e.target.files)}
        style={{ display: "block", margin: "15px 0" }}
      />

      {files && <p>{files.length} photos selected</p>}

      <button
        onClick={uploadPhotos}
        disabled={loading}
        style={{
          padding: 14,
          background: "#111827",
          color: "white",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        {loading ? "Uploading..." : "Upload Photos"}
      </button>

      {message && <p style={{ marginTop: 20 }}>{message}</p>}
    </main>
  );
}
