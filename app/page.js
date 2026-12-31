"use client";

import { useEffect, useState } from "react";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
  useClerk,
} from "@clerk/nextjs";
import { supabase } from "../lib/supabase";
const prayerUrl =
  "https://forms.gle/pNgSug4vDDtzsFXNA";

const dailyFocus = [
  "Make room for God today. Slow down and draw near.",
  "Guard your heart today. Be intentional about what you allow in.",
  "Stay consistent today. Small obedience leads to transformation.",
  "Trust God fully today. Release what you cannot control.",
  "Examine your heart today. What is God revealing to you?",
  "Surrender your plans today. Let God lead your steps.",
  "Give God your full attention today. Not just a moment, but your focus.",
];

const features = [
  {
    title: "Daily Devotional",
    description: "Renew your mind through the Word of God.",
    icon: "book",
    href: "/devotionals/today",
  },
  {
    title: "Weekly Decree",
    description: "Speak the Word and strengthen your faith.",
    icon: "headphones",
    href: "/decrees",
  },
  {
    title: "Bible Study",
    description: "Explore Scripture, reflect and grow.",
    icon: "bible",
    href: "/bible",
  },
  {
    title: "Prayer Requests",
    description: "Allow us to stand with you in prayer.",
    icon: "heart",
    href: prayerUrl,
    external: true,
  },
  {
    title: "Saved Decrees",
    description: "Return to your personal declarations.",
    icon: "bookmark",
    href: "/saved-decrees",
  },
  {
    title: "Resource Library",
    description: "Discover tools for personal transformation.",
    icon: "library",
    href: "/resources",
  },
  {
    title: "Upcoming Events",
    description: "Connect, learn and grow in community.",
    icon: "calendar",
    href: "/events",
  },
];

function Icon({ name }) {
  const paths = {
    home: (
      <>
        <path d="M3 10l9-7 9 7" />
        <path d="M5 9v12h14V9M9 21v-7h6v7" />
      </>
    ),
    book: (
      <>
        <path d="M12 7c-3-3-7-3-10-2v15c4-1 7-1 10 2" />
        <path d="M12 7c3-3 7-3 10-2v15c-4-1-7-1-10 2M12 7v15" />
      </>
    ),
    bible: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M12 6v9M9 9h6M8 18h8" />
      </>
    ),
    headphones: (
      <>
        <path d="M3 14v-3a9 9 0 0118 0v3" />
        <rect x="3" y="12" width="5" height="9" rx="2" />
        <rect x="16" y="12" width="5" height="9" rx="2" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0l-1 1-1-1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z" />
    ),
    bookmark: (
      <path d="M6 3h12v18l-6-4-6 4z" />
    ),
    library: (
      <>
        <rect x="3" y="4" width="4" height="16" rx="1" />
        <rect x="10" y="4" width="4" height="16" rx="1" />
        <path d="M17 5l4 14" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 21v-2a8 8 0 0116 0v2" />
      </>
    ),
  };

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function HomePage() {
    const { openUserProfile, openSignIn } = useClerk();
  const [today, setToday] = useState(null);
  const [month, setMonth] = useState(null);

  useEffect(() => {
    function updateDate() {
      const date = new Date();
      setToday(date.getDay());
      setMonth(date.getMonth());
    }

    updateDate();

    const timer = setInterval(updateDate, 60000);

    return () => clearInterval(timer);
  }, []);

  const fallbackTheme =
    month === 11
      ? {
          label: "DECEMBER 2026 | MONTHLY FOCUS",
          title: "Be Still",
          description:
            "Be still and know that He is God. Make room for His presence, direction and wisdom.",
          scripture: "Psalm 46:10",
        }
      : month === 0
      ? {
          label: "JANUARY | MONTHLY FOCUS",
          title: "Connected to the Vine",
          description:
            "Moving from self-dependence to total dependence on Christ.",
          scripture: "John 15:5",
        }
      : {
          label: "YOUR SPIRITUAL GROWTH JOURNEY",
          title: "Rise Higher. Become More.",
          description:
            "Grow in faith, renew your mind and become intentional about your identity in Christ.",
          scripture: "Romans 12:2",
        };
const [monthlyTheme, setMonthlyTheme] = useState(null);

useEffect(() => {
  let active = true;

  async function loadMonthlyTheme() {
    const today = new Date();

    const { data, error } = await supabase
      .from("monthly_themes")
      .select("*")
      .eq("year", today.getFullYear())
      .eq("month", today.getMonth() + 1)
      .eq("is_published", true)
      .maybeSingle();

    if (!error && data && active) {
      setMonthlyTheme({
        ...data,
        label: today.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }).toUpperCase() + " | MONTHLY FOCUS",
      });
    }

    if (error) {
      console.error("Monthly theme:", error.message);
    }
  }

  loadMonthlyTheme();

  return () => {
    active = false;
  };
}, []);

