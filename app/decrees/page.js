import { createClient } from "@supabase/supabase-js";
import FavoriteButton from "./FavoriteButton";

export const dynamic = "force-dynamic";

const colors = {
  purple: "#49245F",
  softPurple: "#79518E",
  lavender: "#EEE5F3",
  gold: "#C6A34F",
  softGold: "#F1E8CE",
  cream: "#FAF7F0",
  white: "#FFFFFF",
  text: "#38323B",
};

const linkStyle = {
  display: "inline-block",
  padding: "14px 22px",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: "600",
  textAlign: "center",
};

export default async function DecreesPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const { data: decrees, error } = await supabase
    .from("weekly_decrees")
    .select("*")
    .lte("release_date", new Date().toISOString())
    .order("release_date", { ascending: false })
    .limit(1);

  const decree = decrees?.[0];

  const imageUrl =
    decree?.image_url &&
    decree.image_url !== "/decree-bg.jpg"
      ? decree.image_url
      : null;

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: colors.cream,
        color: colors.text,
        padding: "30px 20px 50px",
      }}
    >
      <div
        style={{
          maxWidth: "850px",
          margin: "0 auto",
        }}
      >
        <a
          href="/"
          style={{
            color: colors.softPurple,
            textDecoration: "none",
            fontWeight: "600",
          }}
        >
          ← Back to Home
        </a>

        <header
          style={{
            marginTop: "24px",
            marginBottom: "24px",
            padding: "36px 28px",
            borderRadius: "20px",
            color: colors.white,
            backgroundColor: colors.purple,
            backgroundImage: imageUrl
              ? `linear-gradient(
                  rgba(49, 23, 66, 0.85),
                  rgba(73, 36, 95, 0.88)
                ), url(${JSON.stringify(imageUrl)})`
              : `linear-gradient(
                  135deg,
                  ${colors.purple},
                  ${colors.softPurple}
                )`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <p
            style={{
              color: "#E4CE91",
              fontSize: "12px",
              fontWeight: "bold",
              letterSpacing: "2px",
              margin: "0 0 12px",
            }}
          >
            ASCENT & BECOMING INSTITUTE
          </p>

          <h1
            style={{
              fontSize: "clamp(30px, 5vw, 42px)",
              margin: "0 0 12px",
              color: colors.white,
            }}
          >
            Weekly Decree
          </h1>

          <p
            style={{
              color: colors.lavender,
              fontSize: "17px",
              margin: 0,
            }}
          >
            Rise Higher. Become More.
          </p>
        </header>

        {error ? (
          <section
            style={{
              padding: "35px 24px",
              backgroundColor: colors.white,
              borderRadius: "18px",
              textAlign: "center",
            }}
          >
            <h2 style={{ color: colors.purple }}>
              Unable to load the weekly decree
            </h2>

            <p>Please refresh the page and try again.</p>
          </section>
        ) : !decree ? (
          <section
            style={{
              padding: "40px 24px",
              backgroundColor: colors.white,
              borderRadius: "18px",
              textAlign: "center",
            }}
          >
            <h2 style={{ color: colors.purple }}>
              A new declaration is coming
            </h2>

            <p style={{ lineHeight: "1.8" }}>
              Return soon for your next weekly decree.
              In the meantime, revisit the declarations
              you have saved.
            </p>
          </section>
        ) : (
          <article
            style={{
              backgroundColor: colors.white,
              padding: "clamp(20px, 5vw, 38px)",
              borderRadius: "18px",
              border: "1px solid #E5DFE8",
              boxShadow: "0 4px 20px rgba(73,36,95,0.06)",
            }}
          >
            <h2
              style={{
                color: colors.purple,
                fontSize: "clamp(26px, 4vw, 32px)",
                margin: "0 0 15px",
              }}
            >
              {decree.title}
            </h2>

            <p
              style={{
                color: colors.softPurple,
                fontSize: "17px",
                fontWeight: "bold",
                marginBottom: "24px",
              }}
            >
              {decree.scripture}
            </p>

            <div
              style={{
                width: "65px",
                height: "3px",
                backgroundColor: colors.gold,
                marginBottom: "28px",
              }}
            />

            <div
              style={{
                color: colors.text,
                fontSize: "18px",
                lineHeight: "1.9",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
              }}
            >
              {decree.decree_text}
            </div>

            {decree.audio_url && (
              <section
                style={{
                  marginTop: "32px",
                  padding: "24px",
                  backgroundColor: colors.lavender,
                  borderRadius: "16px",
                }}
              >
                <h3
                  style={{
                    color: colors.purple,
                    marginTop: 0,
                    marginBottom: "16px",
                  }}
                >
                  🎧 Listen to This Week’s Decree
                </h3>

                <audio
                  key={decree.audio_url}
                  controls
                  preload="metadata"
                  style={{
                    width: "100%",
                    display: "block",
                  }}
                >
                  <source src={decree.audio_url} />
                  Your browser does not support audio
                  playback.
                </audio>
              </section>
            )}

            <div
              style={{
                marginTop: "28px",
                padding: "20px",
                borderRadius: "14px",
                backgroundColor: colors.purple,
              }}
            >
              <FavoriteButton decreeId={decree.id} />
            </div>
          </article>
        )}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px",
            marginTop: "26px",
          }}
        >
          <a
            href="/saved-decrees"
            style={{
              ...linkStyle,
              backgroundColor: colors.purple,
              color: colors.white,
            }}
          >
            My Saved Decrees
          </a>

          <a
            href="/saved-decrees?view=community"
            style={{
              ...linkStyle,
              backgroundColor: colors.lavender,
              color: colors.purple,
            }}
          >
            Community Impact
          </a>
        </div>

        <footer
          style={{
            marginTop: "40px",
            textAlign: "center",
            color: colors.softPurple,
            fontSize: "14px",
          }}
        >
          Rise Higher. Become More.
        </footer>
      </div>
    </main>
  );
}
