import type { Metadata, Viewport } from "next";
import { Poppins, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--fuente-titulos",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--fuente-texto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Malla interactiva · Ingeniería Civil en Informática UACh",
  description:
    "Marca tus ramos aprobados y en curso, elige tus optativos y mira cuánto te falta para el Bachillerato, la Licenciatura y el Título.",
};

export const viewport: Viewport = {
  themeColor: "#123f80",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${poppins.variable} ${sourceSans.variable}`}>{children}</body>
    </html>
  );
}
