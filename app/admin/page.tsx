"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../supabase";

type Customer = {
  id: number;
  customer_name: string;
  mobile: string;
  event_name: string;
  event_date: string;
  selection_limit: number;
  selection_submitted: boolean;
  submitted_at: string | null;
};

type SelectedPhoto = {
  id: number;
  customer_id: number;
  photo_path: string;
};

type Review = {
  id: number;
  customer_name: string;
  review_text: string;
  rating: number;
  is_approved: boolean;
  created_at: string;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [event, setEvent] = useState("");
  const [date, setDate] = useState("");
  const [limit, setLimit] = useState("220");
  const [accessCode, setAccessCode] = useState("");

  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState("5");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reopeningId, setReopeningId] = useState<number | null>(null);

  async function getToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  async function loadDashboard() {
    try {
      const token = await getToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/admin-customers", {
        method: "GET",
        headers: {
          Authorization: "Bearer " + token,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Dashboard load nahi hua.");
        return;
      }

      setCustomers(result.customers || []);
      setPhotos(result.photos || []);

      await loadReviews(token);
    } catch {
      setMessage("Dashboard load nahi hua.");
    }
  }

  async function loadReviews(token?: string) {
    try {
      const authToken = token || await getToken();

      if (!authToken) return;

      const response = await fetch("/api/admin-reviews", {
        headers: {
          Authorization: "Bearer " + authToken,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Reviews load nahi hue.");
        return;
      }

      setReviews(result.reviews || []);
    } catch {
      setMessage("Reviews load nahi hue.");
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function addCustomer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/admin-customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          customer_name: name,
          mobile,
          event_name: event,
          event_date: date,
          selection_limit: Number(limit),
          access_code: accessCode,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Customer add nahi hua.");
        return;
      }

      setName("");
      setMobile("");
      setEvent("");
      setDate("");
      setAccessCode("");

      setMessage("Customer successfully added.");
      await loadDashboard();
    } catch {
      setMessage("Customer add nahi hua. Dobara koshish kijiye.");
    } finally {
      setLoading(false);
    }
  }

  async function reopenSelection(customer: Customer) {
    const confirmed = window.confirm(
      `${customer.customer_name} ka photo selection dobara open karna hai? Pehle se selected photos safe rahengi.`
    );

    if (!confirmed) return;

    setReopeningId(customer.id);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/admin-customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          action: "reopen_selection",
          customer_id: customer.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Selection reopen nahi hua.");
        return;
      }

      setMessage(
        `${customer.customer_name} ka photo selection dobara open ho gaya hai.`
      );

      await loadDashboard();
    } catch {
      setMessage("Selection reopen nahi hua. Dobara koshish kijiye.");
    } finally {
      setReopeningId(null);
    }
  }

  async function reviewAction(
    action: "add" | "approval" | "delete",
    review?: Review
  ) {
    setReviewLoading(true);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      if (action === "delete" && review) {
        const confirmed = window.confirm(
          `${review.customer_name} ka review delete karna hai?`
        );

        if (!confirmed) return;
      }

      const body: Record<string, unknown> = { action };

      if (action === "add") {
        body.customer_name = reviewName;
        body.review_text = reviewText;
        body.rating = Number(reviewRating);
      }

      if (action === "approval" && review) {
        body.id = review.id;
        body.is_approved = !review.is_approved;
      }

      if (action === "delete" && review) {
        body.id = review.id;
      }

      const response = await fetch("/api/admin-reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Review action failed.");
        return;
      }

      if (action === "add") {
        setReviewName("");
        setReviewText("");
        setReviewRating("5");
        setMessage("Review successfully added. Approval is pending.");
      } else if (action === "approval") {
        setMessage("Review status updated.");
      } else {
        setMessage("Review deleted successfully.");
      }

      await loadReviews(token);
    } catch {
      setMessage("Review update nahi hua. Dobara koshish kijiye.");
    } finally {
      setReviewLoading(false);
    }
  }

  function selectedCount(customerId: number) {
    return photos.filter((p) => p.customer_id === customerId).length;
  }

  function openGallery(customerId: number) {
    window.open("/admin/customer/" + customerId, "_blank");
  }

  async function downloadSelected(customerId: number) {
    try {
      setMessage("ZIP file taiyar ho rahi hai...");

      const token = await getToken();

      if (!token) {
        setMessage("Pehle Admin Login kijiye.");
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/download-selected", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ customerId }),
      });

      if (!response.ok) {
        const result = await response.json();
        setMessage(result.error || "Download nahi hua.");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "customer-" + customerId + "-selected-photos.zip";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage("ZIP Download shuru ho gaya.");
    } catch {
      setMessage("Download mein samasya aayi.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900">
      <div className="mx-auto max-w-5xl space-y-6">

        <header className="rounded-xl bg-gray-900 p-6 text-white">
          <h1 className="text-3xl font-bold">Open Sky Photography</h1>
          <p className="mt-2">Admin Dashboard</p>
        </header>

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-bold">Add New Customer</h2>

          <form onSubmit={addCustomer} className="grid gap-3 sm:grid-cols-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Customer Name"
              required
              className="rounded-lg border p-3"
            />

            <input
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Mobile Number"
              required
              className="rounded-lg border p-3"
            />

            <input
              value={event}
              onChange={(e) => setEvent(e.target.value)}
              placeholder="Event Name"
              required
              className="rounded-lg border p-3"
            />

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="rounded-lg border p-3"
            />

            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Selection Limit"
              min="1"
              required
              className="rounded-lg border p-3"
            />

            <input
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              placeholder="Customer Access Code"
              required
              className="rounded-lg border p-3"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-700 p-3 font-bold text-white sm:col-span-2 disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Customer"}
            </button>
          </form>
        </section>

        {message && (
          <div className="break-words rounded-lg bg-blue-100 p-3 text-sm text-blue-900">
            {message}
          </div>
        )}

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-bold">Customer Reviews Management</h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              reviewAction("add");
            }}
            className="space-y-3"
          >
            <input
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              placeholder="Customer Name"
              maxLength={100}
              required
              className="w-full rounded-lg border p-3"
            />

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Customer Review"
              maxLength={1000}
              required
              rows={4}
              className="w-full rounded-lg border p-3"
            />

            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>

            <button
              type="submit"
              disabled={reviewLoading}
              className="w-full rounded-lg bg-blue-700 p-3 font-bold text-white disabled:opacity-50"
            >
              {reviewLoading ? "Saving..." : "Add Customer Review"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold">All Reviews ({reviews.length})</h3>

            <button
              onClick={() => loadReviews()}
              className="rounded-lg bg-gray-800 px-4 py-2 text-white"
            >
              Refresh
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {reviews.length === 0 && (
              <p className="rounded-lg bg-gray-50 p-4 text-gray-600">
                Abhi koi review add nahi hua hai.
              </p>
            )}

            {reviews.map((review) => (
              <article key={review.id} className="rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold">{review.customer_name}</h4>

                  <span className="text-yellow-600">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                </div>

                <p className="my-3 whitespace-pre-wrap">{review.review_text}</p>

                <p className="mb-3 text-sm text-gray-500">
                  {new Date(review.created_at).toLocaleDateString("en-IN")}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => reviewAction("approval", review)}
                    disabled={reviewLoading}
                    className={`rounded-lg px-4 py-2 font-bold text-white disabled:opacity-50 ${
                      review.is_approved ? "bg-orange-600" : "bg-green-700"
                    }`}
                  >
                    {review.is_approved ? "Unapprove" : "Approve"}
                  </button>

                  <button
                    onClick={() => reviewAction("delete", review)}
                    disabled={reviewLoading}
                    className="rounded-lg bg-red-700 px-4 py-2 font-bold text-white disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>

                <p className={`mt-3 text-sm font-bold ${
                  review.is_approved ? "text-green-700" : "text-orange-700"
                }`}>
                  {review.is_approved ? "APPROVED - Website par visible" : "PENDING - Website par hidden"}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">All Customers</h2>

            <button
              onClick={loadDashboard}
              className="rounded-lg bg-gray-800 px-4 py-2 text-white"
            >
              Refresh Dashboard
            </button>
          </div>

          {customers.length === 0 && <p>No customers found.</p>}

          <div className="space-y-4">
            {customers.map((customer) => (
              <article key={customer.id} className="rounded-xl border p-4">
                <h3 className="text-lg font-bold">
                  {customer.customer_name}
                </h3>

                <p>Customer ID: {customer.id}</p>
                <p>Mobile: {customer.mobile}</p>
                <p>Event: {customer.event_name}</p>
                <p>Date: {customer.event_date}</p>
                <p>Selection Limit: {customer.selection_limit}</p>
                <p>Selected Photos: {selectedCount(customer.id)}</p>

                {customer.selection_submitted ? (
                  <div className="mt-4 rounded-lg bg-green-100 p-3 font-bold text-green-800">
                    ✓ FINAL SUBMITTED

                    {customer.submitted_at && (
                      <p className="mt-1 text-sm font-normal">
                        Submitted:{" "}
                        {new Date(customer.submitted_at).toLocaleString("en-IN")}
                      </p>
                    )}

                    <button
                      onClick={() => reopenSelection(customer)}
                      disabled={reopeningId !== null}
                      className="mt-3 rounded-lg bg-orange-600 px-4 py-2 font-bold text-white disabled:opacity-50"
                    >
                      {reopeningId === customer.id
                        ? "Reopening..."
                        : "REOPEN PHOTO SELECTION"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg bg-orange-100 p-3 font-bold text-orange-800">
                    PENDING - Photo Selection Not Submitted
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => openGallery(customer.id)}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-white"
                  >
                    Open Gallery
                  </button>

                  <button
                    onClick={() => downloadSelected(customer.id)}
                    className="rounded-lg bg-green-700 px-4 py-2 text-white"
                  >
                    Download Selected Photos
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}