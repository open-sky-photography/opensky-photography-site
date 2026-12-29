"use client";

import { useEffect, useState } from "react";

type Photo = {
  id: number;
  url: string;
  selected: boolean;
};

export default function CustomerGallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [limit, setLimit] = useState(220);
  const [message, setMessage] = useState("Loading photos...");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const selectedCount = photos.filter((p) => p.selected).length;
  const remaining = Math.max(limit - selectedCount, 0);
  const progress =
    limit > 0 ? Math.min((selectedCount / limit) * 100, 100) : 0;

  useEffect(() => {
    async function loadPhotos() {
      try {
        const response = await fetch("/api/customer-gallery");
        const result = await response.json();

        if (!response.ok) {
          setMessage(result.error || "Photos load failed.");
          return;
        }

        setPhotos(result.photos || []);
        setLimit(result.limit ?? 220);
        setSubmitted(result.submitted ?? false);
        setMessage(result.photos?.length ? "" : "No photos uploaded yet.");
      } catch {
        setMessage("Server connection failed.");
      }
    }

    loadPhotos();
  }, []);

  async function togglePhoto(photo: Photo) {
    if (submitted || savingId !== null || submitting) return;

    const newSelected = !photo.selected;

    if (newSelected && selectedCount >= limit) {
      setMessage("Photo selection limit reached.");
      return;
    }

    setSavingId(photo.id);
    setMessage("");

    try {
      const response = await fetch("/api/customer-gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: photo.id,
          selected: newSelected,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Selection save failed.");
        return;
      }

      setPhotos((oldPhotos) =>
        oldPhotos.map((p) =>
          p.id === photo.id ? { ...p, selected: result.selected } : p
        )
      );

      setMessage("Selection saved.");
    } catch {
      setMessage("Server connection failed.");
    } finally {
      setSavingId(null);
    }
  }

  async function submitSelection() {
    if (submitted || submitting || selectedCount === 0) return;

    if (
      !window.confirm(
        "Are you sure you want to submit your final photo selection?"
      )
    ) {
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/customer-gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit" }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Final submit failed.");
        return;
      }

      setSubmitted(true);
      setMessage(result.message || "Final selection submitted.");
    } catch {
      setMessage("Server connection failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{ padding: 20, fontFamily: "Arial", maxWidth: 1200, margin: "auto" }}>
      <h1>Open Sky Photography</h1>
      <h2>Your Wedding Gallery</h2>

      <section style={{ padding: 20, border: "1px solid #ddd", borderRadius: 12, marginBottom: 20, background: "#f9fafb" }}>
        <h3>Photo Selection Progress</h3>
        <p>Selected: {selectedCount}</p>
        <p>Remaining: {remaining}</p>
        <p>Total Limit: {limit}</p>

        <div style={{ width: "100%", height: 16, background: "#e5e7eb", borderRadius: 20, overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: "#2563eb" }} />
        </div>

        <p>{Math.round(progress)}% Completed</p>

        {submitted && (
          <p style={{ color: "green", fontWeight: "bold" }}>
            FINAL SUBMITTED
          </p>
        )}

        <button
          onClick={submitSelection}
          disabled={submitted || submitting || selectedCount === 0}
          style={{ width: "100%", padding: 14, marginTop: 10, border: "none", borderRadius: 8, background: submitted ? "#777" : "#15803d", color: "white", fontWeight: "bold" }}
        >
          {submitted ? "Selection Submitted" : submitting ? "Submitting..." : "FINAL SUBMIT SELECTION"}
        </button>
      </section>

      {message && <p>{message}</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 15 }}>
        {photos.map((photo) => (
          <div key={photo.id} style={{ border: "1px solid #ddd", padding: 10, borderRadius: 10 }}>
            <img src={photo.url} alt="Wedding photo" style={{ width: "100%", borderRadius: 8 }} />

            <button
              onClick={() => togglePhoto(photo)}
              disabled={submitted || savingId !== null || submitting}
              style={{ width: "100%", padding: 10, marginTop: 10, border: "none", borderRadius: 6, background: photo.selected ? "green" : "#222", color: "white" }}
            >
              {savingId === photo.id ? "Saving..." : photo.selected ? "Selected" : "Select Photo"}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