const theme = monthlyTheme || fallbackTheme;

  const [todayFocus, setTodayFocus] = useState(null);

useEffect(() => {
  let active = true;

  async function loadDailyFocus() {
    const today = new Date();

    const dateKey =
      today.getFullYear() + "-" +
      String(today.getMonth() + 1).padStart(2, "0") + "-" +
      String(today.getDate()).padStart(2, "0");

    const { data, error } = await supabase
      .from("daily_focus")
      .select("focus_date, title, message, scripture")
      .eq("focus_date", dateKey)
      .eq("is_published", true)
      .maybeSingle();

    if (!error && active) {
      setTodayFocus(data);
    }

    if (error) {
      console.error("Daily Focus:", error.message);
    }
  }

  loadDailyFocus();

  return () => {
    active = false;
  };
}, []);
  return (
    <div className="ab-app">

      {/* APPLICATION HEADER */}

      <header className="ab-header">
        <div className="ab-header-inner">

          <div>
<div className="ab-brand">
  <img
    src="/ascent-becoming-logo.png"
    alt="Ascent & Becoming Institute"
    width={650}
    height={250}
    style={{
      width: "280px",
      maxWidth: "100%",
      height: "auto",
      display: "block",
    }}
  />
</div>

            <div className="ab-tagline">
              Rise Higher. Become More.
            </div>
          </div>

          <div className="ab-auth" id="account">

            <SignedOut>
              <SignInButton mode="modal">
                <button className="ab-button ab-button-outline">
                  Sign In
                </button>
              </SignInButton>

              <SignUpButton mode="modal">
                <button className="ab-button ab-button-primary">
                  Create Account
                </button>
              </SignUpButton>
            </SignedOut>

            <SignedIn>
              <UserButton />
            </SignedIn>

          </div>
        </div>
      </header>

      <main className="ab-container">

        {/* PERSONAL WELCOME */}

        <section className="ab-welcome">
          <p className="ab-eyebrow">
            FAITH • IDENTITY • TRANSFORMATION
          </p>

          <h1>
            Welcome to your BEcoming journey.
          </h1>

          <p>
            Your personal space to grow in Christ,
            renew your mind and become all that
            God has called you to be.
          </p>
        </section>

        {/* MONTHLY SPIRITUAL THEME */}

        <section className="ab-hero">

          <div
            style={{
              height: "8px",
              background:
                "linear-gradient(90deg, #79518e, #c5a052, #eee5f3)",
            }}
          />

          <div className="ab-hero-content">

            <p className="ab-eyebrow">
              {theme.label}
            </p>
{theme.image_url && (
  <img
    src={theme.image_url}
    alt={theme.title}
    style={{
      width: "100%",
      aspectRatio: "16 / 9",
      objectFit: "cover",
      borderRadius: "12px",
      display: "block",
      marginBottom: "20px",
    }}
  />
)}
            <h2>{theme.title}</h2>

            <p>{theme.description}</p>

            <p
              style={{
                color: "#efd6a0",
                fontStyle: "italic",
              }}
            >
              {theme.scripture}
            </p>

            <a
              href="/devotionals/today"
              className="ab-button ab-button-gold"
            >
              Explore Today's Devotional
            </a>

          </div>
        </section>

        {/* DAILY FOCUS */}

<section className="ab-focus">

  <p className="ab-eyebrow">
    DAILY ENCOURAGEMENT
    {todayFocus?.focus_date &&
      " · " +
      new Date(
        todayFocus.focus_date + "T12:00:00"
      ).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
      }).toUpperCase()}
  </p>

  <h2>Today's Focus</h2>

  {todayFocus?.title && (
    <h3 style={{
      color: "#49245F",
      marginBottom: "8px",
      fontSize: "18px",
    }}>
      {todayFocus.title}
    </h3>
  )}

  <p style={{ marginBottom: 0 }}>
    {todayFocus?.message ||
      (today === null
        ? "Take a moment to draw near to God."
        : dailyFocus[today])}
  </p>

  {todayFocus?.scripture && (
    <p style={{
      color: "#79518E",
      fontStyle: "italic",
      marginTop: "12px",
      marginBottom: 0,
    }}>
      {todayFocus.scripture}
    </p>
  )}

