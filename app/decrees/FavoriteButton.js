"use client";

import { useEffect, useRef, useState } from "react";

export default function FavoriteButton({ decreeId }) {
  const [saved, setSaved] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const processing = useRef(false);

  const favoriteUrl =
    `/api/favorites?decree_id=${encodeURIComponent(decreeId)}`;

  useEffect(() => {
    const controller = new AbortController();

    async function checkSaved() {
      setLoading(true);
      setSaved(null);
      setMessage("");
      setIsError(false);

      try {
        const response = await fetch(favoriteUrl, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          setSaved(false);
          return;
        }

        const data = await response.json();

        if (!response.ok || typeof data.saved !== "boolean") {
          throw new Error("Unable to check saved status.");
        }

        setSaved(data.saved);
      } catch (error) {
        if (error.name !== "AbortError") {
          setIsError(true);
          setMessage("Unable to check your saved decree. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (decreeId) {
      checkSaved();
    }

    return () => controller.abort();
  }, [decreeId, favoriteUrl]);

  async function toggleFavorite() {
    if (processing.current || loading || !decreeId) return;

    processing.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);

    try {
      if (saved === null) {
        const response = await fetch(favoriteUrl, {
          cache: "no-store",
        });

        if (response.status === 401) {
          setSaved(false);
          setIsError(true);
          setMessage("Please sign in to save your favorite decrees.");
          return;
        }

        const data = await response.json();

        if (!response.ok || typeof data.saved !== "boolean") {
          throw new Error("Unable to check saved status.");
        }

        setSaved(data.saved);
        return;
      }

      const response = saved
        ? await fetch(favoriteUrl, {
            method: "DELETE",
          })
        : await fetch("/api/favorites", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              decree_id: decreeId,
            }),
          });

      if (response.status === 401) {
        setSaved(false);
        setIsError(true);
        setMessage("Please sign in to save your favorite decrees.");
        return;
      }

      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error("Unable to update saved decree.");
      }

      const updatedSaved = saved ? false : data.saved;

      if (typeof updatedSaved !== "boolean") {
        throw new Error("Unable to confirm saved status.");
      }

      setSaved(updatedSaved);

      setMessage(
        updatedSaved
          ? "Added to your personal collection."
          : "Removed from your personal collection."
      );
    } catch (error) {
      setSaved(null);
      setIsError(true);
      setMessage(
        "Unable to confirm your saved status. Please check again."
      );
    } finally {
      processing.current = false;
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        width: "100%",
        textAlign: "center",
      }}
    >
      <button
        type="button"
        onClick={toggleFavorite}
        disabled={loading || busy || !decreeId}
        aria-pressed={saved === true}
        aria-busy={loading || busy}
        style={{
          width: "100%",
          minHeight: "48px",
          padding: "14px 20px",
          borderRadius: "10px",
          border: "1px solid #C6A34F",
          backgroundColor: saved
            ? "#EEE5F3"
            : "#49245F",
          color: saved
            ? "#49245F"
            : "#FFFFFF",
          fontSize: "16px",
          fontWeight: "600",
          cursor: loading || busy
            ? "wait"
            : "pointer",
          opacity: loading || busy
            ? 0.7
            : 1,
          transition: "background-color 0.2s",
        }}
      >
        {loading
          ? "Checking saved status..."
          : busy
          ? "Updating..."
          : saved === null
          ? "Check Saved Status"
          : saved
          ? "♥ Saved to My Decrees"
          : "♡ Save Decree"}
      </button>

      {saved === true && !message && (
        <p
          style={{
            color: "#EEE5F3",
            fontSize: "13px",
            margin: "12px 0 0",
          }}
        >
          Select again to remove from your collection.
        </p>
      )}

      {message && (
        <p
          role={isError ? "alert" : "status"}
          style={{
            color: isError
              ? "#FFD6D6"
              : "#FFFFFF",
            fontSize: "14px",
            lineHeight: "1.6",
            margin: "12px 0 0",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
