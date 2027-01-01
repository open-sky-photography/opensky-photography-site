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
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const selectedCount = photos.filter((p) => p.selected).length;
  const remaining = Math.max(limit - selectedCount, 0);
  const progress = limit > 0 ? Math.min((selectedCount / limit) * 100, 100) : 0;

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

      setPhotos((old) =>
        old.map((p) =>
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

    if (!window.confirm("Are you sure you want to submit your final photo selection?")) {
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

  function closePreview() {
    setActiveIndex(null);
  }

  function showPrevious() {
    if (activeIndex === null || photos.length === 0) return;
    setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
  }

  function showNext() {
    if (activeIndex === null || photos.length === 0) return;
    setActiveIndex((activeIndex + 1) % photos.length);
  }

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closePreview();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  const gold = "#d6b36a";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#090909",
        color: "#f8f3e9",
        fontFamily: "Arial, sans-serif",
        padding: "25px 15px 60px",
      }}
    >
      <div style={{ maxWidth: 1250, margin: "auto" }}>

        {/* HEADER */}
        <header
          style={{
            textAlign: "center",
            padding: "35px 15px",
            borderBottom: `1px solid ${gold}`,
            marginBottom: 30,
          }}
        >
          <p
            style={{
              color: gold,
              letterSpacing: 5,
              fontSize: 12,
              fontWeight: "bold",
            }}
          >
            CAPTURING YOUR BEAUTIFUL MOMENTS
          </p>

          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "clamp(30px, 6vw, 55px)",
              color: gold,
              margin: "15px 0",
            }}
          >
            OPEN SKY PHOTOGRAPHY
          </h1>

          <p style={{ color: "#aaa", letterSpacing: 3 }}>
            YOUR WEDDING GALLERY
          </p>

          <div
            style={{
              width: 70,
              height: 2,
              background: gold,
              margin: "22px auto 0",
            }}
          />
        </header>

        {/* PROGRESS CARD */}
        <section
          style={{
            background: "linear-gradient(135deg, #1b1915, #101010)",
            border: `1px solid ${gold}`,
            borderRadius: 16,
            padding: "25px",
            marginBottom: 35,
            boxShadow: "0 10px 35px rgba(0,0,0,0.35)",
          }}
        >
          <h2
            style={{
              color: gold,
              fontFamily: "Georgia, serif",
              marginTop: 0,
            }}
          >
            Your Photo Selection
          </h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 15,
              margin: "25px 0",
            }}
          >
            <div>
              <div style={{ color: "#aaa", fontSize: 13 }}>SELECTED</div>
              <strong style={{ color: gold, fontSize: 30 }}>
                {selectedCount}
              </strong>
            </div>

            <div>
              <div style={{ color: "#aaa", fontSize: 13 }}>REMAINING</div>
              <strong style={{ fontSize: 30 }}>{remaining}</strong>
            </div>

            <div>
              <div style={{ color: "#aaa", fontSize: 13 }}>TOTAL LIMIT</div>
              <strong style={{ fontSize: 30 }}>{limit}</strong>
            </div>
          </div>

          <div
            style={{
              height: 12,
              background: "#34302a",
              borderRadius: 20,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: `linear-gradient(90deg, #98753a, ${gold})`,
                borderRadius: 20,
                transition: "width 0.3s ease",
              }}
            />
          </div>

          <p style={{ color: gold, textAlign: "right", fontSize: 13 }}>
            {Math.round(progress)}% Completed
          </p>

          {submitted && (
            <p style={{ color: "#78d99a", fontWeight: "bold" }}>
              ✓ FINAL SUBMITTED
            </p>
          )}

          <button
            onClick={submitSelection}
            disabled={submitted || submitting || selectedCount === 0}
            style={{
              width: "100%",
              padding: 16,
              marginTop: 12,
              border: `1px solid ${gold}`,
              borderRadius: 8,
              background: submitted ? "#333" : `linear-gradient(90deg, #98753a, ${gold})`,
              color: "#090909",
              fontWeight: "bold",
              letterSpacing: 1,
              cursor: submitted ? "not-allowed" : "pointer",
            }}
          >
            {submitted
              ? "SELECTION SUBMITTED"
              : submitting
                ? "SUBMITTING..."
                : "FINAL SUBMIT SELECTION"}
          </button>
        </section>

        {/* STATUS */}
        {message && (
          <p
            style={{
              textAlign: "center",
              color: message.includes("failed") ? "#ff8585" : gold,
              marginBottom: 25,
            }}
          >
            {message}
          </p>
        )}

        {/* PHOTO GALLERY */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))",
            gap: 20,
          }}
        >
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              style={{
                background: "#171513",
                padding: 8,
                borderRadius: 12,
                border: photo.selected
                  ? `2px solid ${gold}`
                  : "1px solid #39342c",
                position: "relative",
                overflow: "hidden",
                transition: "border 0.2s ease",
              }}
            >
              <div style={{ position: "relative" }}>
                <img
                  src={photo.url}
                  alt="Wedding photo"
                  onClick={() => setActiveIndex(index)}
                  style={{
                    width: "100%",
                    height: 220,
                    objectFit: "cover",
                    borderRadius: 7,
                    display: "block",
                    cursor: "zoom-in",
                  }}
                />

                {photo.selected && (
                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      background: gold,
                      color: "#111",
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: "bold",
                    }}
                  >
                    ✓
                  </div>
                )}
              </div>

              <button
                onClick={() => togglePhoto(photo)}
                disabled={submitted || savingId !== null || submitting}
                style={{
                  width: "100%",
                  padding: 12,
                  marginTop: 10,
                  borderRadius: 7,
                  border: photo.selected ? `1px solid ${gold}` : "1px solid #555",
                  background: photo.selected ? gold : "#24211d",
                  color: photo.selected ? "#111" : "#eee",
                  fontWeight: "bold",
                  cursor: submitted ? "not-allowed" : "pointer",
                }}
              >
                {savingId === photo.id
                  ? "SAVING..."
                  : photo.selected
                    ? "✓ SELECTED"
                    : "SELECT PHOTO"}
              </button>
            </div>
          ))}
        </div>

        {/* FULL SCREEN PREVIEW */}
        {activePhoto && (
          <div
            onClick={closePreview}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "rgba(0,0,0,0.97)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 15,
            }}
          >
            <button
              onClick={closePreview}
              style={{
                position: "absolute",
                top: 15,
                right: 20,
                background: "transparent",
                color: gold,
                border: "none",
                fontSize: 38,
                cursor: "pointer",
              }}
            >
              ×
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                showPrevious();
              }}
              style={navStyle}
            >
              ❮
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              style={{ textAlign: "center", maxWidth: "80%" }}
            >
              <img
                src={activePhoto.url}
                alt="Full size wedding photo"
                style={{
                  maxWidth: "100%",
                  maxHeight: "75vh",
                  objectFit: "contain",
                  borderRadius: 10,
                  border: `1px solid ${gold}`,
                }}
              />

              <p style={{ color: gold }}>
                PHOTO {activeIndex! + 1} / {photos.length}
              </p>

              <button
                onClick={() => togglePhoto(activePhoto)}
                disabled={submitted || savingId !== null || submitting}
                style={{
                  background: activePhoto.selected ? gold : "#25211b",
                  color: activePhoto.selected ? "#111" : "#fff",
                  border: `1px solid ${gold}`,
                  borderRadius: 7,
                  padding: "12px 25px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {savingId === activePhoto.id
                  ? "SAVING..."
                  : activePhoto.selected
                    ? "✓ SELECTED"
                    : "SELECT PHOTO"}
              </button>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              style={navStyle}
            >
              ❯
            </button>
          </div>
        )}

        <footer
          style={{
            textAlign: "center",
            marginTop: 55,
            padding: 20,
            borderTop: "1px solid #39342c",
            color: "#999",
            fontSize: 12,
            letterSpacing: 2,
          }}
        >
          © OPEN SKY PHOTOGRAPHY · WEDDING PHOTOGRAPHY & VIDEOGRAPHY
        </footer>
      </div>
    </main>
  );
}

const navStyle: React.CSSProperties = {
  background: "#25211b",
  color: "#d6b36a",
  border: "1px solid #d6b36a",
  borderRadius: 8,
  padding: "12px 15px",
  fontSize: 22,
  cursor: "pointer",
};