</section>

        {/* SPIRITUAL GROWTH DASHBOARD */}

        <section id="grow">

          <h2 className="ab-section-title">
            Grow With Intention
          </h2>

          <p style={{ color: "var(--ab-muted)" }}>
            Choose how you want to engage in your
            spiritual growth journey today.
          </p>

          <div className="ab-grid">

            {features.map((feature) => (
              <a
                key={feature.title}
                href={feature.href}
                className="ab-card"
                target={feature.external ? "_blank" : undefined}
                rel={
                  feature.external
                    ? "noopener noreferrer"
                    : undefined
                }
              >

                <div className="ab-card-icon">
                  <Icon name={feature.icon} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

              </a>
            ))}

          </div>
        </section>

        {/* WORSHIP AUDIO */}

        <section className="ab-audio">

          <p
            className="ab-eyebrow"
            style={{ color: "#efd6a0" }}
          >
            AN ATMOSPHERE OF WORSHIP
          </p>

          <h2>Ascent &amp; BEcoming Sound</h2>

          <p>
            Take a moment to quiet your thoughts
            and create an atmosphere of worship.
          </p>

          <audio
            controls
            preload="none"
            aria-label="Ascent and Becoming worship audio"
          >
            <source
              src="/im-becoming-theme.mp3"
              type="audio/mpeg"
            />
            Your browser does not support audio playback.
          </audio>

        </section>

        {/* FOUNDER WELCOME */}

        <section className="ab-founder">

          <img
            src="/michelle-ascent.jpg"
            alt="Dr. Michelle McCormick, Founder"
            loading="lazy"
          />

          <div>

            <p className="ab-eyebrow">
              FROM OUR FOUNDER
            </p>

            <h2>Be Intentional About Becoming.</h2>

            <p>
              My desire is to see women rise above
              the limitations of their past, renew
              their minds through the Word of God,
              develop God-confidence and boldly
              walk in their God-given purpose.
            </p>

            <p>
              <strong>
                Dr. Michelle McCormick
              </strong>

              <br />

              Founder, Ascent &amp; BEcoming Institute
            </p>
<a
  href="https://www.michelleshifts.com"
  target="_blank"
  rel="noopener noreferrer"
  className="ab-button ab-button-primary"
>
  Visit Our Website ↗
</a>
          </div>
        </section>

   

      </main>
{/* LEGAL FOOTER */}
<footer
  style={{
    backgroundColor: "#2b0a3d",
    color: "#e5e7eb",
    textAlign: "center",
    padding: "24px 16px 100px",
    marginTop: "32px",
    fontSize: "13px",
  }}
>
  <p style={{ fontSize: "16px", fontWeight: "bold", color: "#facc15", marginBottom: "8px" }}>
  Ascent &amp; Becoming Institute
</p>

<p style={{ marginBottom: "16px" }}>
  <a
    href="https://www.michelleshifts.com"
    target="_blank"
    rel="noopener noreferrer"
    style={{ color: "#facc15", textDecoration: "underline" }}
  >
    www.michelleshifts.com
  </a>
</p>
      
      <div
    style={{
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: "16px",
      marginBottom: "20px",
    }}
  >
    <a href="/privacy" style={{ color: "#facc15" }}>
      Privacy Policy
    </a>

    <a href="/terms" style={{ color: "#facc15" }}>
      Terms of Service
    </a>

    <a href="/account-deletion" style={{ color: "#facc15" }}>
      Account Deletion
    </a>
  </div>

  <div
    style={{
      borderTop: "1px solid rgba(255,255,255,0.15)",
      paddingTop: "20px",
    }}
  >
    <p>
      © 2027 Ascent &amp; Becoming Institute
    </p>

    <p style={{ color: "#facc15", marginTop: "8px" }}>
      Rise Higher. Become More.
    </p>
  </div>
</footer>
      {/* BOTTOM NAVIGATION */}

      <nav
        className="ab-nav"
        aria-label="Main navigation"
      >

        <div className="ab-nav-inner">

          <a href="/" aria-current="page">
            <Icon name="home" />
            <span>Home</span>
          </a>

          <a href="#grow">
            <Icon name="book" />
            <span>Grow</span>
          </a>

          <a
            href={prayerUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="heart" />
            <span>Prayer</span>
          </a>

          <a href="/resources">
            <Icon name="library" />
            <span>Resources</span>
          </a>

         <SignedIn>
  <button
    type="button"
    onClick={() => openUserProfile()}
  >
    <Icon name="user" />
    <span>Account</span>
  </button>
</SignedIn>

<SignedOut>
  <button
    type="button"
    onClick={() => openSignIn()}
  >
    <Icon name="user" />
    <span>Account</span>
  </button>
</SignedOut>

        </div>

      </nav>

    </div>
  );
}
