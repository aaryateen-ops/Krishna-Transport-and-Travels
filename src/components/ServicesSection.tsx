"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Truck, 
  Package, 
  Home as HomeIcon, 
  Sofa, 
  Navigation, 
  ShoppingBag, 
  CheckCircle2, 
  ArrowRight,
  Mic
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { trackLeadEvent } from "@/lib/analytics";

interface ServicesSectionProps {
  lang: "hi" | "en";
}

const SERVICES_DATA = [
  {
    id: "shifting",
    serviceKey: "Household Shifting",
    category: "shifting",
    icon: HomeIcon,
    name: { hi: "घर का सामान शिफ्टिंग (House Shifting)", en: "Household Shifting" },
    tag: { hi: "सबसे ज्यादा मांग", en: "High Demand" },
    startingFare: "₹750",
    vehicleBadge: { hi: "छोटा हाथी (टाटा एस)", en: "Tata Ace" },
    description: { 
      hi: "बिना किसी टेंशन के सुरक्षित रूप से घर का पूरा सामान शिफ्ट करें। लेबर व पैकिंग सहायता भी उपलब्ध।", 
      en: "Stress-free complete home shifting with optional verified packing and helper assistance." 
    },
    features: [
      { hi: "डबल बेड, फ्रिज, सोफा व अलमारी", en: "Bed, fridge, sofa & almirah moving" },
      { hi: "लेबर/हेल्पर सहायता उपलब्ध", en: "Helper & labour support" },
      { hi: "सुरक्षित पैकिंग व स्क्रैच-फ्री लोडिंग", en: "Scratch-free safe loading" },
    ]
  },
  {
    id: "pickup",
    serviceKey: "Pickup Service",
    category: "local",
    icon: Truck,
    name: { hi: "लोकल पिकअप व टेम्पो भाड़ा", en: "Local Pickup Service" },
    tag: { hi: "15 मिनट पिकअप", en: "15-Min Pickup" },
    startingFare: "₹600",
    vehicleBadge: { hi: "3-व्हीलर / छोटा हाथी", en: "3-Wheeler / Tata Ace" },
    description: { 
      hi: "शहर के अंदर किसी भी चौराहे, मार्केट या गोदाम से सामान तुरंत उठाने और सुरक्षित पहुँचाने की सेवा।", 
      en: "Fast intra-city pickup across Varanasi markets, lanes, and hubs within 15 minutes." 
    },
    features: [
      { hi: "तंग गलियों में आसान पहुंच", en: "Access to narrowest city lanes" },
      { hi: "रोहित भैया से सीधा किराया तय", en: "Direct upfront owner pricing" },
      { hi: "24/7 तत्काल बुकिंग चालू", en: "24/7 immediate booking available" },
    ]
  },
  {
    id: "commercial",
    serviceKey: "Goods Transport",
    category: "commercial",
    icon: Package,
    name: { hi: "व्यापारिक व दुकान माल ट्रांसपोर्ट", en: "Commercial Goods Transport" },
    tag: { hi: "दुकानदार स्पेशल", en: "For Retailers" },
    startingFare: "₹650",
    vehicleBadge: { hi: "पियाजियो / टाटा एस", en: "Piaggio / Tata Ace" },
    description: { 
      hi: "दुकानों, गोदामों और फैक्ट्रियों का व्यापारिक माल सुरक्षित पहुँचाने के लिए मजबूत ट्रांसपोर्ट।", 
      en: "Heavy-duty commercial goods transport for retail shops, distributors and warehouses." 
    },
    features: [
      { hi: "मजबूत तिरपाल व सुरक्षित रस्सियां", en: "Weatherproof tarpaulin & ropes" },
      { hi: "थोक व्यापारियों के लिए सही रेट", en: "Fixed commercial wholesale rates" },
      { hi: "सटीक समय पर माल डिलीवरी", en: "Guaranteed on-time transit" },
    ]
  },
  {
    id: "furniture",
    serviceKey: "Furniture Shifting",
    category: "shifting",
    icon: Sofa,
    name: { hi: "फर्नीचर व ऑफिस शिफ्टिंग", en: "Furniture & Office Moving" },
    tag: { hi: "केयरफुल हैंडलिंग", en: "Careful Moving" },
    startingFare: "₹650",
    vehicleBadge: { hi: "छोटा हाथी / महिन्द्रा", en: "Tata Ace / Mahindra" },
    description: { 
      hi: "लकड़ी, ग्लास और मेटल के कीमती फर्नीचर को बिना खरोंच के सुरक्षित पहुँचाना।", 
      en: "Delicate handling of wooden, glass, and metal furniture with padding protection." 
    },
    features: [
      { hi: "सोफा, डाइनिंग टेबल व अलमारी", en: "Sofa, dining table & showcase" },
      { hi: "ऑफिस डेस्क, कंप्यूटर व चेयर", en: "Office tables, PCs & chairs" },
      { hi: "कुशल लोडिंग-अनलोडिंग सपोर्ट", en: "Expert loading support" },
    ]
  },
  {
    id: "intercity",
    serviceKey: "Intercity Transport",
    category: "commercial",
    icon: Navigation,
    name: { hi: "पूर्वांचल अंतर-जिला ट्रांसपोर्ट", en: "Intercity Highway Logistics" },
    tag: { hi: "11+ जिले", en: "11+ Districts" },
    startingFare: "₹1,200",
    vehicleBadge: { hi: "टाटा एस (हाईवे)", en: "Tata Ace (Highway)" },
    description: { 
      hi: "वाराणसी से आज़मगढ़, मऊ, मिर्ज़ापुर, जौनपुर, गाज़ीपुर आदि सभी जिलों के लिए एक्सप्रेस ट्रांसपोर्ट।", 
      en: "Direct highway logistics connecting Varanasi to Azamgarh, Mirzapur, Jaunpur, Ghazipur, etc." 
    },
    features: [
      { hi: "उसी दिन सुरक्षित डिलीवरी", en: "Guaranteed same-day delivery" },
      { hi: "हाईवे अनुभवी सुरक्षित ड्राइवर", en: "Verified highway drivers" },
      { hi: "पारदर्शी वन-वे किराया", en: "Transparent one-way fares" },
    ]
  },
  {
    id: "mandi",
    serviceKey: "Sabji Mandi Logistics",
    category: "commercial",
    icon: ShoppingBag,
    name: { hi: "सब्जी मंडी व कृषि माल सप्लाई", en: "Mandi & Agro Logistics" },
    tag: { hi: "सुबह 4 AM चालू", en: "4 AM Early Birds" },
    startingFare: "₹600",
    vehicleBadge: { hi: "पियाजियो टेम्पो / अल्फा", en: "Piaggio Ape / Alfa" },
    description: { 
      hi: "सुबह-सुबह ताजी सब्जियां, फल और अनाज सीधे मंडियों और दुकानों तक पहुँचाने की सुविधा।", 
      en: "Early morning logistics service directly to local sabji mandis & retail grocery shops." 
    },
    features: [
      { hi: "सुबह 4 बजे से गाड़ियां तैयार", en: "Available from 4 AM early morning" },
      { hi: "क्रेट्स व बोरियों के लिए उपयुक्त डाला", en: "Spacious deck for crates & sacks" },
      { hi: "दैनिक / मासिक टाई-अप सुविधा", en: "Daily / monthly contract options" },
    ]
  }
];

