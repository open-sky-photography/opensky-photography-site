
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../supabase";

type Customer = {
  id: number;
  customer_name: string;
  mobile: string;
  event_name: string;
  event_date: string;
  selection_limit: number;
  access_code: string;
};

type Photo = {
  id: number;
  photo_path: string;
  selected: boolean;
  url: string;
};

type FilterType = "all" | "selected" | "not-selected";

function AdminCustomerGalleryContent() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    async function loadGallery() {
      try {
        setLoading(true);
        setError("");

        const { data: customerData, error: customerError } =
          await supabase
            .from("customers")
            .select("*")
            .eq("id", customerId)
            .single();

        if (customerError) throw customerError;

        setCustomer(customerData);

        const { data: photoData, error: photoError } =
          await supabase
            .from("photo_selections")
            .select("id, photo_path, selected")
            .eq("customer_id", customerId)
            .order("id", { ascending: true });

        if (photoError) throw photoError;

        const photoList: Photo[] = [];

        for (const photo of photoData || []) {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from("Open Sky Photography")
              .createSignedUrl(photo.photo_path, 3600);

          if (signedError || !signedData) continue;

          photoList.push({
            id: photo.id,
            photo_path: photo.photo_path,
            selected: photo.selected,
            url: signedData.signedUrl,
          });
        }

        setPhotos(photoList);
      } catch (err) {
        console.error(err);
        setError("Gallery load nahi ho payi. Dobara try kijiye.");
      } finally {
        setLoading(false);
      }
    }

    if (Number.isFinite(customerId) && customerId > 0) {
      loadGallery();
    } else {
      setError("Customer ID sahi nahi hai.");
      setLoading(false);
    }
  }, [customerId]);

  const filteredPhotos = photos.filter((photo) => {
    if (filter === "selected") return photo.selected;
    if (filter === "not-selected") return !photo.selected;
    return true;
  });

  const selectedCount = photos.filter((photo) => photo.selected).length;
  const notSelectedCount = photos.length - selectedCount;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (previewIndex === null) return;

      if (event.key === "Escape") setPreviewIndex(null);

      if (event.key === "ArrowRight") {
        setPreviewIndex((current) =>
          current === null ? null : (current + 1) % filteredPhotos.length
        );
      }

      if (event.key === "ArrowLeft") {
        setPreviewIndex((current) =>
          current === null
            ? null
            : (current - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewIndex, filteredPhotos.length]);

  if (loading) {
    return <main style={styles.center}>Gallery Loading...</main>;
  }

  if (error) {
    return <main style={styles.center}>{error}</main>;
  }

  return (
    <main style={styles.page}>
      <h1 style={styles.heading}>Open Sky Photography</h1>
      <h2 style={styles.subheading}>Customer Wedding Gallery</h2>

      {customer && (
        <section style={styles.customerBox}>
          <h2>{customer.customer_name}</h2>
          <p>Customer ID: {customer.id}</p>
          <p>Mobile: {customer.mobile}</p>
          <p>Event: {customer.event_name}</p>
          <p>Event Date: {customer.event_date}</p>
          <p>Selection Limit: {customer.selection_limit}</p>
          <h3>Selected Photos: {selectedCount} / {customer.selection_limit}</h3>
        </section>
      )}

      <section style={styles.summary}>
        <div>All Photos: {photos.length}</div>
        <div>Selected: {selectedCount}</div>
        <div>Not Selected: {notSelectedCount}</div>
      </section>

      <section style={styles.filters}>
        <button
          style={filter === "all" ? styles.activeButton : styles.filterButton}
          onClick={() => {
            setFilter("all");
            setPreviewIndex(null);
          }}
        >
          All Photos
        </button>

        <button
          style={filter === "selected" ? styles.activeButton : styles.filterButton}
          onClick={() => {
            setFilter("selected");
            setPreviewIndex(null);
          }}
        >
          Selected Photos
        </button>

        <button
          style={filter === "not-selected" ? styles.activeButton : styles.filterButton}
          onClick={() => {
            setFilter("not-selected");
            setPreviewIndex(null);
          }}
        >
          Not Selected
        </button>
      </section>

      <h2 style={styles.photoHeading}>
        {filter === "all"
          ? "All Photos"
          : filter === "selected"
          ? "Selected Photos"
          : "Not Selected Photos"}{" "}
        ({filteredPhotos.length})
      </h2>

      {filteredPhotos.length === 0 ? (
        <p style={{ textAlign: "center" }}>No photos in this section.</p>
      ) : (
        <section style={styles.grid}>
          {filteredPhotos.map((photo, index) => (
            <div key={photo.id} style={styles.photoCard}>
              <img
                src={photo.url}
                alt={`Photo ${index + 1}`}
                style={styles.photo}
                onClick={() => setPreviewIndex(index)}
              />

              <p style={styles.status}>
                {photo.selected ? "✓ Selected" : "Not Selected"}
              </p>

              <button
                style={styles.viewButton}
                onClick={() => setPreviewIndex(index)}
              >
                View Full Photo
              </button>
            </div>
          ))}
        </section>
      )}

      {previewIndex !== null && filteredPhotos[previewIndex] && (
        <div
          style={styles.overlay}
          onClick={() => setPreviewIndex(null)}
        >
          <button
            style={styles.closeButton}
            onClick={() => setPreviewIndex(null)}
          >
            ✕
          </button>

          <button
            style={styles.previousButton}
            onClick={(event) => {
              event.stopPropagation();
              setPreviewIndex(
                (previewIndex - 1 + filteredPhotos.length) %
                  filteredPhotos.length
              );
            }}
          >
            ❮
          </button>

          <img
            src={filteredPhotos[previewIndex].url}
            alt="Full Preview"
            style={styles.fullImage}
            onClick={(event) => event.stopPropagation()}
          />

          <button
            style={styles.nextButton}
            onClick={(event) => {
              event.stopPropagation();
              setPreviewIndex((previewIndex + 1) % filteredPhotos.length);
            }}
          >
            ❯
          </button>

          <p style={styles.imageCount}>
            {previewIndex + 1} / {filteredPhotos.length}
          </p>
        </div>
      )}
    </main>
  );
}

