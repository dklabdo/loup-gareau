import "@fontsource-variable/inter";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "./globals.css";
import { ToastProvider } from "@/context/toast-context";
import { GameProvider } from "@/context/game-context";
import { AppShell } from "@/components/layout/app-shell";

export const metadata = {
  title: "Loup-Garou · Animateur",
  description: "Gérez et animez vos parties de Loup-Garou : joueurs, rôles, nuits et débats.",
};

export const viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className="dark">
      <body>
        <ToastProvider>
          <GameProvider>
            <AppShell>{children}</AppShell>
          </GameProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
