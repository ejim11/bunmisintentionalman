import type { Metadata, Viewport } from "next";
import { Caveat, Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});
const script = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
});
const hand = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Just because ♥",
  description: "A little love letter for Bunmi.",
  openGraph: {
    title: "For you, Bunmi ♥",
    description: "No occasion. No reason. Just because.",
    images: ["/photos/19.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f8ede8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${script.variable} ${hand.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
