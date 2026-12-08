import type { Metadata } from "next";
import localFont from "next/font/local";
import { Roboto } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/context/UserContext";
import { ToastProvider } from "@/context/ToastContext";
import { NavigationLoading } from "@/components/NavigationLoading/page";
import { AdBlockNotice } from "@/components/AdBlockNotice/page";
import { BackToTop } from "@/components/BackToTop/page";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"], // escolha os pesos que vai usar
  variable: "--font-roboto",
});

const jupitexSans = localFont({
  src: "../../public/fonts/jupitex-sans-serif.otf",
  variable: "--font-jupitex-sans",
  display: "swap",
});

const jupitexSerif = localFont({
  src: "../../public/fonts/jupitex-serif.otf",
  variable: "--font-jupitex-serif",
  display: "swap",
});

const headache = localFont({
  src: "../../public/fonts/headache.otf",
  variable: "--font-headache",
  display: "swap",
});

const arkhip = localFont({
  src: "../../public/fonts/arkhip.otf",
  variable: "--font-arkhip",
  display: "swap",
});

const fredokaCondensed = localFont({
  src: "../../public/fonts/fredoka-condensed-semibold.ttf",
  variable: "--font-fredoka-condensed",
  weight: "600",
  display: "swap",
});

const cornerstone = localFont({
  src: "../../public/fonts/cornerstone.ttf",
  variable: "--font-cornerstone",
  weight: "400",
  display: "swap",
});

const sequelDemo = localFont({
  src: "../../public/fonts/sequel-demo.ttf",
  variable: "--font-sequel-demo",
  weight: "400",
  display: "swap",
});

const bigJohn = localFont({
  src: "../../public/fonts/big-john.otf",
  variable: "--font-big-john",
  weight: "700",
  display: "swap",
});

const azonix = localFont({
  src: "../../public/fonts/azonix.otf",
  variable: "--font-azonix",
  weight: "400",
  display: "swap",
});

const odachi = localFont({
  src: "../../public/fonts/odachi.otf",
  variable: "--font-odachi",
  weight: "400",
  display: "swap",
});

const bondi = localFont({
  src: "../../public/fonts/bondi.ttf",
  variable: "--font-bondi",
  weight: "400",
  display: "swap",
});

const anurati = localFont({
  src: "../../public/fonts/anurati.otf",
  variable: "--font-anurati",
  weight: "400",
  display: "swap",
});

const ykar = localFont({
  src: "../../public/fonts/ykar.otf",
  variable: "--font-ykar",
  weight: "400",
  display: "swap",
});

const codecColdFat = localFont({
  src: "../../public/fonts/codec-cold-fat-1000.ttf",
  variable: "--font-codec-cold-fat",
  weight: "1000",
  display: "swap",
});

const minimalust = localFont({
  src: "../../public/fonts/minimalust.otf",
  variable: "--font-minimalust",
  weight: "400",
  display: "swap",
});

const facon = localFont({
  src: "../../public/fonts/facon.ttf",
  variable: "--font-facon",
  weight: "700",
  style: "italic",
  display: "swap",
});

const quantum = localFont({
  src: "../../public/fonts/quantum.otf",
  variable: "--font-quantum",
  weight: "400",
  display: "swap",
});

const blanka = localFont({
  src: "../../public/fonts/blanka.otf",
  variable: "--font-blanka",
  weight: "400",
  display: "swap",
});

const avoinDemoBold = localFont({
  src: "../../public/fonts/avoin-demo-bold.otf",
  variable: "--font-avoin-demo-bold",
  weight: "700",
  display: "swap",
});

const zujinBold = localFont({
  src: "../../public/fonts/zujin-bold.otf",
  variable: "--font-zujin-bold",
  weight: "700",
  display: "swap",
});

const artaroDemo = localFont({
  src: "../../public/fonts/artaro-demo.otf",
  variable: "--font-artaro-demo",
  weight: "400",
  display: "swap",
});

