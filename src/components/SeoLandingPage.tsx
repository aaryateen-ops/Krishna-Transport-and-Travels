import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle2, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { TrackedAnchor } from "@/components/TrackedLink";

export interface SeoLandingConfig {
  slug: string;
  serviceQuery: string;
  badge: string;
  h1: string;
  h1Highlight: string;
  intro: string;
  startingFare: string;
  vehicleLabel: string;
  dispatchTime: string;
  whatsappText: string;
  highlightsTitle: string;
  highlights: { title: string; desc: string }[];
  ratesTitle: string;
  rates: { route: string; vehicle: string; fare: string }[];
  areasTitle: string;
  areas: string[];
  faqs: { q: string; a: string }[];
}

export default function SeoLandingPage({ config }: { config: SeoLandingConfig }) {
  const baseUrl = "https://www.krishnatransports.com";
  const pageUrl = `${baseUrl}/${config.slug}`;
  const whatsappUrl = `https://wa.me/917071634535?text=${encodeURIComponent(config.whatsappText)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${config.h1} ${config.h1Highlight}`,
        serviceType: config.serviceQuery,
        provider: {
          "@id": `${baseUrl}/#business`,
        },
        areaServed: config.areas.map((area) => ({ "@type": "Place", name: area })),
        description: config.intro,
        url: pageUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "होम (Home)",
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.h1,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: config.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
              <Image
                src="/logo.png"
                alt="कृष्णा ट्रांसपोर्ट वाराणसी लोगो"
                fill
                unoptimized
                className="object-cover scale-[1.4] origin-center"
              />
            </div>
            <span className="font-display font-extrabold text-sm sm:text-base text-primary-800">
              कृष्णा ट्रांसपोर्ट वाराणसी
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <TrackedAnchor
              href="tel:7080360217"
              eventName="call_click"
              eventSource={`seo_page_${config.slug}`}
              eventService={config.serviceQuery}
              className="px-3 py-2 rounded-xl border border-primary-100 bg-primary-50 text-primary-800 text-xs font-extrabold flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-accent-500" />
              <span className="hidden sm:inline">70803 60217</span>
              <span className="sm:hidden">Call</span>
            </TrackedAnchor>
            <Link
              href="/"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>होम पेज</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary-50 via-white to-slate-50 border-b border-slate-200/70 py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center gap-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-primary-200/80 text-primary-800 text-xs font-bold shadow-xs">
              <Truck className="w-3.5 h-3.5 text-accent-500" />
              {config.badge}
            </span>

            <h1 className="font-display font-black text-3xl sm:text-5xl text-primary-900 leading-tight max-w-3xl">
              {config.h1}{" "}
              <span className="text-accent-600">{config.h1Highlight}</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl">
              {config.intro}
            </p>

            {/* Quick Metric Strip */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-xl mt-2">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-xs">
                <span className="block font-display font-black text-lg sm:text-2xl text-primary-800">
                  {config.startingFare}
                </span>
                <span className="text-[11px] font-bold text-slate-500">किराया शुरू</span>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-xs">
                <span className="block font-display font-black text-lg sm:text-2xl text-emerald-700">
                  {config.dispatchTime}
                </span>
                <span className="text-[11px] font-bold text-slate-500">पिकअप समय</span>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-xs">
                <span className="block font-display font-black text-sm sm:text-lg text-accent-600">
                  {config.vehicleLabel}
                </span>
                <span className="text-[11px] font-bold text-slate-500">उपलब्ध गाड़ी</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-lg mt-2">
              <Link
                href={`/?service=${encodeURIComponent(config.serviceQuery)}#inquiry`}
                className="w-full sm:w-auto flex-1 py-3.5 px-6 bg-primary-800 hover:bg-primary-900 text-white font-extrabold text-sm rounded-xl shadow-md text-center transition-colors"
              >
                ऑनलाइन बुकिंग करें
              </Link>
              <TrackedAnchor
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName="whatsapp_click"
                eventSource={`seo_page_${config.slug}`}
                eventService={config.serviceQuery}
                className="w-full sm:w-auto flex-1 py-3.5 px-6 bg-[#25D366] hover:bg-[#20ba5a] text-white font-extrabold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 fill-current" />
                <span>WhatsApp पर रेट पूछें</span>
              </TrackedAnchor>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900 mb-8 text-center">
            {config.highlightsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {config.highlights.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-2"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-display font-bold text-base text-slate-900">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Indicative Rate Table */}
        <section className="bg-white border-y border-slate-200/70 py-12 sm:py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900 mb-6 text-center">
              {config.ratesTitle}
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="py-3.5 px-4">रूट / दूरी</th>
                    <th className="py-3.5 px-4">उपयुक्त गाड़ी</th>
                    <th className="py-3.5 px-4">अनुमानित किराया</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {config.rates.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{r.route}</td>
                      <td className="py-3.5 px-4 text-slate-600">{r.vehicle}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">{r.fare}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>लोकल बुकिंग में कोई एडवांस नहीं — सामान सुरक्षित पहुँचने के बाद Cash या UPI से भुगतान करें।</span>
            </p>
          </div>
        </section>

        {/* Covered Localities & FAQs */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          <div>
            <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent-500" />
              <span>{config.areasTitle}</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {config.areas.map((area) => (
                <span
                  key={area}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 mb-5">
              अक्सर पूछे जाने वाले सवाल (FAQ)
            </h2>
            <div className="space-y-3">
              {config.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5"
                >
                  <h3 className="font-display font-bold text-sm sm:text-base text-primary-900">
                    {faq.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-primary-950 text-slate-300 py-8 px-4 text-center text-xs space-y-3">
        <div className="flex flex-wrap justify-center gap-4 font-semibold">
          <Link href="/" className="hover:text-white">होम पेज</Link>
          <Link href="/chhota-hathi-varanasi" className="hover:text-white">छोटा हाथी वाराणसी</Link>
          <Link href="/house-shifting-varanasi" className="hover:text-white">घर शिफ्टिंग वाराणसी</Link>
          <Link href="/varanasi-to-azamgarh-transport" className="hover:text-white">वाराणसी-आज़मगढ़ ट्रांसपोर्ट</Link>
          <Link href="/track" className="hover:text-white">बुकिंग ट्रैक करें</Link>
        </div>
        <p className="text-[11px] text-slate-400">
          © {new Date().getFullYear()} कृष्णा ट्रांसपोर्ट & ट्रेवल मैनेजमेंट • सलारपुर, वाराणसी (221007) • +91 70803 60217
        </p>
      </footer>
    </div>
  );
}
