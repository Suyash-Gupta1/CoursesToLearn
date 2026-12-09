import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import Providers from "@/components/provider"

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BuildSpace - Learn by Building",
  description: "Gamified learning platform for developers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <Providers>
      <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
        <body className={inter.className}>
          {children}
        </body>
      </html>
      </Providers>
    </ClerkProvider>
  );
}