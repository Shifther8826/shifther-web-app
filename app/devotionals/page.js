"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { devotionals } from "../data/devotionals";
import { supabase } from "../../lib/supabase";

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

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const legacyThemes = {
  "2026-05": "Distraction Detox",
  "2026-06": "I Was Born with Purpose",
  "2026-07": "It Is All in the Name",
  "2026-08": "New Beginnings",
  "2026-09": "Just Breathe",
  "2026-10": "Seasons",
  "2026-11": "Image of Christ",
  "2026-12": "Be Still and Know That I Am God",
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

function monthKey(year, month) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

const cardStyle = {
  backgroundColor: colors.white,
  borderRadius: "16px",
  padding: "20px",
  border: "1px solid #E5DFE8",
  marginBottom: "16px",
  boxShadow: "0 4px 16px rgba(73,36,95,0.04)",
};

const headingStyle = {
  color: colors.purple,
  fontFamily: "Georgia, serif",
  marginTop: 0,
};

const labelStyle = {
  color: colors.softPurple,
  fontWeight: "700",
  fontSize: "12px",
  letterSpacing: "1.5px",
  textTransform: "uppercase",
};

const buttonStyle = {
  display: "inline-block",
  border: "none",
  borderRadius: "10px",
  padding: "12px 18px",
  fontSize: "14px",
  fontWeight: "700",
  textDecoration: "none",
  cursor: "pointer",
};

export default function DevotionalArchivePage() {
  const [today, setToday] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [openMonth, setOpenMonth] = useState("");
  const [openDay, setOpenDay] = useState(null);
  const [monthlyThemes, setMonthlyThemes] = useState({});

  useEffect(() => {
    const currentDate = new Date();
    setToday(currentDate);
    setSelectedYear(currentDate.getFullYear());

    setOpenMonth(
      monthKey(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1
      )
    );
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMonthlyThemes() {
      const { data, error } = await supabase
        .from("monthly_themes")
        .select("year, month, title, image_url")
        .eq("is_published", true);

      if (!error && active) {
        const themes = {};

        (data || []).forEach((theme) => {
          themes[monthKey(theme.year, theme.month)] = theme;
        });

        setMonthlyThemes(themes);
      }

      if (error) {
        console.error("Monthly themes:", error.message);
      }
    }

    loadMonthlyThemes();

    return () => {
      active = false;
    };
  }, []);

  const unlockedDevotionals = today
    ? devotionals
        .map((devotional, index) => ({
          devotional,
          index,
          date: getDevotionalDate(devotional, index),
        }))
        .filter((item) => item.date <= today)
        .sort((a, b) => b.date - a.date)
    : [];

  const availableYears = [
    ...new Set(
      unlockedDevotionals.map((item) =>
        item.date.getFullYear()
      )
    ),
  ].sort((a, b) => b - a);

  const activeYear = availableYears.includes(selectedYear)
    ? selectedYear
    : availableYears[0];

  const yearDevotionals = unlockedDevotionals.filter(
    (item) => item.date.getFullYear() === activeYear
  );

  const monthlyCollections = {};

  yearDevotionals.forEach((item) => {
    const key = monthKey(
      item.date.getFullYear(),
      item.date.getMonth() + 1
    );

    if (!monthlyCollections[key]) {
      monthlyCollections[key] = [];
    }

    monthlyCollections[key].push(item);
  });

  function handleYearChange(year) {
    setSelectedYear(year);
    setOpenMonth("");
    setOpenDay(null);
  }

  function handleMonthToggle(key) {
    setOpenMonth(openMonth === key ? "" : key);
    setOpenDay(null);
  }

  function handleDayToggle(index) {
    setOpenDay(openDay === index ? null : index);
  }

  if (!today) {
    return (
      <main style={{
        minHeight: "100vh",
        backgroundColor: colors.cream,
        color: colors.purple,
        textAlign: "center",
        padding: "40px 20px",
      }}>
        Preparing your devotional library...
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
        maxWidth: "800px",
        width: "100%",
        margin: "0 auto",
      }}>

        {/* PAGE NAVIGATION */}

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
        }}>

          <Link href="/" style={{
            color: colors.purple,
            fontWeight: "600",
            fontSize: "14px",
            textDecoration: "none",
          }}>
            ← Home
          </Link>

          <Link href="/devotionals/today" style={{
            color: colors.purple,
            fontWeight: "600",
            fontSize: "14px",
            textDecoration: "none",
          }}>
            Today's Devotional →
          </Link>

        </header>

        {/* ARCHIVE HEADER */}

        <section style={{
          backgroundColor: colors.purple,
          borderRadius: "20px",
          padding: "30px 24px",
          color: colors.white,
          marginBottom: "24px",
        }}>

          <p style={{
            ...labelStyle,
            color: "#E5C66B",
            marginTop: 0,
          }}>
            Your Spiritual Growth Library
          </p>

          <h1 style={{
            fontFamily: "Georgia, serif",
            fontSize: "34px",
            lineHeight: "1.2",
            margin: "12px 0",
            color: colors.white,
          }}>
            Revisit the Journey
          </h1>

          <p style={{
            fontSize: "15px",
            lineHeight: "1.8",
            color: "#F1E8F5",
            marginBottom: 0,
          }}>
            Revisit the truths that have strengthened
            your journey of becoming. Every devotional
            offers another opportunity to reflect,
            pray and grow with intention.
          </p>

        </section>

        {/* LIBRARY SUMMARY */}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "12px",
          marginBottom: "28px",
        }}>

          <div style={{
            backgroundColor: colors.lavender,
            padding: "20px 12px",
            borderRadius: "14px",
            textAlign: "center",
          }}>

            <h2 style={{
              color: colors.purple,
              fontSize: "28px",
              margin: "0 0 8px",
            }}>
              {unlockedDevotionals.length}
            </h2>

            <p style={{
              ...labelStyle,
              margin: 0,
            }}>
              Available Devotionals
            </p>

          </div>

          <div style={{
            backgroundColor: colors.softGold,
            padding: "20px 12px",
            borderRadius: "14px",
            textAlign: "center",
          }}>

            <h2 style={{
              color: colors.purple,
              fontSize: "28px",
              margin: "0 0 8px",
            }}>
              {Object.keys(monthlyCollections).length}
            </h2>

            <p style={{
              ...labelStyle,
              margin: 0,
            }}>
              Monthly Collections
            </p>

          </div>

        </div>

        {/* YEAR SELECTION */}

        <h2 style={headingStyle}>
          Explore by Year
        </h2>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "28px",
        }}>

          {availableYears.map((year) => (
            <button
              key={year}
              onClick={() => handleYearChange(year)}
              aria-pressed={activeYear === year}
              style={{
                ...buttonStyle,
                backgroundColor: activeYear === year
                  ? colors.purple
                  : colors.lavender,
                color: activeYear === year
                  ? colors.white
                  : colors.purple,
                minWidth: "100px",
              }}
            >
              {year}
            </button>
          ))}

        </div>

        {/* MONTHLY COLLECTIONS */}

        <h2 style={headingStyle}>
          Monthly Collections
        </h2>

        <p style={{
          color: colors.softPurple,
          fontSize: "14px",
          lineHeight: "1.7",
          marginBottom: "20px",
        }}>
          Select a month to explore the devotionals
          available in that collection.
        </p>

        {Object.keys(monthlyCollections).length === 0 && (
          <section style={cardStyle}>
            No devotionals are available yet.
            Please check back soon.
          </section>
        )}

        {Object.entries(monthlyCollections).map(
          ([key, entries]) => {

            const month = entries[0].date.getMonth();
            const year = entries[0].date.getFullYear();
            const theme = monthlyThemes[key];

            const themeTitle =
              theme?.title ||
              legacyThemes[key] ||
              `${monthNames[month]} Devotionals`;

            const isOpen = openMonth === key;

            return (
              <section
                key={key}
                style={{
                  ...cardStyle,
                  padding: 0,
                  overflow: "hidden",
                }}
              >

                {/* MONTHLY COLLECTION HEADER */}

                <button
                  onClick={() => handleMonthToggle(key)}
                  aria-expanded={isOpen}
                  style={{
                    display: "block",
                    width: "100%",
                    border: "none",
                    backgroundColor: colors.white,
                    padding: 0,
                    textAlign: "left",
                    cursor: "pointer",
                    color: colors.purple,
                  }}
                >

                  {theme?.image_url && (
                    <img
                      src={theme.image_url}
                      alt={themeTitle}
                      loading="lazy"
                      style={{
                        width: "100%",
                        aspectRatio: "3 / 1",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  )}

                  <div style={{
                    padding: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}>

                    <div>

                      <p style={{
                        ...labelStyle,
                        marginTop: 0,
                        marginBottom: "8px",
                      }}>
                        {monthNames[month]} {year}
                      </p>

                      <h3 style={{
                        ...headingStyle,
                        fontSize: "23px",
                        marginBottom: "8px",
                      }}>
                        {themeTitle}
                      </h3>

                      <p style={{
                        color: colors.softPurple,
                        fontSize: "13px",
                        margin: 0,
                      }}>
                        {entries.length} available
                        {" "}
                        {entries.length === 1
                          ? "devotional"
                          : "devotionals"}
                      </p>

                    </div>

                    <span aria-hidden="true" style={{
                      fontSize: "24px",
                      color: colors.softPurple,
                    }}>
                      {isOpen ? "−" : "+"}
                    </span>

                  </div>

                </button>

                {/* DAILY DEVOTIONAL LIST */}

                {isOpen && (
                  <div style={{
                    backgroundColor: "#F8F4FA",
                    padding: "16px",
                  }}>

                    {entries.map((item) => {

                      const devotional = item.devotional;
                      const expanded = openDay === item.index;

                      const dateLabel =
                        item.date.toLocaleDateString(
                          "en-US",
                          {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          }
                        );

                      return (
                        <article
                          key={item.index}
                          style={{
                            backgroundColor: colors.white,
                            borderRadius: "12px",
                            marginBottom: "12px",
                            overflow: "hidden",
                            border: "1px solid #E5DFE8",
                          }}
                        >

                          <button
                            onClick={() =>
                              handleDayToggle(item.index)
                            }
                            aria-expanded={expanded}
                            style={{
                              width: "100%",
                              padding: "18px",
                              border: "none",
                              backgroundColor: colors.white,
                              textAlign: "left",
                              color: colors.purple,
                              cursor: "pointer",
                            }}
                          >

                            <div style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "12px",
                            }}>

                              <div>

                                <p style={{
                                  ...labelStyle,
                                  margin: "0 0 8px",
                                }}>
                                  {dateLabel}
                                </p>

                                <h4 style={{
                                  color: colors.purple,
                                  fontSize: "17px",
                                  lineHeight: "1.5",
                                  margin: "0 0 6px",
                                }}>
                                  {typeof devotional.day
                                    === "number"
                                    ? `Day ${devotional.day}`
                                    : devotional.day}
                                </h4>

                                <p style={{
                                  color: colors.softPurple,
                                  fontSize: "13px",
                                  lineHeight: "1.5",
                                  margin: 0,
                                }}>
                                  {devotional.week}
                                </p>

                              </div>

                              <span
                                aria-hidden="true"
                                style={{
                                  fontSize: "20px",
                                  color: colors.softPurple,
                                }}
                              >
                                {expanded ? "−" : "+"}
                              </span>

                            </div>

                          </button>

                          {/* EXPANDED DEVOTIONAL */}

                          {expanded && (
                            <div style={{
                              padding: "4px 18px 24px",
                            }}>

                              <div style={{
                                backgroundColor:
                                  colors.lavender,
                                borderLeft:
                                  `4px solid ${colors.purple}`,
                                borderRadius: "10px",
                                padding: "18px",
                                marginBottom: "24px",
                              }}>

                                <p style={labelStyle}>
                                  Scripture
                                </p>

                                <p style={{
                                  fontFamily: "Georgia, serif",
                                  color: colors.purple,
                                  fontSize: "17px",
                                  fontStyle: "italic",
                                  lineHeight: "1.8",
                                  whiteSpace: "pre-wrap",
                                }}>
                                  {devotional.verse ||
                                    devotional.scripture}
                                </p>

                                {devotional.verse && (
                                  <p style={{
                                    fontWeight: "600",
                                    fontSize: "14px",
                                    color: colors.softPurple,
                                    marginBottom: 0,
                                  }}>
                                    {devotional.scripture}
                                  </p>
                                )}

                              </div>

                              <h3 style={headingStyle}>
                                Reflection
                              </h3>

                              <p style={{
                                fontSize: "16px",
                                lineHeight: "1.9",
                                whiteSpace: "pre-wrap",
                                marginBottom: "24px",
                              }}>
                                {devotional.reflection}
                              </p>

                              <div style={{
                                backgroundColor:
                                  colors.lavender,
                                padding: "18px",
                                borderRadius: "12px",
                                marginBottom: "16px",
                              }}>

                                <p style={labelStyle}>
                                  Reflect & Apply
                                </p>

                                <h3 style={headingStyle}>
                                  Heart Work
                                </h3>

                                <p style={{
                                  lineHeight: "1.8",
                                  whiteSpace: "pre-wrap",
                                  marginBottom: 0,
                                }}>
                                  {devotional.heartWork}
                                </p>

                              </div>

                              <div style={{
                                backgroundColor:
                                  colors.softGold,
                                padding: "18px",
                                borderRadius: "12px",
                              }}>

                                <p style={labelStyle}>
                                  Fellowship with God
                                </p>

                                <h3 style={headingStyle}>
                                  Prayer Focus
                                </h3>

                                <p style={{
                                  lineHeight: "1.8",
                                  whiteSpace: "pre-wrap",
                                  marginBottom: 0,
                                }}>
                                  {devotional.prayerFocus}
                                </p>

                              </div>

                              <button
                                onClick={() =>
                                  setOpenDay(null)
                                }
                                style={{
                                  ...buttonStyle,
                                  backgroundColor:
                                    colors.lavender,
                                  color: colors.purple,
                                  width: "100%",
                                  marginTop: "20px",
                                }}
                              >
                                Close Devotional
                              </button>

                            </div>
                          )}

                        </article>
                      );
                    })}

                  </div>
                )}

              </section>
            );
          }
        )}

        {/* RETURN TO TODAY */}

        <section style={{
          ...cardStyle,
          textAlign: "center",
          marginTop: "28px",
        }}>

          <h2 style={headingStyle}>
            Continue Growing
          </h2>

          <p style={{
            color: colors.softPurple,
            fontSize: "14px",
            lineHeight: "1.7",
          }}>
            Every day is another opportunity to
            deepen your relationship with Christ.
          </p>

          <Link
            href="/devotionals/today"
            style={{
              ...buttonStyle,
              backgroundColor: colors.purple,
              color: colors.white,
              display: "block",
              marginBottom: "12px",
            }}
          >
            Return to Today's Devotional
          </Link>

          <Link
            href="/"
            style={{
              ...buttonStyle,
              backgroundColor: colors.lavender,
              color: colors.purple,
              display: "block",
            }}
          >
            Back to Home
          </Link>

        </section>

        {/* FOOTER */}

        <footer style={{
          textAlign: "center",
          padding: "24px 0",
          color: colors.softPurple,
        }}>

          <p style={{
            fontFamily: "Georgia, serif",
            fontWeight: "600",
            fontSize: "20px",
            color: colors.purple,
            marginBottom: "8px",
          }}>
            Rise Higher. Become More.
          </p>

          <p style={{ fontSize: "12px" }}>
            Ascent &amp; Becoming Institute
          </p>

        </footer>

      </div>

    </main>
  );
}
