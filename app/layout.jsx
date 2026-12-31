import { Rozha_One, Hind_Vadodara } from "next/font/google";
import "./globals.css";

/* Brand fonts, loaded once and exposed as CSS variables --font-rozha / --font-hind. */
const rozha = Rozha_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-rozha",
  display: "swap",
});
const hind = Hind_Vadodara({
  subsets: ["latin", "gujarati"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

/* The root layout is just the HTML shell. The storefront chrome (header,
   footer, cart drawers) lives in app/(site)/layout.jsx; /admin has its own
   clean layout in app/admin. */

export const metadata = {
  title: "Kamlesh Namkin House | Gujarati namkeen from Vadodara since 1987",
  description:
    "Sweet, tangy and spicy Gujarati namkeen, made in Vadodara with our own blended spices since 1987. Shop Tam Tam, sev, chivda, gathiya and combo packs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${rozha.variable} ${hind.variable}`}>
      <body>{children}</body>
    </html>
  );
}
