import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Batdar - Austin Bat Visibility Predictor",
  description: "AI-powered predictions for bat viewing at Congress Avenue Bridge in Austin, Texas. Get 7-day forecasts with optimal viewing times.",
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='0.9em' font-size='90'>🦇</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
  openGraph: {
    title: "Batdar - Austin Bat Visibility Predictor",
    description: "AI-powered predictions for bat viewing at Congress Avenue Bridge in Austin, Texas",
    url: "https://batdar.com",
    siteName: "Batdar",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Batdar - Austin Bat Visibility Predictor",
    description: "AI-powered predictions for bat viewing at Congress Avenue Bridge in Austin, Texas",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
