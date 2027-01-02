"use client";

import { FormEvent, useState } from "react";

export default function ReviewForm() {
  const [name, setName] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/submit-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_name: name,
          review_text: review,
          rating,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Review submit नहीं हुआ।");
      }

      setSuccess(true);
      setMessage(data.message);
      setName("");
      setReview("");
      setRating(5);
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "कुछ गलत हुआ। दोबारा कोशिश करें।"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-14 max-w-2xl border border-[#d8b66b]/30 bg-[#111] p-7 md:p-10">
      <div className="mb-8 text-center">
        <p className="mb-3 text-xs tracking-[0.35em] text-[#d8b66b]">
          SHARE YOUR EXPERIENCE
        </p>

        <h3 className="text-2xl font-semibold md:text-3xl">
          Write a <span className="text-[#d8b66b]">Review</span>
        </h3>

        <p className="mt-3 text-sm text-gray-400">
          आपके अनुभव और सुझाव हमारे लिए महत्वपूर्ण हैं।
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Your Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={100}
            required
            placeholder="अपना नाम लिखें"
            className="w-full border border-white/15 bg-black px-4 py-3 text-white outline-none focus:border-[#d8b66b]"
          />
        </div>

        <div>
          <label className="mb-3 block text-sm text-gray-300">
            Your Rating
          </label>

          <div className="flex gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} star rating`}
                aria-pressed={rating === star}
                className={`text-3xl transition ${
                  star <= rating
                    ? "text-[#d8b66b]"
                    : "text-gray-600"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Your Review
          </label>

          <textarea
            value={review}
            onChange={(event) => setReview(event.target.value)}
            minLength={10}
            maxLength={1000}
            required
            rows={5}
            placeholder="Open Sky Photography के साथ अपना अनुभव लिखें..."
            className="w-full resize-y border border-white/15 bg-black px-4 py-3 text-white outline-none focus:border-[#d8b66b]"
          />

          <p className="mt-2 text-right text-xs text-gray-500">
            {review.length}/1000
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#d8b66b] px-7 py-4 text-sm font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Your Review"}
        </button>

        {message && (
          <p
            role="status"
            className={`text-center text-sm ${
              success ? "text-green-400" : "text-red-400"
            }`}
          >
            {message}
          </p>
        )}

        <p className="text-center text-xs leading-6 text-gray-500">
          आपका Review Admin की मंजूरी के बाद ही वेबसाइट पर प्रकाशित होगा।
        </p>
      </form>
    </div>
  );
}