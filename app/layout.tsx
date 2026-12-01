import type { ReactNode } from "react";
export const metadata = {
  title: "The Winners Circle — Fit Agent",
  description: "Wilfred's AI fit consultant for men of size. 5XL & up, made to measure. Free at-home measurement scan — 30 seconds, 200+ measurements.",
  openGraph: { title: "The Winners Circle — Fit Agent", description: "Wilfred's AI fit consultant for men of size. 5XL & up, made to measure.", images: ["/hero.jpg"] },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="en"><body style={{ fontFamily: "system-ui,-apple-system,Segoe UI,Roboto,sans-serif", margin: 0, background: "#0a0a0a", color: "#f5f0e6" }}>{children}</body></html>);
}
