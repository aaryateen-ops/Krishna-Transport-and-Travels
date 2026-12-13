"use client";

import React, { Suspense, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase, isAdminEmail } from "@/lib/supabase";
import InquiryForm from "@/components/InquiryForm";
import HeaderAuth from "@/components/HeaderAuth";
import FareCalculatorWidget from "@/components/FareCalculatorWidget";
import FleetSection from "@/components/FleetSection";
import RouteMatrixSection from "@/components/RouteMatrixSection";
import ServicesSection from "@/components/ServicesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FAQSection from "@/components/FAQSection";
import LocalityHubSection from "@/components/LocalityHubSection";
import { 
  Truck, 
  Package, 
  Home as HomeIcon, 
  Sofa, 
  Send, 
  MapPin, 
  Navigation, 
  Calendar, 
  ShoppingBag,
  Phone, 
  CheckCircle2, 
  Clock, 
  MapPin as MapPinIcon,
  Search,
  Lock,
  ArrowRight,
  Star
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { useLanguage } from "@/lib/useLanguage";
import { trackLeadEvent } from "@/lib/analytics";
import RevealOnScroll from "@/components/RevealOnScroll";

// Service list with icons and details in both Hindi and English
const services = [
  {
    name: { hi: "पिकअप सर्विस (लोकल भाड़ा)", en: "Pickup Service" },
    icon: Truck,
    description: { hi: "3-व्हीलर या छोटा हाथी से शहर के अंदर सामान की तेज़ लोडिंग और ट्रांसपोर्ट।", en: "Fast loading & transport of goods using 3-wheeler or mini pickup loaders." },
  },
  {
    name: { hi: "व्यापारिक माल ट्रांसपोर्ट", en: "Goods Transport" },
    icon: Package,
    description: { hi: "दुकानों और फैक्ट्रियों का व्यापारिक माल भेजने के लिए मजबूत ट्रांसपोर्ट सुविधा।", en: "Commercial goods and cargo transport with flexible loading capacities." },
  },
  {
    name: { hi: "घर का सामान बदलना (Shifting)", en: "Household Shifting" },
    icon: HomeIcon,
    description: { hi: "बिना किसी टेंशन के सुरक्षित रूप से घर का पूरा सामान शिफ्ट करें (लेबर/पैकिंग हेल्प के साथ)।", en: "Safe & stress-free complete house shifting with optional labour/packing help." },
  },
  {
    name: { hi: "फर्नीचर शिफ्टिंग", en: "Furniture Shifting" },
    icon: Sofa,
    description: { hi: "लकड़ी, ग्लास और मेटल के कीमती फर्नीचर को बिना खरोंच के सुरक्षित पहुँचाना।", en: "Careful moving of delicate wooden, glass, and metal furniture items." },
  },
  {
    name: { hi: "पार्सल डिलीवरी (बल्क सामान)", en: "Parcel Delivery" },
    icon: Send,
    description: { hi: "बॉक्स, कार्टन और भारी पार्सल की सुरक्षित और समय पर डिलीवरी।", en: "Secured parcel transport for boxes, cartons, and bulk packages." },
  },
  {
    name: { hi: "लोकल ट्रांसपोर्ट (वाराणसी)", en: "Local Transport" },
    icon: MapPin,
    description: { hi: "वाराणसी के सभी बाजारों, गलियों और चौराहों में लोकल ट्रांसपोर्ट।", en: "Intra-city transport across Varanasi streets, markets, and hubs." },
  },
  {
    name: { hi: "बाहर जिलों के लिए ट्रांसपोर्ट", en: "Intercity Transport" },
    icon: Navigation,
    description: { hi: "वाराणसी से आज़मगढ़, मऊ, मिर्ज़ापुर, जौनपुर आदि जिलों के लिए ट्रांसपोर्ट।", en: "Long distance logistics connecting Varanasi to Azamgarh, Mau, Mirzapur, etc." },
  },
  {
    name: { hi: "टेम्पो बुकिंग", en: "Tempo Booking" },
    icon: Calendar,
    description: { hi: "दिन या घंटे के हिसाब से अपनी जरूरत के अनुसार सीधे टेम्पो बुक करें।", en: "Direct daily or hourly tempo booking for custom transport requirements." },
  },
  {
    name: { hi: "सब्जी मंडी माल सप्लाई", en: "Sabji Mandi Logistics" },
    icon: ShoppingBag,
    description: { hi: "सुबह-सुबह ताजी सब्जियां सीधे मंडियों और दुकानों तक पहुँचाने की सुविधा।", en: "Early morning logistics service directly to local sabji mandis & retail shops." },
  },
];

// Grounded operational standards (2x2 architectural ledger — no orphan card)
const operationalCommitments = [
  {
    step: "01",
    metric: { hi: "₹600 से शुरू", en: "From ₹600" },
    title: { hi: "लोडिंग से पहले किराया पक्का", en: "Fare Locked Before Dispatch" },
    desc: {
      hi: "दूरी, फ्लोर और हेल्पर के हिसाब से फोन पर पहले ही साफ किराया तय होता है। डिलीवरी पर कोई एक्स्ट्रा डिमांड नहीं।",
      en: "Exact fare including floor/helper support is agreed over call upfront — zero surprises at drop-off."
    }
  },
  {
    step: "02",
    metric: { hi: "डबल सुरक्षा", en: "Weatherproof" },
    title: { hi: "वाटरप्रूफ तिरपाल व सुरक्षित रस्सी", en: "Heavy-Duty Tarpaulin & Ropes" },
    desc: {
      hi: "हर अल्फा, टाटा एस और टेम्पो में बारिश और धूल से बचाव के लिए मजबूत तिरपाल 24 घंटे मौजूद रहती है।",
      en: "Every loader carries heavy-duty waterproof tarpaulin and tie-down ropes round-the-clock."
    }
  },
  {
    step: "03",
    metric: { hi: "तंग गली + हाईवे", en: "City + Highway" },
    title: { hi: "चौक की गलियों से पूर्वांचल हाईवे तक", en: "Local Lanes & Regional Highways" },
    desc: {
      hi: "गोदौलिया-विशेश्वरगंज की संकरी गलियों के लिए 3-व्हीलर और आज़मगढ़-मिर्ज़ापुर रूट के लिए अनुभवी ड्राइवर।",
      en: "Compact 3-wheelers for narrow market lanes and seasoned highway drivers for nearby districts."
    }
  },
  {
    step: "04",
    metric: { hi: "0% एडवांस", en: "Zero Advance" },
    title: { hi: "माल पहुँचने पर Cash / UPI पेमेंट", en: "Pay on Delivery + Free Cancel" },
    desc: {
      hi: "लोकल बुकिंग में कोई एडवांस नहीं। गाड़ी निकलने से पहले प्लान बदलने पर कैंसिलेशन 100% निःशुल्क है।",
      en: "No deposit for local Varanasi trips. Pay via Cash or UPI after delivery; free cancellation before arrival."
    }
  }
];

// Vehicle fleet details in both Hindi and English
function AdminPreviewGate() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isAdminPreview, setIsAdminPreview] = useState(false);

  useEffect(() => {
    async function checkAdminPwaRouting() {
      const isExplicitWebsite = searchParams.get("view") === "website";
      if (isExplicitWebsite) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("krishna_allow_website_view", "true");
        }
        setIsAdminPreview(true);
        return;
      }

      if (typeof window !== "undefined" && sessionStorage.getItem("krishna_allow_website_view") === "true") {
        setIsAdminPreview(true);
        return;
      }

      // If user has admin session, route directly into /admin
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (isAdminEmail(session?.user?.email)) {
          router.replace("/admin");
        }
      } catch (e) {
        console.error("Auth check error:", e);
      }
    }

    checkAdminPwaRouting();
  }, [searchParams, router]);

  if (!isAdminPreview) return null;

  return (
    <aside className="bg-slate-950 text-white text-xs px-4 py-2.5 flex items-center justify-between z-50 border-b border-slate-800 sticky top-0 shadow-lg print:hidden">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="font-semibold text-slate-200">
          रोहित सिंह (Super Admin) - वेबसाइट प्रिव्यू मोड
        </span>
      </div>
      <Link
        href="/admin"
        onClick={() => {
          if (typeof window !== "undefined") {
            sessionStorage.removeItem("krishna_allow_website_view");
          }
        }}
        className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-xs"
      >
        <span>← एडमिन पोर्टल पर वापस जाएं (Back to Admin)</span>
      </Link>
    </aside>
  );
}

