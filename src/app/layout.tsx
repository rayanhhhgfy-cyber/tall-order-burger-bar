import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono, Instrument_Serif, Rubik } from "next/font/google";
import "./globals.css";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const arabic = Rubik({ subsets: ["latin", "arabic"], weight: ["400", "500", "600", "700", "800"], variable: "--font-ar", display: "swap" });

export const metadata: Metadata = {
  title: "Tall Order — burgers built by you",
  description: "A burger bar on one screen: tap a layer and it drops onto the stack, the receipt adds it up, and the top bun crowns the order. Built from the SmartDuke Studio prompt.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f3327" };

/* Apply the saved language before first paint so Arabic visitors never
   see the page flash in English. Mirrors the choice in src/i18n.ts. */
const LANG_SCRIPT = `(function(){try{var l=localStorage.getItem("tall-order-lang");if(l==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl";}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable} ${arabic.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
