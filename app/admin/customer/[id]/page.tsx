"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QRCode from "qrcode";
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
  customer_id: number;
  photo_path: string;
  selected: boolean;
  image_url?: string;
};

function CustomerGallery() {
  const params = useParams();
  const customerId = Number(params.id);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState("");

  const selectedCount = photos.filter((p) => p.selected).length;

  async function loadGallery() {
    setLoading(true);

    const { data: customerData, error: customerError } = await supabase
      .from("customers")
      .select("*")
      .eq("id", customerId)
      .single();

    if (customerError || !customerData) {
      setMessage("Customer load nahi hua.");
      setLoading(false);
      return;
    }

    setCustomer(customerData);

    const { data: photoData, error: photoError } = await supabase
      .from("photo_selections")
      .select("*")
      .eq("customer_id", customerId)
      .order("id", { ascending: false });

    if (photoError) {
      setMessage("Photos load nahi hui.");
      setLoading(false);
      return;
    }

    const photosWithUrls = await Promise.all(
      (photoData || []).map(async (photo) => {
        const { data } = await supabase.storage
          .from("Open Sky Photography")
          .createSignedUrl(photo.photo_path, 3600);

        return {
          ...photo,
          image_url: data?.signedUrl || "",
        };
      })
    );

    setPhotos(photosWithUrls);
    setLoading(false);
  }

  useEffect(() => {
    if (customerId) loadGallery();
  }, [customerId]);

  useEffect(() => {
    async function generateQR() {
      try {
        if (typeof window === "undefined") return;

        const galleryLink = `${window.location.origin}/customer`;

        const generatedQR = await QRCode.toDataURL(galleryLink, {
          width: 300,
          margin: 2,
          errorCorrectionLevel: "H",
          color: {
            dark: "#111111",
            light: "#ffffff",
          },
        });

        setQrCode(generatedQR);
      } catch {
        setMessage("QR Code generate nahi hua.");
      }
    }

    generateQR();
  }, []);

  function downloadQR() {
    if (!qrCode || !customer) return;

    const link = document.createElement("a");
    link.href = qrCode;
    link.download = `Open-Sky-Gallery-${customer.id}-QR.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setMessage("QR Code download ho gaya.");
  }

  function shareOnWhatsApp() {
    if (!customer) return;

    const phone = customer.mobile.replace(/\D/g, "");
    const whatsappNumber =
      phone.length === 10 ? "91" + phone : phone;

    if (!whatsappNumber) {
      setMessage("Customer mobile number nahi mila.");
      return;
    }

    if (!customer.access_code) {
      setMessage("Customer Access Code nahi mila.");
      return;
    }

    const galleryLink = `${window.location.origin}/customer`;

    const whatsappMessage =
      `Namaste ${customer.customer_name} ji!\n\n` +
      `Aapki Open Sky Photography ki photo gallery taiyar hai.\n\n` +
      `Gallery Link: ${galleryLink}\n` +
      `Access Code: ${customer.access_code}\n\n` +
      `Link kholkar Access Code daaliye aur apni photos select kijiye.\n\n` +
      `Thank you!\nOpen Sky Photography`;

    const whatsappUrl =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

    window.open(whatsappUrl, "_blank");
  }

  async function toggleSelection(photo: Photo) {
    if (!customer) return;

    if (!photo.selected && selectedCount >= customer.selection_limit) {
      setMessage(`Selection limit ${customer.selection_limit} photos hai.`);
      return;
    }

    setUpdatingId(photo.id);
    setMessage("");

    const newValue = !photo.selected;

    const { error } = await supabase
      .from("photo_selections")
      .update({ selected: newValue })
      .eq("id", photo.id)
      .eq("customer_id", customerId);

    if (error) {
      setMessage("Selection update nahi hua: " + error.message);
    } else {
      setPhotos((current) =>
        current.map((p) =>
          p.id === photo.id ? { ...p, selected: newValue } : p
        )
      );
      setMessage(newValue ? "Photo selected." : "Photo unselected.");
    }

    setUpdatingId(null);
  }

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = event.target.files;

    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage("");

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session?.access_token) {
        throw new Error("Admin login dobara kijiye.");
      }

      const formData = new FormData();
      formData.append("customerId", String(customerId));

      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const result = await fetch("/api/admin-upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
        body: formData,
      });

      const response = await result.json();

      if (!result.ok) {
        throw new Error(response.error || "Upload failed");
      }

      setMessage(`${response.uploaded} photos successfully uploaded.`);
      await loadGallery();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  const filteredPhotos = photos.filter((photo) => {
    if (filter === "selected") return photo.selected;
    if (filter === "not-selected") return !photo.selected;
    return true;
  });

  if (loading) {
    return <main className="p-8">Loading gallery...</main>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Open Sky Photography
        </h1>

        {customer && (
          <div className="mb-6 rounded-xl bg-white p-5 shadow">
            <h2 className="text-xl font-bold">{customer.customer_name}</h2>
            <p>Mobile: {customer.mobile}</p>
            <p>Event: {customer.event_name}</p>
            <p>Date: {customer.event_date}</p>
            <p>Selection Limit: {customer.selection_limit}</p>

            <p className="mt-2 font-bold text-green-700">
              Selected Photos: {selectedCount}/{customer.selection_limit}
            </p>

            <button
              onClick={shareOnWhatsApp}
              className="mt-4 rounded-lg bg-green-600 px-5 py-3 font-bold text-white hover:bg-green-700"
            >
              Share Gallery on WhatsApp
            </button>

            <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="text-lg font-bold text-gray-900">
                Customer Gallery QR Code
              </h3>

              <p className="mt-1 text-sm text-gray-600">
                QR Scan karne par customer Gallery Login page khulega.
                Access Code alag se dena hoga.
              </p>

              {qrCode ? (
                <div className="mt-4 flex flex-col items-start gap-3">
                  <div className="rounded-xl bg-white p-3 shadow">
                    <img
                      src={qrCode}
                      alt="Customer Gallery QR Code"
                      className="h-56 w-56"
                    />
                  </div>

                  <button
                    onClick={downloadQR}
                    className="rounded-lg bg-gray-900 px-5 py-3 font-bold text-white hover:bg-black"
                  >
                    Download QR Code
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-500">
                  QR Code generate ho raha hai...
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mb-5 rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-lg font-bold">Upload Photos</h2>

          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={handleUpload}
            className="block w-full"
          />

          {uploading && <p className="mt-3">Uploading photos...</p>}
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-white p-3 text-blue-700">
            {message}
          </p>
        )}

        <div className="mb-5 flex flex-wrap gap-3">
          <button
            onClick={() => setFilter("all")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          >
            All Photos ({photos.length})
          </button>

          <button
            onClick={() => setFilter("selected")}
            className="rounded-lg bg-green-600 px-4 py-2 text-white"
          >
            Selected ({selectedCount})
          </button>

          <button
            onClick={() => setFilter("not-selected")}
            className="rounded-lg bg-gray-700 px-4 py-2 text-white"
          >
            Not Selected ({photos.length - selectedCount})
          </button>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center">
            Abhi koi photo nahi hai.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-xl bg-white p-2 shadow"
              >
                <button
                  onClick={() => setPreview(photo.image_url || null)}
                  className="block w-full"
                >
                  <img
                    src={photo.image_url}
                    alt="Gallery photo"
                    className="h-40 w-full rounded-lg object-cover"
                  />
                </button>

                <p className="mt-2 text-center text-sm">
                  {photo.selected ? "Selected" : "Not Selected"}
                </p>

                <button
                  onClick={() => toggleSelection(photo)}
                  disabled={updatingId === photo.id}
                  className={`mt-2 w-full rounded-lg px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                    photo.selected ? "bg-red-600" : "bg-green-600"
                  }`}
                >
                  {updatingId === photo.id
                    ? "Updating..."
                    : photo.selected
                    ? "Unselect Photo"
                    : "Select Photo"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setPreview(null)}
        >
          <button
            onClick={() => setPreview(null)}
            className="absolute right-5 top-5 text-3xl text-white"
          >
            ×
          </button>

          <img
            src={preview}
            alt="Preview"
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </main>
  );
}

export default function AdminCustomerGalleryPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <CustomerGallery />
    </Suspense>
  );
}