function InquiryFormWithParams({ lang }: { lang: "hi" | "en" }) {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service") || "";
  return <InquiryForm initialService={initialService} lang={lang} />;
}

export default function HomeClient() {
  const [lang, setLang] = useLanguage();

  const t = {
    hi: {
      metaTitle: "कृष्णा ट्रांसपोर्ट वाराणसी",
      metaSubtitle: "वाराणसी में भरोसेमंद लोकल ट्रांसपोर्ट",
      heroHeading: "वाराणसी में सबसे तेज़ & भरोसेमंद",
      heroHeadingHighlight: "टेम्पो, छोटा हाथी & शिफ्टिंग सर्विस",
      heroDesc: "घर का सामान, दुकान का फर्नीचर या कोई भी पार्सल भेजना हो? वाराणसी और आस-पास के जिलों में टेम्पो या छोटा हाथी बुक करें सिर्फ ₹600 से शुरू। रोहित भैया से सीधे संपर्क करें।",
      getQuoteBtn: "गाड़ी बुक करें (Book a Ride)",
      callBtn: "फ़ोन करें: 7080360217",
      statMin: "कम से कम किराया",
      statSupport: "24/7 लाइव सपोर्ट",
      statDistricts: "11+ जिले",
      fleetTitle: "हमारी प्रीमियम गाड़ियां",
      fleetSubtitle: "टाटा एस (छोटा हाथी) और टेम्पो",
      fleetDesc: "लोकल शिफ्टिंग और व्यावसायिक माल के लिए एकदम सही।",
      servicesTag: "हमारी सेवाएं (Our Services)",
      servicesTitle: "प्रोफेशनल ट्रांसपोर्ट सर्विस",
      servicesDesc: "अपनी जरूरत के हिसाब से वाराणसी और आस-पास के जिलों के लिए गाड़ियां बुक करें।",
      selectBook: "बुकिंग के लिए चुनें",
      whyTag: "हमें क्यों चुनें",
      whyTitle: "सुरक्षित डिलीवरी, सही किराया, लोकल भरोसा",
      whyDesc: "हमारा काम पूरी ईमानदारी का है, कोई छुपा हुआ चार्ज नहीं। किराया तय करने के लिए आप सीधे मालिक (रोहित कुमार सिंह) से बात कर सकते हैं।",
      directContact: "सीधा संपर्क (Direct Call)",
      directContactDesc: "बिना बिचौलियों के मालिक से सीधे बात करें।",
      fleetTag: "गाड़ियों की लिस्ट (Our Fleet)",
      fleetSectionTitle: "हर वजन के लिए गाड़ियां उपलब्ध",
      fleetSectionDesc: "वाराणसी की तंग गलियों से लेकर चौड़े हाईवे तक, आपके सामान के हिसाब से सही गाड़ी।",
      selectVehicleBtn: "गाड़ी चुनें",
      capacityLabel: "लोडिंग क्षमता:",
      networkTag: "सप्लाई नेटवर्क (Active Network)",
      networkTitle: "पूरे पूर्वांचल (Eastern UP) में गाड़ियां",
      networkDesc: "वाराणसी हब से हमारे टेम्पो और लोडर हर जिले में जाते हैं, ताकि आपका सामान सुरक्षित और समय पर पहुँचे।",
      sameDayTitle: "उसी दिन शिफ्टिंग (Same-Day)",
      sameDayDesc: "वाराणसी और पास के जिलों में उसी दिन सामान पहुँचाने की सुविधा।",
      liveStatusTitle: "लाइव अपडेट (Live Status)",
      liveStatusDesc: "अपने बुकिंग कोड से गाड़ी और ड्राइवर का लाइव स्टेटस देखें।",
      popularRoutes: "रोजाना चलने वाले मुख्य रूट",
      hqHub: "मुख्य हब & HQ",
      centralOffice: "मुख्य कार्यालय (वाराणसी)",
      expressConn: "तेज़ कनेक्टिविटी",
      inquiryTag: "बुकिंग और ट्रैकिंग (Booking & Tracking)",
      inquiryTitle: "3 आसान स्टेप्स में बुक और ट्रैक करें",
      inquiryDesc: "गाड़ी बुक करने और उसका लाइव स्टेटस ट्रैक करने का आसान तरीका:",
      step1Title: "1. ऑनलाइन बुकिंग फॉर्म भरें",
      step1Desc: "नीचे दिए गए फॉर्म में अपना नाम, कहाँ से कहाँ सामान भेजना है और तारीख भरें।",
      step2Title: "2. किराया फाइनल करें",
      step2Desc: "रोहित भैया से सीधे व्हाट्सएप या कॉल पर बात करके किराया तय करें। बुकिंग कन्फर्म होते ही आपको एक 'बुकिंग कोड' मिलेगा।",
      step3Title: "3. कोड से लाइव ट्रैक करें",
      step3Desc: "ऊपर 'गाड़ी ट्रैक करें' (Track Booking) में अपना बुकिंग कोड डालकर गाड़ी, ड्राइवर और डिलीवरी का लाइव स्टेटस देखें।",
      testiTag: "ग्राहकों की राय (Testimonials)",
      testiTitle: "लोग हमारे बारे में क्या कहते हैं",
      testiDesc: "वाराणसी और पास के जिलों में हमारी सर्विस इस्तेमाल करने वाले लोगों के अनुभव।",
      testi1Text: "मैंने सिगरा से सलारपुर घर शिफ्ट करने के लिए कृष्णा ट्रांसपोर्ट से संपर्क किया। रोहित जी ने बहुत मदद की। उन्होंने वाजिब दाम में टाटा मैजिक गाड़ी और दो हेल्पर दिए। बहुत बढ़िया सर्विस!",
      testi1Name: "अमित कुमार",
      testi1Role: "घर शिफ्टिंग, वाराणसी",
      testi2Text: "हमारी आज़मगढ़ में किराने की दुकान है और वाराणसी मंडी से लगातार सामान मंगाना पड़ता है। कृष्णा ट्रांसपोर्ट की गाड़ियां समय पर आती हैं और माल सुरक्षित लाती हैं। किराया भी काफी सही है।",
      testi2Name: "विजय प्रताप सिंह",
      testi2Role: "दुकानदार, आज़मगढ़",
      testi3Text: "वाराणसी में सबसे अच्छी टेम्पो बुकिंग सर्विस! फर्नीचर भेजने के लिए मैंने महिंद्रा अल्फा बुक किया था। जो किराया तय हुआ था वही लिया, ड्राइवर का व्यवहार भी बहुत अच्छा था।",
      testi3Name: "पूजा मिश्रा",
      testi3Role: "फर्नीचर शिफ्टिंग, वाराणसी",
      contactTag: "संपर्क करें (Contact Us)",
      contactTitle: "कृष्णा ट्रांसपोर्ट ऑफिस का पता",
      contactDesc: "किसी भी जानकारी, बड़े लोड या लंबे रूट के लिए हमारे ऑफिस आएं या सीधे फोन करें। हम हिन्दी और इंग्लिश दोनों में बात करते हैं।",
      addrLabel: "पता (Address):",
      addrValue: "सलारपुर, विद्या विहार इंटर कॉलेज के पीछे, वाराणसी, उत्तर प्रदेश - 221007",
      phoneLabel: "फ़ोन नंबर (Phone):",
      phoneValue: "प्राइमरी: 7080360217 | व्हाट्सएप व अन्य: 7071634535",
      emailLabel: "ईमेल एड्रेस (Email):",
      operatingHoursTag: "काम के घंटे (Operating Hours)",
      operatingHoursVal: "सुबह 6:00 – रात 10:00 बजे तक (रोजाना)",
      operatingHoursDesc: "ऑफिस और गाड़ियों की सामान्य बुकिंग के लिए। इमरजेंसी के लिए व्हाट्सएप 24 घंटे चालू है।",
      brandDesc: "पूर्वी उत्तर प्रदेश (पूर्वांचल) का भरोसेमंद लोकल ट्रांसपोर्ट और शिफ्टिंग सर्विस प्रदाता।",
      navLabel: "नेविगेशन",
      servicesLabel: "हमारी सेवाएं",
      ownerLabel: "मालिक:",
      hqLabel: "मुख्य कार्यालय:",
      portalLogin: "पोर्टल लॉगिन",
      trackBookingText: "ट्रैक बुकिंग",
      callTextMobile: "फ़ोन पर बुकिंग (Call)",
      reelTag: "हमारा काम (Business Story)",
      reelTitle: "व्यापार के लिए",
      reelHighlight: "सबसे आसान और सुरक्षित",
      reelDesc: "इस वीडियो में कृष्णा ट्रांसपोर्ट (Krishna Transport) की आसान और सुरक्षित लॉजिस्टिक्स सेवाओं के बारे में बताया गया है:",
      reelPoints: [
        { title: "किफायती दरें", text: "यह सर्विस पूरे बनारस शहर में कहीं भी मात्र ₹600 में माल की डिलीवरी कराने की सुविधा देती है।" },
        { title: "विस्तृत क्षेत्र", text: "इनकी डिलीवरी और ट्रांसपोर्ट सुविधाएं बनारस के साथ-साथ पूरे पूर्वांचल क्षेत्र में उपलब्ध हैं।" },
        { title: "24/7 उपलब्धता", text: "यह सेवा 24 घंटे और सातों दिन चालू रहती है। ग्राहक आधी रात को भी किसी भी आपातकालीन डिलीवरी या सर्विस के लिए इनसे संपर्क कर सकते हैं।" },
        { title: "परेशानी का समाधान", text: "यह विशेष रूप से उन दुकानदारों के लिए एक बड़ा समाधान है जिन्हें समय पर गाड़ियां न मिलने या डिलीवरी रुकने जैसी दिक्कतों का सामना करना पड़ता है।" }
      ],
    },
    en: {
      metaTitle: "Krishna Transport Varanasi",
      metaSubtitle: "Trusted Local Transport in Varanasi",
      heroHeading: "Best Local Transport in Varanasi",
      heroHeadingHighlight: "Tempo, Mini Truck & House Shifting",
      heroDesc: "Need to move household goods, office furniture, or commercial parcels? Book our local tempos and mini trucks starting from just ₹600. Professional service in Varanasi and surrounding districts.",
      getQuoteBtn: "Book a Ride Now",
      callBtn: "Call: 7080360217",
      statMin: "Min. Booking",
      statSupport: "Live Support",
      statDistricts: "Districts",
      fleetTitle: "Our Premium Fleet",
      fleetSubtitle: "Tata Ace & Magic Mini Trucks",
      fleetDesc: "Perfect for local house shifting and commercial cargo logistics.",
      servicesTag: "Our Offerings",
      servicesTitle: "Professional Transport Services",
      servicesDesc: "Choose from our wide range of shifting and delivery services tailored for household, shop, and business needs.",
      selectBook: "Select & Book",
      whyTag: "Why Choose Us",
      whyTitle: "Safe Transport, Honest Prices, Local Trust",
      whyDesc: "We believe in providing transparent, friendly services without hidden fees. Rohit Kumar Singh handles pricing negotiations directly to offer you the best deals.",
      directContact: "Direct Contact",
      directContactDesc: "Talk to the owner directly for bookings.",
      fleetTag: "Our Fleet",
      fleetSectionTitle: "Vehicles for Every Load Size",
      fleetSectionDesc: "From narrow city lanes to open highways, we select the perfect loader vehicle based on your load volume.",
      selectVehicleBtn: "Select vehicle",
      capacityLabel: "Capacity:",
      networkTag: "Active Logistics Network",
      networkTitle: "Express Connections Across Eastern UP",
      networkDesc: "From our central transport headquarters in Varanasi, we run daily outstation and local shuttle routes to deliver your household goods and commercial shipments safely.",
      sameDayTitle: "Same-Day Shifting",
      sameDayDesc: "Quick transit times between Varanasi and connecting cities.",
      liveStatusTitle: "Full Route Visibility",
      liveStatusDesc: "Live status updates for outstation deliveries through your tracking code.",
      popularRoutes: "Popular Daily Routes",
      hqHub: "HQ & Hub",
      centralOffice: "Central Operations Office",
      expressConn: "Express Connectivity",
      inquiryTag: "Booking & Tracking",
      inquiryTitle: "Book & Track in 3 Easy Steps",
      inquiryDesc: "The simple way to book a ride and track your order live:",
      step1Title: "1. Fill Online Booking Form",
      step1Desc: "Enter your name, pickup/drop details, and booking date in the form below.",
      step2Title: "2. Confirm Rate & Get Booking Code",
      step2Desc: "Talk to Rohit directly on WhatsApp/Call to finalize pricing. Once confirmed, you will receive a unique Booking Code.",
      step3Title: "3. Track Live using Booking Code",
      step3Desc: "Enter your Booking Code in the 'Track Booking' page to track your assigned vehicle, driver, and shipment status live.",
      testiTag: "Testimonials",
      testiTitle: "What Our Customers Say",
      testiDesc: "Read how local business owners and household customers rate our logistics support.",
      testi1Text: "I booked Krishna Transport for shifting my household items from Sigra to Salarpur. Rohit was very helpful. They provided a Tata Magic loader and two helpers at very reasonable charges. Highly recommended!",
      testi1Name: "Amit Kumar",
      testi1Role: "Household Shifting, Varanasi",
      testi2Text: "We run a grocery shop in Azamgarh and need regular bulk parcel deliveries from Varanasi mandi. Krishna Transport is highly punctual and handles cargo carefully. Best pricing in the area.",
      testi2Name: "Vijay Pratap Singh",
      testi2Role: "Shop Owner, Azamgarh",
      testi3Text: "Best tempo booking service in Varanasi! Booked an Alfa loader for shifting my furniture items. Pricing is exactly as discussed, and driver was polite. Zero hassle.",
      testi3Name: "Pooja Mishra",
      testi3Role: "Furniture Booking, Varanasi",
      contactTag: "Get In Touch",
      contactTitle: "Krishna Transport Office Location",
      contactDesc: "If you have any doubts, custom load requirements, or need long-distance routes, feel free to visit our office or call us. We speak Hindi and English.",
      addrLabel: "Address:",
      addrValue: "Salarpur, Vidhya Bihar Inter College ke Piche, Varanasi, Uttar Pradesh 221007",
      phoneLabel: "Phone Numbers:",
      phoneValue: "Primary: 7080360217 | Alternate & WhatsApp: 7071634535",
      emailLabel: "Email Address:",
      operatingHoursTag: "Operating Hours",
      operatingHoursVal: "6:00 AM – 10:00 PM (Daily)",
      operatingHoursDesc: "Active service and physical office operations. Emergency transport queries can be directed to WhatsApp 24/7.",
      brandDesc: "Eastern UP's trusted local logistics and shifting service provider. Offering high-quality household shifting, mini truck loaders, and goods transport.",
      navLabel: "Navigation",
      servicesLabel: "Logistics Services",
      ownerLabel: "Owner:",
      hqLabel: "Headquarters:",
      portalLogin: "Portal Login",
      trackBookingText: "Track Booking",
      callTextMobile: "Call",
      reelTag: "Our Business Story",
      reelTitle: "The",
      reelHighlight: "Safest & Easiest Choice",
      reelDesc: "This video explains Krishna Transport's easy and safe logistics services:",
      reelPoints: [
        { title: "Affordable Rates", text: "Delivery services anywhere across Varanasi city starting at just ₹600." },
        { title: "Wide Coverage", text: "Transport and logistics support across Varanasi and the entire Purvanchal region." },
        { title: "24/7 Availability", text: "We operate 24x7. Customers can contact us even at midnight for emergency deliveries." },
        { title: "Hassle-Free Solution", text: "A massive relief for shopkeepers who struggle with delayed vehicles or stalled deliveries." }
      ],
    }
  }[lang];

  return (
    <div className="flex flex-col min-h-screen pb-18 sm:pb-0">
      {/* Admin Preview Return Banner */}
      <Suspense fallback={null}>
        <AdminPreviewGate />
      </Suspense>

      {/* 0. Live Dispatch Command Bar */}
      <aside aria-label="Live Dispatch Status" className="bg-primary-950 text-slate-200 text-xs border-b border-primary-900/60 px-4 py-2 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-accent-400 tracking-wider uppercase text-[10px] sm:text-[11px]">
              {lang === "hi" ? "लाइव डिस्पैच:" : "LIVE FLEET:"}
            </span>
            <span className="text-slate-200 font-medium">
              {lang === "hi" 
                ? "6 गाड़ियां सलारपुर व लंका हब पर तैयार • 15 मिनट में पिकअप" 
                : "6 vehicles active across Varanasi hubs • 15-min dispatch"}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-slate-300 text-[11px] font-medium">
            <span>{lang === "hi" ? "सीधा संपर्क: 7080360217" : "Direct Hotline: 7080360217"}</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 font-bold">{lang === "hi" ? "24/7 चालू" : "24/7 Active"}</span>
          </div>
        </div>
      </aside>

      {/* 1. Header & Navigation */}
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-slate-200/40 shadow-[0_4px_24px_-8px_rgba(15,37,87,0.06)] print:hidden transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center overflow-hidden ring-1 ring-slate-900/[0.08] shadow-2xs shrink-0 group-hover:scale-105 transition-transform duration-300">
              <Image 
                src="/logo.png" 
                alt="कृष्णा ट्रांसपोर्ट वाराणसी - टेम्पो व घर शिफ्टिंग सर्विस लोगो" 
                fill 
                unoptimized
                priority={true}
                className="object-cover scale-[1.4] origin-center"
              />
            </div>
            <div>
              <span className="block font-display font-extrabold text-sm sm:text-base text-primary-900 leading-tight group-hover:text-primary-800 transition-colors">
                {lang === "hi" ? "कृष्णा ट्रांसपोर्ट" : "Krishna Transport"}
              </span>
              <span className="hidden sm:block font-sans font-bold text-[9px] text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                {lang === "hi" ? "& ट्रेवल मैनेजमेंट" : "& Travel Management"}
              </span>
            </div>
          </Link>

          {/* Desktop Quick Jump Links */}
          <nav aria-label="Primary Sections" className="hidden lg:flex items-center gap-1 text-xs font-bold text-slate-600">
            <a href="#services" className="px-3 py-1.5 rounded-full hover:bg-slate-100/80 hover:text-primary-800 transition-all">
              {lang === "hi" ? "सेवाएं" : "Services"}
            </a>
            <a href="#fleet" className="px-3 py-1.5 rounded-full hover:bg-slate-100/80 hover:text-primary-800 transition-all">
              {lang === "hi" ? "गाड़ियां" : "Fleet"}
            </a>
            <a href="#routes" className="px-3 py-1.5 rounded-full hover:bg-slate-100/80 hover:text-primary-800 transition-all">
              {lang === "hi" ? "रूट व किराया" : "Routes"}
            </a>
            <a href="#inquiry" className="px-3 py-1.5 rounded-full hover:bg-slate-100/80 hover:text-primary-800 transition-all">
              {lang === "hi" ? "बुकिंग" : "Book"}
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === "hi" ? "en" : "hi")}
              className="px-2.5 py-1.5 bg-slate-100/80 hover:bg-slate-200/80 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1 transition-all cursor-pointer"
            >
              🌐 {lang === "hi" ? "English" : "हिन्दी"}
            </button>

            {/* Portal Auth Gate */}
            <HeaderAuth lang={lang} />

            {/* Track: Icon on mobile, text on desktop */}
            <Link 
              href="/track"
              className="flex items-center justify-center w-9 h-9 sm:w-auto sm:px-3.5 sm:py-2 bg-slate-100/70 hover:bg-slate-200/70 text-slate-700 hover:text-primary-800 rounded-xl text-xs font-bold transition-all shrink-0"
              title={t.trackBookingText}
            >
              <Search className="w-4 h-4 text-primary-700" />
              <span className="hidden sm:inline ml-1.5">{t.trackBookingText}</span>
            </Link>

            {/* Call: Icon on mobile, text on desktop */}
            <a 
              href="tel:7080360217" 
              onClick={() => trackLeadEvent("call_click", { source: "header" })}
              className="flex items-center justify-center w-9 h-9 sm:w-auto sm:px-3.5 sm:py-2 bg-primary-50/90 hover:bg-primary-100/80 rounded-xl text-primary-900 text-xs font-extrabold transition-all shrink-0"
              title="Call: 7080360217"
            >
              <Phone className="w-4 h-4 text-accent-600" />
              <span className="hidden sm:inline ml-1.5">{t.callTextMobile}: 7080360217</span>
            </a>

            {/* WhatsApp: Icon on mobile, text on desktop */}
            <a 
              href="https://wa.me/917071634535" 
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackLeadEvent("whatsapp_click", { source: "header" })}
              className="flex items-center justify-center w-9 h-9 sm:w-auto sm:px-4 sm:py-2 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all shrink-0 hover:-translate-y-0.5"
              title="WhatsApp Chat"
            >
              <WhatsAppIcon className="w-4.5 h-4.5" />
              <span className="hidden sm:inline ml-1.5">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="bg-[radial-gradient(ellipse_at_top_right,_rgba(234,88,12,0.06),_transparent_50%),radial-gradient(ellipse_at_top_left,_rgba(15,37,87,0.06),_transparent_55%)] bg-white py-8 sm:py-12 lg:py-14 border-b border-slate-200/60 relative overflow-hidden">
        {/* Subtle Architectural Dot Matrix */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.32]"
          style={{
            backgroundImage: "radial-gradient(rgba(15, 37, 87, 0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "linear-gradient(to bottom, black 40%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 40%, transparent 100%)",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
          <div className="flex flex-col gap-5 text-center lg:text-left lg:col-span-7">
            <div className="inline-flex self-center lg:self-start items-center gap-2.5 px-3.5 py-1.5 bg-white/95 ring-1 ring-slate-900/[0.06] text-primary-900 rounded-full text-xs font-bold shadow-[0_6px_20px_-6px_rgba(15,37,87,0.12)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.metaSubtitle}</span>
              </span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-extrabold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                4.9
              </span>
            </div>

            <h1 className="font-display font-black tracking-[-0.025em] text-3xl sm:text-5xl lg:text-[3.35rem] text-primary-950 leading-[1.09]">
              {t.heroHeading}
              <span className="text-accent-500 block mt-1.5">{t.heroHeadingHighlight}</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-xl mx-auto lg:mx-0">
              {t.heroDesc}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <Link 
                href="#inquiry" 
                className="w-full sm:w-auto px-7 py-3.5 bg-accent-500 hover:bg-accent-600 active:scale-[0.99] text-white font-bold text-sm sm:text-base rounded-2xl shadow-[0_12px_28px_-8px_rgba(234,88,12,0.45)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <span>{t.getQuoteBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a 
                href="tel:7080360217"
                onClick={() => trackLeadEvent("call_click", { source: "hero" })}
                className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-slate-50 text-primary-900 font-extrabold text-sm sm:text-base rounded-2xl ring-1 ring-slate-900/[0.08] shadow-[0_8px_24px_-8px_rgba(15,37,87,0.12)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <Phone className="w-4.5 h-4.5 text-accent-500" />
                <span>{t.callBtn}</span>
              </a>
            </div>

            {/* Borderless Editorial Metrics Strip (Zero Boxes) */}
            <div className="grid grid-cols-3 divide-x divide-slate-200/80 border-t border-slate-200/70 pt-5 mt-1">
              <div className="pr-3 text-center lg:text-left">
                <span className="block font-display font-black tracking-tight text-2xl sm:text-3xl text-primary-900">₹600</span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5 block">{t.statMin}</span>
              </div>
              <div className="px-3 text-center lg:text-left">
                <span className="block font-display font-black tracking-tight text-2xl sm:text-3xl text-primary-900">15 Min</span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5 block">{lang === "hi" ? "लोकल पिकअप" : "Local Pickup"}</span>
              </div>
              <div className="pl-3 text-center lg:text-left">
                <span className="block font-display font-black tracking-tight text-2xl sm:text-3xl text-primary-900">11+</span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5 block">{t.statDistricts}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {lang === "hi" ? "सलारपुर डिपो (वाराणसी)" : "Salarpur HQ, Varanasi"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {lang === "hi" ? "UP-65 रजिस्टर्ड गाड़ियाँ" : "UP-65 Registered Fleet"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {lang === "hi" ? "लोकल बुकिंग पर कोई एडवांस नहीं" : "Zero Advance on Local Trips"}
              </span>
            </div>
          </div>
          
          <div className="lg:col-span-5 w-full flex justify-center relative">
            <div aria-hidden="true" className="absolute -inset-6 bg-gradient-to-tr from-primary-300/25 via-transparent to-accent-400/25 rounded-full blur-3xl pointer-events-none" />
            <div className="relative w-full">
              <FareCalculatorWidget lang={lang} />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services Section */}
      <RevealOnScroll>
        <ServicesSection lang={lang} />
      </RevealOnScroll>

      {/* 3.5. Reel Section (Business Story) */}
      <RevealOnScroll>
      <section className="py-12 sm:py-16 bg-white relative overflow-hidden border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            
            {/* Text side */}
            <div className="flex flex-col gap-4 text-center lg:text-left order-2 lg:order-1">
               <span className="text-xs font-extrabold text-accent-600 uppercase tracking-widest">{t.reelTag}</span>
               <h2 className="font-display font-black tracking-tight text-2xl sm:text-4xl text-primary-900 leading-tight">
                  {t.reelTitle} <span className="text-accent-600">{t.reelHighlight}</span>
               </h2>
               <div className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-lg mx-auto lg:mx-0 flex flex-col gap-3">
                  <p>{t.reelDesc}</p>
                  <ul className="flex flex-col gap-2.5 text-left">
                    {t.reelPoints.map((point, i) => (
                      <li key={i} className="flex gap-2">
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm">
                          <strong className="text-slate-900">{point.title}:</strong> {point.text}
                        </span>
                      </li>
                    ))}
                  </ul>
               </div>
               <div className="mt-2 flex justify-center lg:justify-start">
                   <Link href="#inquiry" className="bg-primary-800 hover:bg-primary-900 text-white font-bold px-6 py-3 rounded-2xl shadow-md shadow-primary-900/15 hover:-translate-y-0.5 transition-all text-sm inline-flex items-center gap-2">
                       <span>{t.getQuoteBtn}</span>
                       <ArrowRight className="w-4 h-4" />
                   </Link>
               </div>
            </div>

            {/* Video side */}
            <div className="order-1 lg:order-2 flex justify-center lg:justify-end relative">
               <div aria-hidden="true" className="absolute -inset-6 bg-gradient-to-tr from-primary-200/35 via-transparent to-accent-400/20 rounded-full blur-3xl pointer-events-none" />
               <div className="relative w-[270px] h-[480px] sm:w-[300px] sm:h-[533px] rounded-[2.25rem] overflow-hidden shadow-[0_28px_60px_-15px_rgba(7,18,43,0.35)] border-[4px] border-primary-950 bg-primary-950 ring-1 ring-slate-900/10 shrink-0">
                  <iframe
                    src="https://www.youtube.com/embed/HQ4dFmRiSFU?autoplay=1&mute=1&loop=1&playlist=HQ4dFmRiSFU&controls=1&modestbranding=1&rel=0&playsinline=1"
                    title="Krishna Transport Shifting & Cargo Service"
                    width="300"
                    height="533"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  />
               </div>
            </div>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* 4. Grounded Owner Dispatch & Standards Band (Boxless Editorial Layout) */}
      <RevealOnScroll>
      <section className="py-12 sm:py-16 bg-primary-950 text-white border-y border-primary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            {/* Left Column: Open Owner & Depot Identity */}
            <div className="lg:col-span-5 flex flex-col gap-5 text-center lg:text-left">
              <div className="space-y-3">
                <span className="inline-block text-[11px] font-mono font-bold text-accent-400 uppercase tracking-widest">
                  {lang === "hi" ? "सलारपुर डिपो • वाराणसी (सीधा संचालन)" : "SALARPUR DEPOT • VARANASI"}
                </span>
                <h2 className="font-display font-black tracking-tight text-2xl sm:text-3xl lg:text-4xl text-white leading-tight">
                  {lang === "hi"
                    ? "कोई दलाल नहीं, कोई छुपा चार्ज नहीं — सीधी बात रोहित सिंह से"
                    : "No Brokers. No Hidden Fees. Direct Owner Dispatch."}
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {t.whyDesc}
                </p>
              </div>

              <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row lg:flex-col items-center lg:items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                    {lang === "hi" ? "फ्लीट संचालक • Rohit Kumar Singh" : "Fleet Owner • Rohit Kumar Singh"}
                  </span>
                  <span className="text-xs text-slate-300 flex items-center justify-center lg:justify-start gap-1.5 mt-1">
                    <MapPinIcon className="w-3.5 h-3.5 text-accent-400 shrink-0" />
                    <span>
                      {lang === "hi"
                        ? "विद्या विहार इंटर कॉलेज के पीछे, सलारपुर, वाराणसी"
                        : "Salarpur, Varanasi 221007"}
                    </span>
                  </span>
                </div>
                <a
                  href="tel:7080360217"
                  onClick={() => trackLeadEvent("call_click", { source: "owner_band" })}
                  className="px-4 py-2.5 bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 transition-colors shrink-0 shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{lang === "hi" ? "सीधे कॉल: 70803 60217" : "Direct Call: 70803 60217"}</span>
                </a>
              </div>
            </div>

            {/* Right Column: Boxless Open Editorial Ledger (Hairline Top Rules Only) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {operationalCommitments.map((item) => (
                <div
                  key={item.step}
                  className="border-t border-white/15 pt-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-accent-400 tracking-wider">
                      {item.step}
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-emerald-300">
                      {item.metric[lang]}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-white">
                    {item.title[lang]}
                  </h3>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {item.desc[lang]}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* 5. Modern Vehicle Fleet Section */}
      <RevealOnScroll>
        <FleetSection lang={lang} />
      </RevealOnScroll>

      {/* 6. Interactive Route & Logistics Matrix Section */}
      <RevealOnScroll>
        <RouteMatrixSection lang={lang} />
      </RevealOnScroll>

      {/* 6.5 Varanasi Locality & Micro-Markets Hub Section */}
      <RevealOnScroll>
        <LocalityHubSection lang={lang} />
      </RevealOnScroll>

      {/* 7. Inquiry Form & Booking Flow */}
      <RevealOnScroll>
      <section id="inquiry" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-100 scroll-mt-16 sm:scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-5 flex flex-col justify-center gap-4">
            <span className="text-xs font-extrabold text-accent-600 uppercase tracking-widest text-center lg:text-left">{t.inquiryTag}</span>
            <h2 className="font-display font-black tracking-tight text-2xl sm:text-4xl text-slate-900 text-center lg:text-left leading-tight">
              {t.inquiryTitle}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base text-center lg:text-left mb-2">
              {t.inquiryDesc}
            </p>

            <div className="flex flex-col gap-4 max-w-md mx-auto lg:mx-0">
              <div className="flex gap-3.5">
                <div className="w-7 h-7 rounded-full bg-primary-800 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">{t.step1Title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{t.step1Desc}</p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <div className="w-7 h-7 rounded-full bg-primary-800 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">{t.step2Title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{t.step2Desc}</p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <div className="w-7 h-7 rounded-full bg-primary-800 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">{t.step3Title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{t.step3Desc}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense fallback={<InquiryForm lang={lang} />}>
              <InquiryFormWithParams lang={lang} />
            </Suspense>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* 8. Testimonials Section */}
      <RevealOnScroll>
        <TestimonialsSection lang={lang} />
      </RevealOnScroll>

      {/* 8.5 Frequently Asked Questions (Banarasi Logistics FAQ) */}
      <RevealOnScroll>
        <FAQSection lang={lang} />
      </RevealOnScroll>

      {/* 9. Contact & Maps Section */}
      <RevealOnScroll>
      <section className="py-12 sm:py-16 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="flex flex-col justify-center gap-6">
            <span className="text-xs font-extrabold text-accent-500 uppercase tracking-widest">{t.contactTag}</span>
            <h2 className="font-display font-black tracking-tight text-3xl text-primary-800">
              {t.contactTitle}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {t.contactDesc}
            </p>
 
            <div className="flex flex-col gap-4 mt-2">
              <div className="flex items-start gap-3">
                <MapPinIcon className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-slate-800 text-sm">{t.addrLabel}</span>
                  <span className="text-xs text-slate-500">{t.addrValue}</span>
                </div>
              </div>
 
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-slate-800 text-sm">{t.phoneLabel}</span>
                  <span className="text-xs text-slate-500">{t.phoneValue}</span>
                </div>
              </div>
 
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-slate-800 text-sm">{t.emailLabel}</span>
                  <span className="text-xs text-slate-500">rohitsingh0641346@gmail.com</span>
                </div>
              </div>
            </div>
          </div>
 
          <div className="h-80 sm:h-96 rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white relative">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3606.331201509376!2d83.0035099!3d25.3262916!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398e2e283ab7f9b3%3A0xe96a152e728e2170!2sVidhya%20Bihar%20Inter%20College!5e0!3m2!1sen!2sin!4v1716912345678!5m2!1sen!2sin" 
              title="Krishna Transport & Travels Salarpur Varanasi Office Map"
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full object-cover"
            ></iframe>
          </div>
        </div>
      </section>
      </RevealOnScroll>
 
      {/* 10. Footer */}
      <footer className="bg-primary-950 text-white border-t border-slate-800">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Column 1: Brand Info (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                <Image 
                  src="/logo.png" 
                  alt="कृष्णा ट्रांसपोर्ट वाराणसी - विश्वसनीय ट्रांसपोर्ट एवं शिफ्टिंग सर्विस" 
                  fill 
                  unoptimized
                  className="object-cover scale-[1.4] origin-center"
                />
              </div>
              <div>
                <span className="block font-display font-extrabold text-base tracking-wide text-white leading-tight">
                  {lang === "hi" ? "कृष्णा ट्रांसपोर्ट" : "Krishna Transport"}
                </span>
                <span className="text-[10px] text-primary-300 font-bold uppercase tracking-wider leading-none">
                  {lang === "hi" ? "& ट्रेवल मैनेजमेंट" : "& Travel Management"}
                </span>
              </div>
            </div>
            
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm mt-2">
              {t.brandDesc}
            </p>
            
            {/* Contact numbers directly in brand block */}
            <div className="flex flex-col gap-2 mt-2">
              <a href="tel:7080360217" className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors">
                <Phone className="w-3.5 h-3.5 text-accent-500" />
                <span>+91 70803 60217 ({lang === "hi" ? "प्राइमरी" : "Primary"})</span>
              </a>
              <a href="https://wa.me/917071634535" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors">
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                <span>+91 70716 34535 (WhatsApp)</span>
              </a>
            </div>
          </div>
          
          {/* Column 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs uppercase tracking-widest text-accent-500">{t.navLabel}</h3>
            <ul className="flex flex-col gap-2.5 text-xs text-slate-400 font-medium">
              <li><Link href="/" className="hover:text-white transition-colors">{lang === "hi" ? "होम पेज" : "Home"}</Link></li>
              <li><Link href="/chhota-hathi-varanasi" className="hover:text-white transition-colors">{lang === "hi" ? "छोटा हाथी वाराणसी" : "Chhota Hathi Varanasi"}</Link></li>
              <li><Link href="/house-shifting-varanasi" className="hover:text-white transition-colors">{lang === "hi" ? "घर शिफ्टिंग वाराणसी" : "House Shifting Varanasi"}</Link></li>
              <li><Link href="/varanasi-to-azamgarh-transport" className="hover:text-white transition-colors">{lang === "hi" ? "वाराणसी-आज़मगढ़ ट्रांसपोर्ट" : "Varanasi to Azamgarh"}</Link></li>
              <li><Link href="/track" className="hover:text-white transition-colors">{lang === "hi" ? "ट्रैक बुकिंग" : "Track Booking"}</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">{lang === "hi" ? "एडमिन डैशबोर्ड" : "Admin Dashboard"}</Link></li>
            </ul>
          </div>
          
          {/* Column 3: Logistics Services (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs uppercase tracking-widest text-accent-500">{t.servicesLabel}</h3>
            <ul className="flex flex-col gap-2.5 text-xs text-slate-400 font-medium">
              <li><Link href="/?service=Pickup%20Service#inquiry" className="hover:text-white transition-colors">{services[0].name[lang]}</Link></li>
              <li><Link href="/?service=Household%20Shifting#inquiry" className="hover:text-white transition-colors">{services[2].name[lang]}</Link></li>
              <li><Link href="/?service=Goods%20Transport#inquiry" className="hover:text-white transition-colors">{services[1].name[lang]}</Link></li>
              <li><Link href="/?service=Furniture%20Shifting#inquiry" className="hover:text-white transition-colors">{services[3].name[lang]}</Link></li>
              <li><Link href="/?service=Parcel%20Delivery#inquiry" className="hover:text-white transition-colors">{services[4].name[lang]}</Link></li>
            </ul>
          </div>
          
          {/* Column 4: Operating Hours (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs uppercase tracking-widest text-accent-500">{t.operatingHoursTag}</h3>
            <div className="flex flex-col gap-3 text-xs text-slate-400">
              <div className="flex gap-2 items-center">
                <Clock className="w-4 h-4 text-accent-500 shrink-0" />
                <span>{t.operatingHoursVal}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                {t.operatingHoursDesc}
              </p>
              
              <div className="mt-2 p-3 bg-white/5 border border-white/5 rounded-xl">
                <span className="block text-[10px] text-slate-400 uppercase font-black tracking-wide">{lang === "hi" ? "मुख्य कार्यालय" : "Main Hub"}</span>
                <span className="block font-bold text-white text-[11px] mt-0.5">Salarpur, Varanasi, UP 221007</span>
              </div>
            </div>
          </div>
          
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-slate-900 bg-slate-950/80 py-6 text-center sm:text-left">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[10px] text-slate-500">
              © {new Date().getFullYear()} {lang === "hi" ? "कृष्णा ट्रांसपोर्ट & ट्रेवल मैनेजमेंट। सर्वाधिकार सुरक्षित।" : "Krishna Transport & Travel Management. All Rights Reserved."}
            </p>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <span>{t.ownerLabel} <strong className="text-slate-400">Rohit Kumar Singh</strong></span>
              <span className="text-slate-700">|</span>
              <span>{t.hqLabel} <strong className="text-slate-400">Varanasi, UP</strong></span>
              <span className="text-slate-700">|</span>
              <Link href="/login" className="text-slate-500 hover:text-primary-800 transition-colors flex items-center gap-1 font-bold" title="Portal Login">
                <Lock className="w-3 h-3 inline align-middle text-slate-400" /> {t.portalLogin}
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 sm:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2.5 flex items-center gap-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] print:hidden">
        <a 
          href="tel:7080360217"
          onClick={() => trackLeadEvent("call_click", { source: "floating_mobile_cta" })}
          className="flex-1 min-h-[44px] flex items-center justify-center gap-2 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs px-4 rounded-xl transition-colors"
        >
          <Phone className="w-4 h-4 text-accent-400" />
          <span>{lang === "hi" ? "कॉल: 70803 60217" : "Call: 70803 60217"}</span>
        </a>
        <Link
          href="#inquiry"
          className="flex-1 min-h-[44px] flex items-center justify-center bg-accent-500 hover:bg-accent-600 text-white font-bold text-xs px-4 rounded-xl transition-colors"
        >
          {lang === "hi" ? "गाड़ी बुक करें" : "Book Now"}
        </Link>
      </div>


    </div>
  );
}
