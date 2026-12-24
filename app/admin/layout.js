import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function AdminLayout({ children }) {
  const user = await currentUser();

  if (!user || user.publicMetadata?.role !== "admin") {
    return (
      <main
        style={{
          minHeight: "100vh",
          backgroundColor: "#FAF7F0",
          color: "#49245F",
          padding: "60px 24px",
          textAlign: "center",
        }}
      >
        <h1>Access Restricted</h1>

        <p>
          This section is reserved for authorized
          Ascent &amp; Becoming administrators.
        </p>

        <Link
          href="/"
          style={{
            display: "inline-block",
            backgroundColor: "#49245F",
            color: "#FFFFFF",
            padding: "14px 24px",
            borderRadius: "10px",
            textDecoration: "none",
            marginTop: "20px",
          }}
        >
          Return to Home
        </Link>
      </main>
    );
  }

  return <>{children}</>;
}
