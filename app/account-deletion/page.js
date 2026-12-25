
export const metadata = {
  title: "Account Deletion | Ascent & Becoming Institute",
  description: "Request account and personal data deletion for the Ascent & Becoming Institute App",
};

export default function AccountDeletionPage() {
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
          Account Deletion Request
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
          Ascent & Becoming Institute respects your privacy and your
          ability to make decisions concerning your personal information.
          App users may request deletion of their account and associated
          personal data at any time.
        </p>

        <h2 style={headingStyle}>1. How to Request Account Deletion</h2>

        <p>
          To request deletion of your Ascent & Becoming Institute
          App account, send an email to:
        </p>

        <p>
          <strong>Email:</strong>{" "}
          <a href="mailto:info@michelleshifts.com" style={linkStyle}>
            info@michelleshifts.com
          </a>
        </p>

        <p>Please include the following information:</p>

        <ul>
          <li>The email address associated with your app account</li>
          <li>Your first and last name, if used in the app</li>
          <li>A clear statement requesting account deletion</li>
        </ul>

        <p>
          Please do not include your password, verification codes,
          or other confidential login credentials.
        </p>

        <div style={{ marginTop: "20px", marginBottom: "24px" }}>
          <a
            href="mailto:info@michelleshifts.com?subject=Account%20Deletion%20Request"
            style={buttonStyle}
          >
            Request Account Deletion
          </a>
        </div>

        <h2 style={headingStyle}>2. Identity Verification</h2>

        <p>
          To protect your personal information and prevent unauthorized
          account deletion, we may need to verify your identity before
          completing your request.
        </p>

        <h2 style={headingStyle}>3. Information Subject to Deletion</h2>

        <p>
          Once your request has been verified, we will process deletion
          of your app account and associated personal information,
          subject to applicable legal and security requirements.
        </p>

        <p>This may include, where applicable:</p>

        <ul>
          <li>Account profile and authentication records</li>
          <li>Account identifiers</li>
          <li>Saved decrees and favorites</li>
          <li>Saved app activity and preferences</li>
          <li>Personal reflections or journal entries</li>
          <li>Other personal data associated with your account</li>
        </ul>

        <h2 style={headingStyle}>4. Third-Party Authentication</h2>

        <p>
          If you use Google to sign in, deleting your Ascent & Becoming
          Institute App account does not delete your personal Google
          account.
        </p>

        <p>
          Account deletion requests apply to your account and
          associated personal information within our app and
          supporting services.
        </p>

        <h2 style={headingStyle}>5. Information That May Be Retained</h2>

        <p>
          Limited information may be retained when necessary to
          comply with legal obligations, maintain security, prevent
          fraud, or resolve disputes.
        </p>

        <p>
          Any retained personal information will be kept only as
          long as necessary for the applicable purpose.
        </p>

        <h2 style={headingStyle}>6. Processing Time</h2>

        <p>
          Account deletion requests will be reviewed and processed
          within a reasonable period after the request is received
          and your identity has been verified, subject to applicable
          legal requirements.
        </p>

        <h2 style={headingStyle}>7. Important Information</h2>

        <p>
          Account deletion is intended to be permanent. Once deletion
          has been completed, your saved content, account preferences,
          and other deleted personal information may no longer be
          recoverable.
        </p>

        <p>
          Uninstalling the app or signing out does not automatically
          delete your account or associated personal information.
        </p>

        <h2 style={headingStyle}>8. Privacy Policy</h2>

        <p>
          For additional information about how we collect, use,
          store, and protect personal information, please review our{" "}
          <a href="/privacy" style={linkStyle}>
            Privacy Policy
          </a>.
        </p>

        <h2 style={headingStyle}>9. Contact Us</h2>

        <p>
          For questions concerning account deletion or personal
          information, please contact us.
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
