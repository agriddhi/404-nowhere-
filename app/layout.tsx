import type { Metadata } from "next";
import { Crimson_Pro, IM_Fell_English, Special_Elite } from "next/font/google";
import "./globals.css";
import PWARegister from "./PWARegister";

const fell = IM_Fell_English({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-fell",
  display: "swap",
});

const crimson = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-crimson",
  display: "swap",
});

const elite = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-elite",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The 4:04 to Nowhere",
  description:
    "A haunted Victorian train for the page that doesn't exist. An original HTTP 404 experience.",
  robots: { index: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fell.variable} ${crimson.variable} ${elite.variable}`}>
      <body>
        <a className="skip-link" href="#escape">
          Skip to Take me home
        </a>
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
