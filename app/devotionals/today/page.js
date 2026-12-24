"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { devotionals } from "../../data/devotionals";
import { supabase } from "../../../lib/supabase";

const colors = {
  purple: "#49245F",
  softPurple: "#79518E",
  lavender: "#EEE5F3",
  gold: "#C6A34F",
  softGold: "#F1E8CE",
  cream: "#FAF7F0",
  text: "#38323B",
  white: "#FFFFFF",
};

function getDevotionalDate(devotional, index) {
  const year = devotional.year || 2026;
  const month = devotional.month || 5;

  const match = String(devotional.day || "")
    .match(/^Day\s+(\d+)/i);

  const day =
    typeof devotional.day === "number"
      ? devotional.day
      : match
      ? Number(match[1])
      : index + 1;

  return new Date(year, month - 1, day);
}

function dateKey(date) {
  return (
    date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

const cardStyle = {
  backgroundColor: colors.white,
  borderRadius: "18px",
  padding: "24px",
  marginBottom: "20px",
  border: "1px solid #E5DFE8",
  boxShadow: "0 4px 16px rgba(73,36,95,0.04)",
};

const labelStyle = {
  color: colors.softPurple,
  fontSize: "12px",
  letterSpacing: "2px",
  fontWeight: "700",
  textTransform: "uppercase",
  marginBottom: "10px",
};

const headingStyle = {
  color: colors.purple,
  fontFamily: "Georgia, serif",
  marginTop: 0,
  marginBottom: "14px",
};

const buttonStyle = {
  display: "block",
  width: "100%",
  padding: "15px 20px",
  border: "none",
  borderRadius: "10px",
  fontSize: "15px",
  fontWeight: "700",
  cursor: "pointer",
  boxSizing: "border-box",
  textAlign: "center",
  textDecoration: "none",
};

export default function TodayDevotionalPage() {
  const [today, setToday] = useState(null);
  const [monthlyTheme, setMonthlyTheme] = useState(null);
  const [journalText, setJournalText] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const todayIndex = today
    ? devotionals.findIndex((item, index) =>
        dateKey(getDevotionalDate(item, index)) ===
        dateKey(today)
      )
    : -1;

  const devotional =
    todayIndex >= 0 ? devotionals[todayIndex] : null;

  const journalKey = `journal-day-${todayIndex + 1}`;
  const completeKey = `complete-day-${todayIndex + 1}`;
  const streakKey = "devotional-streak";
  const lastCompletedKey = "last-completed-day";

  const year = today?.getFullYear();
  const month = today ? today.getMonth() + 1 : null;

  useEffect(() => {
    if (!year || !month) return;

    let active = true;

    async function loadMonthlyTheme() {
      const { data, error } = await supabase
        .from("monthly_themes")
        .select("*")
        .eq("year", year)
        .eq("month", month)
        .eq("is_published", true)
        .maybeSingle();

      if (!error && active) {
        setMonthlyTheme(data);
      }

      if (error) {
        console.error("Monthly theme:", error.message);
      }
    }

    loadMonthlyTheme();

    return () => {
      active = false;
    };
  }, [year, month]);

  useEffect(() => {
    if (todayIndex < 0) return;

    setJournalText(
      localStorage.getItem(journalKey) || ""
    );

    setIsComplete(
      localStorage.getItem(completeKey) === "true"
    );

    const previousDay = Number(
      localStorage.getItem(lastCompletedKey)
    );

    const savedStreak = Number(
      localStorage.getItem(streakKey) || 0
    );

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const previousDevotional =
      devotionals[previousDay - 1];

    const previousDate = previousDevotional
      ? getDevotionalDate(
          previousDevotional,
          previousDay - 1
        )
      : null;

    const validStreak =
      previousDate &&
      (
        dateKey(previousDate) === dateKey(today) ||
        dateKey(previousDate) === dateKey(yesterday)
      );

    setStreak(validStreak ? savedStreak : 0);
    setSavedMessage("");
  }, [todayIndex, journalKey, completeKey, today]);

  function handleSaveJournal() {
    if (!devotional) return;

    try {
      localStorage.setItem(journalKey, journalText);
      setSavedMessage("Your journal entry has been saved.");
    } catch {
      setSavedMessage(
        "Unable to save your entry. Please try again."
      );
    }
  }

  function handleMarkComplete() {
    if (!devotional || isComplete) return;

    if (localStorage.getItem(completeKey) === "true") {
      setIsComplete(true);
      return;
    }

    const lastCompleted = Number(
      localStorage.getItem(lastCompletedKey)
    );

    const savedStreak = Number(
      localStorage.getItem(streakKey) || 0
    );

    const currentDay = todayIndex + 1;
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const previousDevotional =
      devotionals[lastCompleted - 1];

    const previousDate = previousDevotional
      ? getDevotionalDate(
          previousDevotional,
          lastCompleted - 1
        )
      : null;

    let newStreak = 1;

    if (lastCompleted === currentDay) {
      newStreak = Math.max(savedStreak, 1);
    } else if (
      previousDate &&
      dateKey(previousDate) === dateKey(yesterday)
    ) {
      newStreak = savedStreak + 1;
    }

    localStorage.setItem(completeKey, "true");
    localStorage.setItem(
      lastCompletedKey,
      String(currentDay)
    );
    localStorage.setItem(streakKey, String(newStreak));

    setIsComplete(true);
    setStreak(newStreak);
  }

  const dateLabel = today
    ? today.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  if (!today) {
    return (
      <main style={{
        minHeight: "100vh",
        backgroundColor: colors.cream,
        color: colors.purple,
        padding: "40px 20px",
        textAlign: "center",
      }}>
        Preparing your devotional...
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      backgroundColor: colors.cream,
      color: colors.text,
      padding: "24px 16px 100px",
      fontFamily: "Arial, sans-serif",
    }}>

      <div style={{
        width: "100%",
        maxWidth: "760px",
        margin: "0 auto",
      }}>

        {/* PAGE HEADER */}

        <header style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "24px",
        }}>

          <Link href="/" style={{
            color: colors.purple,
            textDecoration: "none",
            fontWeight: "600",
            fontSize: "14px",
          }}>
            ← Home
          </Link>

          <h1 style={{
            ...headingStyle,
            fontSize: "24px",
            margin: 0,
            textAlign: "center",
          }}>
            Daily Devotional
          </h1>

          <Link href="/devotionals" style={{
            color: colors.softPurple,
            textDecoration: "none",
            fontSize: "14px",
            fontWeight: "600",
          }}>
            Archive
          </Link>

        </header>

        {/* MONTHLY THEME */}

        <section style={{
          backgroundColor: colors.purple,
          color: colors.white,
          borderRadius: "20px",
          overflow: "hidden",
          marginBottom: "24px",
        }}>

          {monthlyTheme?.image_url && (
            <img
              src={monthlyTheme.image_url}
              alt={monthlyTheme.title}
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "cover",
                display: "block",
              }}
            />
          )}

          <div style={{ padding: "26px" }}>

            <p style={{
              color: "#E5C66B",
              fontSize: "12px",
              fontWeight: "700",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              marginTop: 0,
            }}>
              {dateLabel}
            </p>

            <h2 style={{
              fontFamily: "Georgia, serif",
              fontSize: "30px",
              lineHeight: "1.3",
              margin: "12px 0",
              color: colors.white,
            }}>
              {monthlyTheme?.title ||
                "Your Journey of Becoming"}
            </h2>

            {monthlyTheme?.scripture && (
              <p style={{
                fontStyle: "italic",
                color: "#F1E8CE",
                marginBottom: 0,
              }}>
                {monthlyTheme.scripture}
              </p>
            )}

          </div>

        </section>

        {!devotional ? (

          <section style={cardStyle}>

            <h2 style={headingStyle}>
              A Moment with God
            </h2>

            <p style={{ lineHeight: "1.8" }}>
              Today's devotional is not available yet.
              Take time to pray, reflect and revisit
              a previous devotional.
            </p>

            <Link href="/devotionals" style={{
              ...buttonStyle,
              backgroundColor: colors.purple,
              color: colors.white,
            }}>
              Revisit the Journey
            </Link>

          </section>

        ) : (

          <>

            {/* SPIRITUAL PROGRESS */}

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "12px",
              marginBottom: "24px",
            }}>

              <div style={{
                backgroundColor: colors.lavender,
                borderRadius: "14px",
                padding: "18px 10px",
                textAlign: "center",
              }}>

                <p style={labelStyle}>Daily Streak</p>

                <h2 style={{
                  color: colors.purple,
                  fontSize: "26px",
                  margin: "8px 0",
                }}>
                  {streak} {streak === 1 ? "Day" : "Days"}
                </h2>

                <p style={{
                  fontSize: "12px",
                  color: colors.softPurple,
                  marginBottom: 0,
                }}>
                  Stay consistent
                </p>

              </div>

              <div style={{
                backgroundColor: colors.softGold,
                borderRadius: "14px",
                padding: "18px 10px",
                textAlign: "center",
              }}>

                <p style={labelStyle}>Today's Progress</p>

                <h2 style={{
                  color: colors.purple,
                  fontSize: "20px",
                  margin: "8px 0",
                }}>
                  {isComplete ? "✓ Completed" : "In Progress"}
                </h2>

                <p style={{
                  fontSize: "12px",
                  color: colors.softPurple,
                  marginBottom: 0,
                }}>
                  Grow with intention
                </p>

              </div>

            </div>

            {/* DEVOTIONAL READING */}

            <section style={cardStyle}>

              <p style={labelStyle}>
                Today's Devotional
              </p>

              <h2 style={{
                ...headingStyle,
                fontSize: "27px",
              }}>
                {devotional.week}
              </h2>

              <p style={{
                fontWeight: "600",
                color: colors.softPurple,
                marginBottom: "22px",
              }}>
                {typeof devotional.day === "number"
                  ? `Day ${devotional.day}`
                  : devotional.day}
              </p>

              <div style={{
                backgroundColor: colors.lavender,
                borderLeft: `4px solid ${colors.purple}`,
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "28px",
              }}>

                <p style={labelStyle}>Scripture</p>

                <p style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "18px",
                  fontStyle: "italic",
                  color: colors.purple,
                  lineHeight: "1.8",
                  whiteSpace: "pre-wrap",
                }}>
                  {devotional.verse ||
                    devotional.scripture}
                </p>

                {devotional.verse && (
                  <p style={{
                    color: colors.softPurple,
                    fontWeight: "600",
                    fontSize: "14px",
                    marginBottom: 0,
                  }}>
                    {devotional.scripture}
                  </p>
                )}

              </div>

              <h2 style={headingStyle}>
                Reflection
              </h2>

              <p style={{
                lineHeight: "1.9",
                fontSize: "16px",
                whiteSpace: "pre-wrap",
                marginBottom: 0,
              }}>
                {devotional.reflection}
              </p>

            </section>

            {/* HEART WORK */}

            <section style={{
              ...cardStyle,
              backgroundColor: colors.lavender,
              border: "none",
            }}>

              <p style={labelStyle}>
                Reflect & Apply
              </p>

              <h2 style={headingStyle}>
                Heart Work
              </h2>

              <p style={{
                lineHeight: "1.8",
                fontSize: "16px",
                whiteSpace: "pre-wrap",
                marginBottom: 0,
              }}>
                {devotional.heartWork}
              </p>

            </section>

            {/* PRAYER FOCUS */}

            <section style={{
              ...cardStyle,
              backgroundColor: colors.softGold,
              border: "none",
            }}>

              <p style={labelStyle}>
                Fellowship with God
              </p>

              <h2 style={headingStyle}>
                Prayer Focus
              </h2>

              <p style={{
                lineHeight: "1.8",
                fontSize: "16px",
                whiteSpace: "pre-wrap",
                marginBottom: 0,
              }}>
                {devotional.prayerFocus}
              </p>

            </section>

            {/* BECOMING JOURNAL */}

            <section style={cardStyle}>

              <p style={labelStyle}>
                Personal Reflection
              </p>

              <h2 style={headingStyle}>
                My BEcoming Journal
              </h2>

              <p style={{
                lineHeight: "1.7",
                fontSize: "14px",
                color: colors.softPurple,
              }}>
                Take a moment to record what God
                is showing you today.
              </p>

              <textarea
                aria-label="My BEcoming Journal entry"
                value={journalText}
                onChange={(e) =>
                  setJournalText(e.target.value)
                }
                placeholder="What is God showing you today?"
                style={{
                  width: "100%",
                  minHeight: "180px",
                  borderRadius: "12px",
                  border: "1px solid #D7C7E0",
                  backgroundColor: "#FCFAFD",
                  color: colors.text,
                  padding: "16px",
                  fontSize: "16px",
                  lineHeight: "1.7",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />

              <button
                onClick={handleSaveJournal}
                style={{
                  ...buttonStyle,
                  backgroundColor: colors.gold,
                  color: colors.purple,
                  marginTop: "16px",
                }}
              >
                Save Journal Entry
              </button>

              {savedMessage && (
                <p role="status" style={{
                  color: colors.purple,
                  fontSize: "14px",
                  textAlign: "center",
                  marginTop: "12px",
                }}>
                  {savedMessage}
                </p>
              )}

              <button
                onClick={handleMarkComplete}
                disabled={isComplete}
                style={{
                  ...buttonStyle,
                  backgroundColor: isComplete
                    ? "#E0EAE2"
                    : colors.purple,
                  color: isComplete
                    ? "#315B3A"
                    : colors.white,
                  marginTop: "12px",
                  cursor: isComplete
                    ? "default"
                    : "pointer",
                }}
              >
                {isComplete
                  ? "✓ Devotional Completed"
                  : "Mark as Complete"}
              </button>

              {isComplete && (
                <p style={{
                  color: colors.softPurple,
                  fontSize: "14px",
                  textAlign: "center",
                  lineHeight: "1.7",
                }}>
                  Every step of obedience matters.
                  Continue growing with intention.
                </p>
              )}

              <p style={{
                color: colors.softPurple,
                fontSize: "12px",
                lineHeight: "1.6",
                marginBottom: 0,
                textAlign: "center",
              }}>
                Journal entries and progress are currently
                saved on this browser.
              </p>

            </section>

          </>

        )}

        {/* PREVIOUS DEVOTIONALS */}

        <section style={{
          ...cardStyle,
          textAlign: "center",
        }}>

          <h2 style={headingStyle}>
            Revisit the Journey
          </h2>

          <p style={{
            color: colors.softPurple,
            fontSize: "14px",
            lineHeight: "1.7",
          }}>
            Continue reflecting on previous devotionals
            and revisit the truths that have strengthened
            your journey.
          </p>

          <Link href="/devotionals" style={{
            ...buttonStyle,
            backgroundColor: colors.lavender,
            color: colors.purple,
          }}>
            Explore Previous Devotionals
          </Link>

        </section>

        {/* FOOTER */}

        <footer style={{
          textAlign: "center",
          padding: "20px 0",
          color: colors.softPurple,
        }}>

          <p style={{
            fontFamily: "Georgia, serif",
            fontSize: "20px",
            color: colors.purple,
            fontWeight: "600",
            marginBottom: "8px",
          }}>
            Rise Higher. Become More.
          </p>

          <p style={{ fontSize: "12px" }}>
            Ascent &amp; Becoming Institute
          </p>

          <Link href="/" style={{
            color: colors.purple,
            fontWeight: "600",
            textDecoration: "none",
            fontSize: "14px",
          }}>
            ← Return to Home
          </Link>

        </footer>

      </div>

    </main>
  );
}