export default function ServicesSection({ lang }: ServicesSectionProps) {
  const [activeTab, setActiveTab] = useState<"all" | "shifting" | "commercial" | "local">("all");

  const filteredServices = activeTab === "all" 
    ? SERVICES_DATA 
    : SERVICES_DATA.filter(s => s.category === activeTab);

  const voiceBookingWhatsApp = `https://wa.me/917071634535?text=${encodeURIComponent(
    lang === "hi"
      ? "नमस्ते रोहित भैया! मुझे गाड़ी बुक करनी है। मैं आपको इस व्हाट्सएप पर अपना वॉइस नोट (बोलकर) भेज रहा हूँ।"
      : "Hello Rohit ji! I want to book a transport vehicle. Sending you voice message with my pickup & drop details."
  )}`;

  return (
    <section id="services" className="py-12 sm:py-16 bg-slate-50/60 border-b border-slate-200/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 flex flex-col gap-2.5">
          <span className="text-xs font-extrabold text-accent-600 uppercase tracking-widest">
            {lang === "hi" ? "हमारी सेवाएं (Our Services)" : "Tailored Logistics Services"}
          </span>
          <h2 className="font-display font-black tracking-tight text-2xl sm:text-4xl text-primary-900 leading-tight">
            {lang === "hi" ? "आपकी जरूरत के हिसाब से सही ट्रांसपोर्ट" : "Professional Freight & Shifting Solutions"}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {lang === "hi"
              ? "वाराणसी और पूर्वांचल में हर तरह के लोड के लिए समर्पित गाड़ियां। फिक्स और वाजिब किराया, बिना किसी बिचौलिए के।"
              : "Dedicated commercial loaders and house moving vehicles in Varanasi with transparent owner-direct pricing."}
          </p>

          {/* Service Category Tabs */}
          <div className="inline-flex self-center items-center flex-wrap justify-center gap-1.5 bg-slate-50 p-1.5 rounded-2xl border border-slate-200 mt-4">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "all"
                  ? "bg-primary-800 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {lang === "hi" ? "सभी सेवाएं (All)" : "All Services"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("shifting")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "shifting"
                  ? "bg-primary-800 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {lang === "hi" ? "घर व रूम शिफ्टिंग" : "House Shifting"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("commercial")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "commercial"
                  ? "bg-primary-800 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {lang === "hi" ? "व्यापारिक व मंडी माल" : "Commercial & Mandi"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("local")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "local"
                  ? "bg-primary-800 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {lang === "hi" ? "लोकल टेम्पो पिकअप" : "Local Pickup"}
            </button>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const IconComp = service.icon;
            const sName = service.name[lang];
            const sDesc = service.description[lang];
            const sTag = service.tag[lang];
            const sVehicle = service.vehicleBadge[lang];

            return (
              <div 
                key={service.id}
                className="bg-white rounded-3xl p-6 shadow-[0_12px_36px_-12px_rgba(15,37,87,0.09)] ring-1 ring-slate-900/[0.04] hover:shadow-[0_22px_48px_-12px_rgba(15,37,87,0.16)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Top Subtle Line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-800/0 via-primary-800/30 to-primary-800/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                <div>
                  {/* Top Bar: Icon + Starting Fare Badge */}
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-800 flex items-center justify-center group-hover:bg-primary-800 group-hover:text-white transition-all duration-300">
                      <IconComp className="w-5.5 h-5.5" />
                    </div>

                    <div className="text-right">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {lang === "hi" ? "किराया शुरू" : "Starting"}
                      </span>
                      <span className="font-display font-black text-lg text-emerald-700">
                        {service.startingFare}
                      </span>
                    </div>
                  </div>

                  {/* Title & Tag */}
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-accent-50 text-accent-600">
                        {sTag}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500">
                        • {sVehicle}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900 group-hover:text-primary-800 transition-colors leading-snug">
                      {sName}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                    {sDesc}
                  </p>

                  {/* Feature Checkpoints */}
                  <div className="space-y-2 mb-6 pt-3 border-t border-slate-100">
                    {service.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="font-medium">{feat[lang]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={`https://wa.me/917071634535?text=${encodeURIComponent(
                      lang === "hi"
                        ? `नमस्ते रोहित भैया! मुझे "${sName}" के लिए गाड़ी बुक करनी है। कृपया किराया और जानकारी बताएं।`
                        : `Hello Rohit ji! I want to book "${service.name.en}". Please share details and availability.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackLeadEvent("whatsapp_click", {
                        source: "services_card",
                        service: service.serviceKey,
                      })
                    }
                    className="py-2.5 px-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                    <span>WhatsApp</span>
                  </a>

                  <Link
                    href={`/?service=${encodeURIComponent(service.serviceKey)}#inquiry`}
                    className="py-2.5 px-3 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <span>{lang === "hi" ? "फॉर्म भरें" : "Inquire"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            );
          })}
        </div>

        {/* Borderless Voice Note Strip */}
        <div className="mt-8 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <Mic className="w-4 h-4 text-emerald-600 shrink-0 hidden sm:block" />
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              <strong className="text-slate-900">
                {lang === "hi" ? "फॉर्म भरने का समय नहीं? " : "Short on time? "}
              </strong>
              {lang === "hi"
                ? "व्हाट्सएप पर 10 सेकंड का वॉइस नोट भेजकर सीधे बुकिंग पक्की करें।"
                : "Send a 10-second WhatsApp voice note with pickup & drop for instant confirmation."}
            </p>
          </div>
          <a
            href={voiceBookingWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackLeadEvent("whatsapp_click", { source: "services_voice_note" })}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-colors shrink-0"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>{lang === "hi" ? "बोलकर बुक करें" : "Book via Voice Note"}</span>
          </a>
        </div>

      </div>
    </section>
  );
}
