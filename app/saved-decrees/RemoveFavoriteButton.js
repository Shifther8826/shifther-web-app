"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RemoveFavoriteButton({ decreeId }) {
  const router = useRouter();

  const [removing, setRemoving] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [message, setMessage] = useState("");

  async function removeFavorite() {
    if (removing || removed) return;

    setRemoving(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/favorites?decree_id=${encodeURIComponent(decreeId)}`,
        {
          method: "DELETE",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to remove this decree."
        );
      }

      setRemoved(true);
      setMessage("Removed from your saved decrees.");
      router.refresh();
    } catch (error) {
      setMessage(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div style={{ marginTop: "14px" }}>
      {!removed && (
        <button
          type="button"
          onClick={removeFavorite}
          disabled={removing}
          style={{
            backgroundColor: "transparent",
            color: "#79518E",
            border: "1px solid #DCCFE5",
            borderRadius: "10px",
            padding: "10px 18px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: removing ? "wait" : "pointer",
            opacity: removing ? 0.6 : 1,
          }}
        >
          {removing
            ? "Removing..."
            : "Remove from Saved Decrees"}
        </button>
      )}

      {message && (
        <p
          role="status"
          style={{
            color: removed ? "#347A48" : "#B42318",
            fontSize: "13px",
            marginTop: "8px",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
