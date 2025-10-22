import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BatRadar - Austin Bat Visibility Predictor",
  description: "Predict when bats will be visible at Congress Avenue Bridge in Austin, Texas",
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