const estrellaEarly = localFont({
  src: "../../public/fonts/estrella-early.otf",
  variable: "--font-estrella-early",
  weight: "400",
  display: "swap",
});

const dreamToBerich = localFont({
  src: "../../public/fonts/dream-to-berich.otf",
  variable: "--font-dream-to-berich",
  weight: "400",
  display: "swap",
});

const upshift = localFont({
  src: "../../public/fonts/upshift.otf",
  variable: "--font-upshift",
  weight: "400",
  display: "swap",
});

const heyam = localFont({
  src: "../../public/fonts/heyam.ttf",
  variable: "--font-heyam",
  weight: "400",
  display: "swap",
});

const saint = localFont({
  src: "../../public/fonts/saint.otf",
  variable: "--font-saint",
  weight: "700",
  display: "swap",
});

const blade = localFont({
  src: "../../public/fonts/blade.ttf",
  variable: "--font-blade",
  weight: "400",
  display: "swap",
});

const magtonDemoBold = localFont({
  src: "../../public/fonts/magton-demo-bold.otf",
  variable: "--font-magton-demo-bold",
  weight: "700",
  display: "swap",
});

const nekta = localFont({
  src: "../../public/fonts/nekta.otf",
  variable: "--font-nekta",
  weight: "400",
  display: "swap",
});

const kelsi = localFont({
  src: "../../public/fonts/kelsi.otf",
  variable: "--font-kelsi",
  weight: "400",
  display: "swap",
});

const wakis = localFont({
  src: "../../public/fonts/wakis.otf",
  variable: "--font-wakis",
  weight: "400",
  display: "swap",
});

const aduhScary = localFont({
  src: "../../public/fonts/aduh-scary.otf",
  variable: "--font-aduh-scary",
  weight: "400",
  display: "swap",
});

const tilakiaBernout = localFont({
  src: "../../public/fonts/tilakia-bernout.otf",
  variable: "--font-tilakia-bernout",
  weight: "400",
  display: "swap",
});

const holidaySnowflakes = localFont({
  src: "../../public/fonts/holiday-snowflakes.otf",
  variable: "--font-holiday-snowflakes",
  weight: "400",
  display: "swap",
});

const engrayDanton = localFont({
  src: "../../public/fonts/engray-danton.otf",
  variable: "--font-engray-danton",
  weight: "400",
  display: "swap",
});

const lozange = localFont({
  src: "../../public/fonts/lozange.otf",
  variable: "--font-lozange",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tako Project",
  description: "Generated by create next app",
  icons: {
    icon: "/branding/favicon.png",
  },
};

function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Aldrich&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Ultra&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css?family=Righteous&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Raleway:wght@900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Quattrocento+Sans&display=swap" rel="stylesheet" />
      </head>
      <body className={`${roboto.variable} ${jupitexSans.variable} ${jupitexSerif.variable} ${headache.variable} ${arkhip.variable} ${fredokaCondensed.variable} ${cornerstone.variable} ${sequelDemo.variable} ${bigJohn.variable} ${azonix.variable} ${odachi.variable} ${bondi.variable} ${anurati.variable} ${ykar.variable} ${codecColdFat.variable} ${minimalust.variable} ${facon.variable} ${quantum.variable} ${blanka.variable} ${avoinDemoBold.variable} ${zujinBold.variable} ${artaroDemo.variable} ${estrellaEarly.variable} ${dreamToBerich.variable} ${upshift.variable} ${heyam.variable} ${saint.variable} ${blade.variable} ${magtonDemoBold.variable} ${nekta.variable} ${kelsi.variable} ${wakis.variable} ${aduhScary.variable} ${tilakiaBernout.variable} ${holidaySnowflakes.variable} ${engrayDanton.variable} ${lozange.variable} antialiased`}>
        <ToastProvider><UserProvider><NavigationLoading /><AdBlockNotice /><BackToTop />{children}</UserProvider></ToastProvider>
      </body>
    </html>
  );
}

export default RootLayout;
