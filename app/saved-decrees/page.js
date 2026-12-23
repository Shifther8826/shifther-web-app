import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import RemoveFavoriteButton from "./RemoveFavoriteButton";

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

const cardStyle = {
  backgroundColor: colors.white,
  border: "1px solid #E5DFE8",
  borderRadius: "18px",
  padding: "24px",
  marginBottom: "18px",
  boxShadow: "0 4px 16px rgba(73,36,95,0.05)",
};

const buttonStyle = {
  display: "inline-block",
  backgroundColor: colors.purple,
  color: colors.white,
  padding: "12px 20px",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: "600",
};

const mainStyle = {
  minHeight: "100vh",
  backgroundColor: colors.cream,
  color: colors.text,
  padding: "30px 18px 110px",
};

function TabLink({ href, active, children }) {
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      style={{
        flex: "1 1 140px",
        textAlign: "center",
        backgroundColor: active
          ? colors.purple
          : colors.lavender,
        color: active ? colors.white : colors.purple,
        padding: "14px 12px",
        borderRadius: "12px",
        textDecoration: "none",
        fontWeight: "600",
      }}
    >
      {children}
    </a>
  );
}

function StatCard({ label, number }) {
  return (
    <div style={cardStyle}>
      <p
        style={{
          color: colors.softPurple,
          fontWeight: "600",
          marginTop: 0,
        }}
      >
        {label}
      </p>

      <p
        style={{
          fontSize: "36px",
          fontWeight: "bold",
          color: colors.purple,
          margin: 0,
        }}
      >
        {number}
      </p>
    </div>
  );
}

function DecreeContent({ decree }) {
  return (
    <details style={{ marginTop: "18px" }}>
      <summary
        style={{
          ...buttonStyle,
          display: "list-item",
          cursor: "pointer",
        }}
      >
        {decree.audio_url
          ? "Read & Listen"
          : "Read Decree"}
      </summary>

      <div style={{ paddingTop: "18px" }}>
        <p
          style={{
            whiteSpace: "pre-wrap",
            lineHeight: "1.8",
            color: colors.text,
          }}
        >
          {decree.decree_text}
        </p>

        {decree.audio_url && (
          <div
            style={{
              backgroundColor: colors.lavender,
              borderRadius: "14px",
              padding: "16px",
              marginTop: "20px",
            }}
          >
            <p
              style={{
                fontWeight: "600",
                color: colors.purple,
              }}
            >
              Listen to this decree
            </p>

            <audio
              controls
              preload="none"
              src={decree.audio_url}
              aria-label={`Listen to ${decree.title}`}
              style={{ width: "100%" }}
            >
              Your browser does not support audio playback.
            </audio>
          </div>
        )}
      </div>
    </details>
  );
}

async function getFavorites(supabase, userId = null) {
  const favorites = [];
  const pageSize = 500;
  let lastId = null;

  while (true) {
    let query = supabase
      .from("favorite_decrees")
      .select("id, decree_id, created_at")
      .order("id", { ascending: true })
      .limit(pageSize);

    if (userId !== null) {
      query = query.eq("user_id", userId);
    }

    if (lastId !== null) {
      query = query.gt("id", lastId);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    const rows = data || [];

    favorites.push(...rows);

    if (rows.length < pageSize) {
      break;
    }

    lastId = rows[rows.length - 1].id;
  }

  return favorites;
}

async function getReleasedDecrees(supabase, favorites) {
  const ids = [
    ...new Set(favorites.map((favorite) => favorite.decree_id)),
  ];

  const decrees = [];
  const releaseTime = new Date().toISOString();

  for (let i = 0; i < ids.length; i += 100) {
    const batch = ids.slice(i, i + 100);

    const { data, error } = await supabase
      .from("weekly_decrees")
      .select(
        "id, title, scripture, decree_text, audio_url, release_date"
      )
      .in("id", batch)
      .lte("release_date", releaseTime);

    if (error) {
      throw error;
    }

    decrees.push(...(data || []));
  }

  return decrees;
}

function PersonalCollection({ favorites, decrees }) {
  const decreeMap = new Map(
    decrees.map((decree) => [decree.id, decree])
  );

  const sortedFavorites = [...favorites].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

  const uniqueFavorites = [
    ...new Map(
      sortedFavorites.map((favorite) => [
        favorite.decree_id,
        favorite,
      ])
    ).values(),
  ];

  return (
    <>
      <StatCard
        label="My Saved Decrees"
        number={uniqueFavorites.length}
      />

      {uniqueFavorites.length === 0 ? (
        <section
          style={{
            ...cardStyle,
            textAlign: "center",
            padding: "40px 20px",
          }}
        >
          <h2 style={{ color: colors.purple }}>
            Your collection begins here
          </h2>

          <p style={{ lineHeight: "1.7" }}>
            Save the decrees that speak to your spiritual
            journey and return to them whenever you need
            encouragement, strength, and renewed faith.
          </p>

          <a href="/decrees" style={buttonStyle}>
            Explore Weekly Decree
          </a>
        </section>
      ) : (
        uniqueFavorites.map((favorite) => {
          const decree = decreeMap.get(favorite.decree_id);

          if (!decree) {
            return (
              <section key={favorite.id} style={cardStyle}>
                <h3 style={{ color: colors.purple }}>
                  Decree Currently Unavailable
                </h3>

                <p>
                  This decree is no longer available to view.
                  Your saved bookmark has been retained.
                </p>

                <RemoveFavoriteButton
                  decreeId={favorite.decree_id}
                />
              </section>
            );
          }

          return (
            <section key={favorite.id} style={cardStyle}>
              <h2
                style={{
                  color: colors.purple,
                  fontSize: "23px",
                  marginTop: 0,
                }}
              >
                {decree.title}
              </h2>

              <p
                style={{
                  color: colors.softPurple,
                  fontWeight: "600",
                }}
              >
                {decree.scripture}
              </p>

              <DecreeContent decree={decree} />

              <RemoveFavoriteButton
                decreeId={decree.id}
              />
            </section>
          );
        })
      )}
    </>
  );
}

function CommunityImpact({ favorites, decrees }) {
  const counts = new Map();

  favorites.forEach((favorite) => {
    const id = favorite.decree_id;
    counts.set(id, (counts.get(id) || 0) + 1);
  });

  const ranked = decrees
    .map((decree) => ({
      ...decree,
      saves: counts.get(decree.id) || 0,
    }))
    .filter((decree) => decree.saves > 0)
    .sort((a, b) => b.saves - a.saves);

  const totalSaves = ranked.reduce(
    (sum, decree) => sum + decree.saves,
    0
  );

  const topDecree = ranked[0];

  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "14px",
        }}
      >
        <StatCard
          label="Total Community Saves"
          number={totalSaves}
        />

        <StatCard
          label="Decrees Saved by the Community"
          number={ranked.length}
        />
      </div>

      {!topDecree ? (
        <section style={cardStyle}>
          <h2 style={{ color: colors.purple }}>
            Every declaration matters
          </h2>

          <p style={{ lineHeight: "1.7" }}>
            As members save their favorite decrees,
            we will celebrate the declarations that
            are encouraging our Ascent &amp; BEcoming
            community.
          </p>
        </section>
      ) : (
        <>
          <section
            style={{
              ...cardStyle,
              border: `2px solid ${colors.gold}`,
            }}
          >
            <p
              style={{
                color: colors.purple,
                backgroundColor: colors.softGold,
                padding: "10px",
                borderRadius: "8px",
                fontWeight: "bold",
              }}
            >
              Most Saved Decree
            </p>

            <h2 style={{ color: colors.purple }}>
              {topDecree.title}
            </h2>

            <p
              style={{
                color: colors.softPurple,
                fontWeight: "600",
              }}
            >
              {topDecree.scripture}
            </p>

            <DecreeContent decree={topDecree} />

            <p
              style={{
                color: colors.purple,
                fontWeight: "bold",
              }}
            >
              {topDecree.saves} community saves
            </p>
          </section>

          <h2 style={{ color: colors.purple }}>
            What&apos;s Encouraging Our Community
          </h2>

          {ranked.map((decree) => (
            <section key={decree.id} style={cardStyle}>
              <h3 style={{ color: colors.purple }}>
                {decree.title}
              </h3>

              <p style={{ color: colors.softPurple }}>
                {decree.scripture}
              </p>

              <p
                style={{
                  color: colors.purple,
                  fontWeight: "600",
                }}
              >
                {decree.saves} community saves
              </p>
            </section>
          ))}
        </>
      )}
    </>
  );
}

