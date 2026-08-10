import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"], 
});

export const metadata: Metadata = {
  title: "Free QR Code Generator - Create QR Codes for URLs and PDF Files",
  description: "Generate QR codes for free! Create QR codes for URLs and PDF files with ease. Download and share your QR codes instantly.",
  icons: {
    icon: "/favicon.png", 
    apple: "/favicon.png", 
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${montserrat.variable} h-full antialiased`}>
      <body className="font-montserrat min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
