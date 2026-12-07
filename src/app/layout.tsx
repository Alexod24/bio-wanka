import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { GameProvider } from "@/context/GameContext";
import { PwaRegistrar } from "@/components/PwaRegistrar";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BioWanka | Educación Ambiental y Ciencia Ciudadana - Huancayo",
  description: "Plataforma de ciencia ciudadana, educación ambiental gamificada y conservación de flora nativa para la ciudad de Huancayo y el Valle del Mantaro, Perú.",
  manifest: "/manifest.json",
  icons: {
    icon: "/assets/mascot.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <body className="antialiased min-h-screen flex flex-col bg-[#F6F6EE] text-[#202B1D]">
        <PwaRegistrar />
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
