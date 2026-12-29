
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Gallery = {
  id: number;
  customer_id: number;
  gallery_name: string;
  is_active: boolean;
};

export default function GalleriesPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [galleryName, setGalleryName] = useState("");
  const [message, setMessage] = useState("Loading...");

  async function loadGalleries() {
    const { data, error } = await supabase
      .from("galleries")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      setMessage("Error: " + error.message);
      return;
    }

    setGalleries(data || []);
    setMessage("");
  }

  async function addGallery() {
    if (!customerId || !galleryName) {
      setMessage("Customer ID aur Gallery Name bhariye.");
      return;
    }

    const { error } = await supabase.from("galleries").insert({
      customer_id: Number(customerId),
      gallery_name: galleryName,
      is_active: true,
    });

    if (error) {
      setMessage("Error: " + error.message);
      return;
    }

    setCustomerId("");
    setGalleryName("");
    setMessage("Gallery successfully created!");
    await loadGalleries();
  }

  useEffect(() => {
    loadGalleries();
  }, []);

  return (
    <main style={{ padding: 30, maxWidth: 800, margin: "auto" }}>
      <h1>Open Sky Photography</h1>
      <h2>Gallery Management</h2>

      <h3>Create New Gallery</h3>

      <input
        placeholder="Customer ID"
        value={customerId}
        onChange={(e) => setCustomerId(e.target.value)}
        style={{ display: "block", padding: 12, marginBottom: 12, width: "100%" }}
      />

      <input
        placeholder="Gallery Name (e.g. Rahul Wedding)"
        value={galleryName}
        onChange={(e) => setGalleryName(e.target.value)}
        style={{ display: "block", padding: 12, marginBottom: 12, width: "100%" }}
      />

      <button onClick={addGallery} style={{ padding: 12 }}>
        Create Gallery
      </button>

      {message && <p>{message}</p>}

      <h2>All Galleries</h2>

      {galleries.map((gallery) => (
        <div
          key={gallery.id}
          style={{ border: "1px solid #ccc", padding: 15, marginTop: 12 }}
        >
          <strong>{gallery.gallery_name}</strong>
          <p>Customer ID: {gallery.customer_id}</p>
          <p>Status: {gallery.is_active ? "Active" : "Inactive"}</p>
        </div>
      ))}
    </main>
  );
}
