import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Daylit — a calendar that feels alive", template: "%s · Daylit" },
  description:
    "Daylit is a private, local-first calendar with events, notes, daily tasks, live countdowns and celebrations that play when special days arrive.",
  applicationName: "Daylit",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
  ],
};

// Runs before first paint so the saved theme never flashes. Reads the same key the app writes.
const NO_FLASH = `(function(){try{var t="system",r=localStorage.getItem("daylit:preferences:v1");if(r){var d=JSON.parse(r);var v=d&&d.data&&d.data.theme;if(v==="light"||v==="dark"||v==="system")t=v}var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark)}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH }} />
      </head>
      <body>
        {children}
        <noscript>
          <p style={{ padding: 24, textAlign: "center" }}>Daylit needs JavaScript to run.</p>
        </noscript>
      </body>
    </html>
  );
}
