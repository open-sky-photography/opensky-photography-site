"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomerLogin() {
  const [accessCode, setAccessCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const qrToken = new URLSearchParams(window.location.search).get("qr");

      const response = await fetch("/api/customer-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessCode, qrToken }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Invalid Access Code");
        setLoading(false);
        return;
      }

      router.push("/customer/gallery");
    } catch {
      setMessage("Login failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f4f1eb",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <form onSubmit={login} style={{
        background: "white",
        padding: 30,
        borderRadius: 15,
        width: "100%",
        maxWidth: 400,
        boxShadow: "0 5px 25px #0002"
      }}>
        <h1 style={{ textAlign: "center" }}>Open Sky Photography</h1>
        <h2 style={{ textAlign: "center" }}>Wedding Gallery</h2>
        <p style={{ textAlign: "center" }}>Enter Your Access Code</p>

        <input
          value={accessCode}
          onChange={(e) => setAccessCode(e.target.value)}
          placeholder="Enter Access Code"
          required
          style={{
            width: "100%",
            padding: 14,
            boxSizing: "border-box",
            marginBottom: 15,
            border: "1px solid #ccc",
            borderRadius: 8
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            background: "#171717",
            color: "white",
            border: 0,
            borderRadius: 8
          }}
        >
          {loading ? "Please Wait..." : "Open My Gallery"}
        </button>

        <p style={{ textAlign: "center" }}>{message}</p>
      </form>
    </main>
  );
}
