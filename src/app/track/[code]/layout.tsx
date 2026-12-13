import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "लाइव बुकिंग ट्रैकिंग",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function TrackCodeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
