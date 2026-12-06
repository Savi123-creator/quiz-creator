import "./globals.css";

export const metadata = {
  title: "Quiz Creator | Make learning memorable",
  description:
    "Create, save, and review multiple-choice questions with Quiz Creator.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
