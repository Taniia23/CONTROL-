import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionProvider from "../context/SessionProvider.js";
import { ReactNode } from 'react';
import { getServerSession } from "next-auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Control de Tiempos",
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
  description: "Auxiliares operativos y Adolfo Cortez",
=======
  description: "Develop by AdoDeveloper",
>>>>>>> Stashed changes
=======
  description: "Develop by AdoDeveloper",
>>>>>>> Stashed changes
=======
  description: "Develop by AdoDeveloper",
>>>>>>> Stashed changes
=======
  description: "Develop by AdoDeveloper",
>>>>>>> Stashed changes
};

interface RootLayoutProps {
  children: ReactNode;
}
export default async function RootLayout({ children }: RootLayoutProps) {
  const session = await getServerSession();
  return (
    <html lang="es">
      <body className="bg-white text-black">
        <SessionProvider session={session}>{children}</SessionProvider>
      </body>
    </html>
  );
}
