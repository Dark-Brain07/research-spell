import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./components/Providers";
import icon from './favicon.svg';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Research Spell - AI-Powered Research on Base",
  description: "Conduct AI-powered research with Grok, share findings on-chain, and support researchers with USDC on Base Network",
  openGraph: {
    title: "Research Spell - AI Research Platform",
    description: "AI-powered research platform on Base blockchain",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Research Spell",
    description: "AI-powered research platform on Base",
    images: ["/og-image.png"],
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
