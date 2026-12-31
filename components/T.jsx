"use client";
import { useSyncExternalStore } from "react";

const D = {
  "Home": ["होम", "હોમ"], "Menu": ["मेनू", "મેનુ"], "Shop": ["दुकान", "દુકાન"],
  "Combos": ["कॉम्बो", "કોમ્બો"], "Our story": ["हमारी कहानी", "અમારી વાર્તા"],
  "Contact": ["संपर्क", "સંપર્ક"], "Cart": ["कार्ट", "કાર્ટ"],
  "Login": ["लॉगिन", "લૉગિન"], "Logout": ["लॉगआउट", "લૉગઆઉટ"],
  "Sign up": ["खाता बनाएँ", "ખાતું બનાવો"], "Email": ["ईमेल", "ઈમેલ"], "Password": ["पासवर्ड", "પાસવર્ડ"],
  "Add to cart": ["कार्ट में डालें", "કાર્ટમાં ઉમેરો"],
  "Add combo to cart": ["कॉम्बो कार्ट में डालें", "કોમ્બો કાર્ટમાં ઉમેરો"],
  "View cart": ["कार्ट देखें", "કાર્ટ જુઓ"], "Best seller": ["सबसे लोकप्रिय", "સૌથી લોકપ્રિય"],
  "Our best sellers": ["हमारे लोकप्रिय नमकीन", "અમારા લોકપ્રિય નમકીન"],
  "What are you in the mood for?": ["आज क्या खाने का मन है?", "આજે શું ખાવાનું મન છે?"],
  "Spicy": ["तीखा", "તીખું"], "Savoury": ["नमकीन", "ચટપટું"], "Sweet": ["मीठा", "મીઠું"],
  "Made for the everyday table": ["रोज़ की मेज़ के लिए", "રોજના નાસ્તા માટે"],
  "Better together": ["साथ में और बढ़िया", "સાથે વધુ મજા"],
  "Shop the range": ["सभी नमकीन देखें", "બધા નમકીન જુઓ"],
  "Read our story": ["हमारी कहानी पढ़ें", "અમારી વાર્તા વાંચો"],
};
const subs = new Set();
const get = () => { try { return localStorage.getItem("knh-lang") || "en"; } catch { return "en"; } };
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
const useLang = () => useSyncExternalStore(sub, get, () => "en");

export default function T({ children }) {
  const lang = useLang();
  const e = D[children];
  return lang === "en" || !e ? children : e[lang === "hi" ? 0 : 1];
}

export function LangSelect() {
  const lang = useLang();
  return (
    <select className="lang" aria-label="Language" value={lang} onChange={(ev) => {
      try { localStorage.setItem("knh-lang", ev.target.value); } catch {}
      document.documentElement.lang = ev.target.value;
      subs.forEach((f) => f());
    }}>
      <option value="en">EN</option>
      <option value="hi">हिंदी</option>
      <option value="gu">ગુજરાતી</option>
    </select>
  );
}
