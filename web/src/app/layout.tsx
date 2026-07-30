import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.scss";
import { siteMetadata } from "@/lib/seo/metadata";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PostHogProvider } from "@/components/PostHogProvider";
import { getLocale } from "@/lib/locale";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = siteMetadata();

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body className={`${inter.variable} min-h-screen flex flex-col antialiased`}>
        <PostHogProvider locale={locale}>
          <Header />
          <main style={{ flex: 1 }}>{children}</main>
          <Footer />
        </PostHogProvider>
      </body>
    </html>
  );
}
