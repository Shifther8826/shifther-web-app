
export const metadata = {
  title: "Privacy Policy | Ascent & Becoming Institute",
  description: "Privacy Policy for the Ascent & Becoming Institute App",
};

export default function PrivacyPolicyPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #2b0a3d 0%, #120018 100%)",
        color: "white",
        padding: "40px 20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <section
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          background: "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          borderRadius: "18px",
          padding: "32px",
          lineHeight: "1.7",
        }}
      >
        <h1 style={{ fontSize: "36px", marginBottom: "10px", color: "#facc15" }}>
          Privacy Policy
        </h1>

        <p style={{ color: "#facc15", fontWeight: "bold" }}>
          Ascent & Becoming Institute
        </p>

        <p style={{ marginBottom: "24px", color: "#e5e7eb" }}>
          Originally Effective: May 12, 2026
          <br />
          Last Updated: December 24, 2026
        </p>

        <p>
          Ascent & Becoming Institute respects your privacy. This Privacy
          Policy explains how we collect, use, store, and protect information
          when you use our app, website, devotionals, weekly decrees,
          spiritual development resources, and related services.
        </p>

        <h2 style={headingStyle}>1. Information We Collect</h2>

        <p>
          Depending on the features you use, we may collect the following
          information:
        </p>

        <ul>
          <li>Name and email address</li>
          <li>Account identifiers and authentication information</li>
          <li>Saved decrees, favorites, and other saved content</li>
          <li>App activity and usage information</li>
          <li>Prayer requests and voluntarily submitted information</li>
          <li>Reflections or journal entries, where available</li>
          <li>Device, browser, and technical information</li>
        </ul>

        <h2 style={headingStyle}>2. Account Authentication and Google Sign-In</h2>

        <p>
          Ascent & Becoming Institute uses Clerk to provide account
          registration, authentication, and account management.
        </p>

        <p>
          If you choose to sign in using Google, we may receive basic
          account information authorized by you, such as your name,
          email address, profile image, and account identifier.
          This information is used to authenticate your account and
          provide access to app features.
        </p>

        <p>
          We do not receive your Google account password. Google
          authentication is managed through Google and Clerk.
        </p>

        <h2 style={headingStyle}>3. How We Use Your Information</h2>

        <p>We use your information to:</p>

        <ul>
          <li>Provide access to the app and its features</li>
          <li>Authenticate users and manage accounts</li>
          <li>Provide devotionals, decrees, and spiritual resources</li>
          <li>Maintain saved content and account preferences</li>
          <li>Improve app functionality and user experience</li>
          <li>Respond to support requests and prayer requests</li>
          <li>Communicate important service updates</li>
          <li>Maintain platform security and prevent misuse</li>
        </ul>

        <h2 style={headingStyle}>4. Third-Party Service Providers</h2>

        <p>
          We use third-party service providers to support the operation,
          authentication, hosting, and storage of the app.
        </p>

        <ul>
          <li>Clerk: account authentication and management</li>
          <li>Supabase: database and storage services</li>
          <li>Vercel: application hosting and deployment</li>
          <li>Google: optional sign-in and external forms</li>
        </ul>

        <p>
          These providers may process information necessary to deliver
          their respective services and are subject to their own
          applicable privacy policies.
        </p>

        <p>
          We do not sell, rent, or trade your personal information.
        </p>

        <h2 style={headingStyle}>5. Prayer Requests and Submitted Content</h2>

        <p>
          Information voluntarily submitted through prayer requests,
          forms, reflections, or other interactive features may be
          processed or reviewed by authorized personnel when necessary
          to respond to requests, provide support, or operate the app.
        </p>

        <p>
          Please exercise discretion when submitting sensitive personal,
          medical, financial, or confidential information. The app is
          not intended to serve as a confidential clinical record or
          emergency support service.
        </p>

        <h2 style={headingStyle}>6. Saved Content and App Activity</h2>

        <p>
          The app may allow you to save decrees, devotionals, favorites,
          and other resources. Saved information may be associated with
          your account so that you can access it when you return.
        </p>

        <p>
          App activity information may also be used to support
          functionality, understand engagement, and improve the
          overall user experience.
        </p>

        <h2 style={headingStyle}>7. Data Sharing</h2>

        <p>
          We may share information with service providers as necessary
          to operate the app, comply with legal obligations, protect
          user safety, or maintain the security of the platform.
        </p>

        <h2 style={headingStyle}>8. Data Security and Retention</h2>

        <p>
          We take reasonable steps to protect personal information
          against unauthorized access, misuse, loss, and disclosure.
          However, no online platform can guarantee complete security.
        </p>

        <p>
          Personal information may be retained for as long as necessary
          to provide our services, maintain accounts, resolve disputes,
          comply with legal obligations, and protect platform security.
        </p>

        <h2 style={headingStyle}>9. Children's Privacy</h2>

        <p>
          The Ascent & Becoming Institute App is not directed to
          children under the age of 13. We do not knowingly collect
          personal information from children under 13.
        </p>

        <p>
          If we become aware that personal information from a child
          under 13 has been collected, we will take appropriate steps
          to delete it.
        </p>

        <h2 style={headingStyle}>10. Account Deletion and Privacy Requests</h2>

        <p>
          Users may request access to, correction of, or deletion of
          their personal information by contacting us at:
        </p>

        <p>
          <strong>Email:</strong>{" "}
          <a href="mailto:info@michelleshifts.com" style={linkStyle}>
            info@michelleshifts.com
          </a>
        </p>

        <p>
          Please include the email address associated with your account.
          We may need to verify your identity before processing a
          request.
        </p>

        <p>
          Account deletion information is available on our{" "}
          <a href="/account-deletion" style={linkStyle}>
            Account Deletion page
          </a>.
        </p>

        <p>
          Certain information may be retained when required by law
          or for legitimate security and legal purposes.
        </p>

        <h2 style={headingStyle}>11. External Links</h2>

        <p>
          Our app may contain links to external websites, videos,
          registration forms, and other resources. We are not
          responsible for the privacy practices of independently
          operated third-party websites.
        </p>

        <h2 style={headingStyle}>12. Nature of Our Services</h2>

        <p>
          Ascent & Becoming Institute provides Christian spiritual
          development, educational, inspirational, and personal
          growth resources.
        </p>

        <p>
          These resources are not a substitute for professional
          medical care, psychological treatment, or emergency
          assistance.
        </p>

        <h2 style={headingStyle}>13. Changes to This Policy</h2>

        <p>
          We may update this Privacy Policy as our services evolve.
          Updates will be posted on this page with a revised
          last-updated date.
        </p>

        <h2 style={headingStyle}>14. Contact Us</h2>

        <p>
          If you have questions about this Privacy Policy or how
          your personal information is handled, please contact us.
        </p>

        <p>
          <strong>Ascent & Becoming Institute</strong>
          <br />
          Rise Higher. Become More.
          <br />
          Email:{" "}
          <a href="mailto:info@michelleshifts.com" style={linkStyle}>
            info@michelleshifts.com
          </a>
          <br />
          Website:{" "}
          <a href="https://www.michelleshifts.com" style={linkStyle}>
            www.michelleshifts.com
          </a>
        </p>

        <div style={{ marginTop: "32px" }}>
          <a href="/" style={buttonStyle}>
            Back to Ascent & Becoming
          </a>
        </div>
      </section>
    </main>
  );
}

const headingStyle = {
  fontSize: "24px",
  marginTop: "28px",
  marginBottom: "10px",
  color: "#facc15",
};

const linkStyle = {
  color: "#facc15",
  textDecoration: "underline",
};

const buttonStyle = {
  display: "inline-block",
  backgroundColor: "#facc15",
  color: "#2b0a3d",
  padding: "12px 18px",
  borderRadius: "10px",
  fontWeight: "bold",
  textDecoration: "none",
};