export default function AdminCustomerGallery() {
  return (
    <Suspense fallback={<main style={styles.center}>Loading Gallery...</main>}>
      <AdminCustomerGalleryContent />
    </Suspense>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    padding: "20px",
    background: "#f4f6f9",
    color: "#222",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  heading: {
    textAlign: "center",
    color: "#12345a",
    marginBottom: "5px",
  },
  subheading: {
    textAlign: "center",
    marginTop: "5px",
  },
  customerBox: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    margin: "20px auto",
    maxWidth: "700px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  summary: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "12px",
    margin: "20px 0",
    fontWeight: "bold",
  },
  filters: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "10px",
    margin: "20px 0",
  },
  filterButton: {
    background: "#fff",
    color: "#12345a",
    border: "1px solid #12345a",
    padding: "12px 18px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  activeButton: {
    background: "#12345a",
    color: "#fff",
    border: "1px solid #12345a",
    padding: "12px 18px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  photoHeading: {
    textAlign: "center",
    marginTop: "30px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: "15px",
    marginTop: "20px",
  },
  photoCard: {
    background: "#fff",
    padding: "10px",
    borderRadius: "10px",
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  photo: {
    width: "100%",
    height: "180px",
    objectFit: "cover",
    borderRadius: "8px",
    cursor: "pointer",
  },
  status: {
    fontWeight: "bold",
    color: "#167a42",
  },
  viewButton: {
    background: "#12345a",
    color: "#fff",
    border: "none",
    padding: "10px 15px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.95)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  fullImage: {
    maxWidth: "85%",
    maxHeight: "85%",
    objectFit: "contain",
  },
  closeButton: {
    position: "absolute",
    top: "20px",
    right: "25px",
    background: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "40px",
    height: "40px",
    fontSize: "22px",
    cursor: "pointer",
  },
  previousButton: {
    position: "absolute",
    left: "15px",
    top: "50%",
    background: "#fff",
    border: "none",
    padding: "12px",
    borderRadius: "50%",
    cursor: "pointer",
  },
  nextButton: {
    position: "absolute",
    right: "15px",
    top: "50%",
    background: "#fff",
    border: "none",
    padding: "12px",
    borderRadius: "50%",
    cursor: "pointer",
  },
  imageCount: {
    position: "absolute",
    bottom: "15px",
    color: "#fff",
    fontSize: "16px",
  },
};