export default async function SavedDecreesPage({
  searchParams,
}) {
  const { userId } = await auth();
  const params = await searchParams;
  const communityView = params?.view === "community";

  if (!userId) {
    return (
      <main style={mainStyle}>
        <div
          style={{
            maxWidth: "750px",
            margin: "0 auto",
          }}
        >
          <section style={cardStyle}>
            <h1 style={{ color: colors.purple }}>
              My Saved Decrees
            </h1>

            <p style={{ lineHeight: "1.7" }}>
              Sign in to access your personal collection
              of saved decrees.
            </p>

            <a href="/" style={buttonStyle}>
              Return Home to Sign In
            </a>
          </section>
        </div>
      </main>
    );
  }

  let favorites = [];
  let decrees = [];
  let loadError = false;

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    favorites = await getFavorites(
      supabase,
      communityView ? null : userId
    );

    decrees = await getReleasedDecrees(
      supabase,
      favorites
    );
  } catch (error) {
    console.error(
      "Saved decrees loading error:",
      error?.code
    );

    loadError = true;
  }

  return (
    <main style={mainStyle}>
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

        <header style={{ margin: "25px 0" }}>
          <h1
            style={{
              color: colors.purple,
              fontSize: "34px",
              marginBottom: "10px",
            }}
          >
            {communityView
              ? "Community Impact"
              : "My Saved Decrees"}
          </h1>

          <p
            style={{
              color: colors.text,
              lineHeight: "1.7",
            }}
          >
            {communityView
              ? "Discover the declarations that are strengthening our Ascent & BEcoming community."
              : "Return to the words that strengthen your faith, renew your mind, and encourage your spiritual growth."}
          </p>
        </header>

        <nav
          aria-label="Saved decree sections"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "25px",
          }}
        >
          <TabLink
            href="/saved-decrees"
            active={!communityView}
          >
            My Saved Decrees
          </TabLink>

          <TabLink
            href="/saved-decrees?view=community"
            active={communityView}
          >
            Community Impact
          </TabLink>
        </nav>

        {loadError ? (
          <section style={cardStyle}>
            <h2 style={{ color: colors.purple }}>
              Unable to load decrees
            </h2>

            <p>
              Please refresh the page or try again shortly.
            </p>

            <a
              href={
                communityView
                  ? "/saved-decrees?view=community"
                  : "/saved-decrees"
              }
              style={buttonStyle}
            >
              Try Again
            </a>
          </section>
        ) : communityView ? (
          <CommunityImpact
            favorites={favorites}
            decrees={decrees}
          />
        ) : (
          <PersonalCollection
            favorites={favorites}
            decrees={decrees}
          />
        )}

        <div
          style={{
            textAlign: "center",
            marginTop: "30px",
          }}
        >
          <a href="/decrees" style={buttonStyle}>
            Return to Weekly Decree
          </a>
        </div>
      </div>
    </main>
  );
}
