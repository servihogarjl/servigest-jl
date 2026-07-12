import type { Metadata } from "next";
import "./globals.css";
import { ErpProvider } from "./providers";

export const metadata: Metadata = {
  title: "ServiGest JL | ERP para servicios del hogar",
  description:
    "Interfaz profesional en español para gestionar clientes, operarios, agenda y servicios de hogar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ErpProvider>{children}</ErpProvider>
      </body>
    </html>
  );
}