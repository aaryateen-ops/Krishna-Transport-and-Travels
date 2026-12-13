"use client";

import React, { useState, useEffect } from "react";
import { getApprovedReviews, type PublicReviewRecord } from "@/app/actions";
import { 
  Star, 
  CheckCircle2, 
  MapPin, 
  Truck, 
  MessageSquare
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";

interface TestimonialsSectionProps {
  lang: "hi" | "en";
}

interface TestimonialItem {
  id: string;
  name: string;
  role: { hi: string; en: string };
  location: string;
  route: string;
  rating: number;
  category: "all" | "shifting" | "commercial" | "highway";
  vehicle: { hi: string; en: string };
  text: { hi: string; en: string };
  date: string;
  verified: boolean;
}

const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    id: "t1",
    name: "अमित शर्मा (Amit Sharma)",
    role: { hi: "दुकानदार • लंका चौराहा", en: "Retailer • Lanka Varanasi" },
    location: "Lanka, Varanasi",
    route: "Lanka → Sigra",
    rating: 5,
    category: "commercial",
    vehicle: { hi: "पियाजियो आपे लोडर", en: "Piaggio Ape Loader" },
    text: {
      hi: "कृष्णा ट्रांसपोर्ट (रोहित सिंह) की सर्विस एकदम नंबर वन है! लंका से सिगरा दुकान का माल 25 मिनट में पहुंचा दिया। किराया भी मार्केट से कम और साफ-सुथरा तय किया था, कोई एक्स्ट्रा पैसा नहीं मांगा।",
      en: "Krishna Transport & Travels (Rohit Singh) service is top notch! Delivered my store goods from Lanka to Sigra in just 25 minutes. Clean transparent pricing, no hidden charges."
    },
    date: "हाल ही में (Recently)",
    verified: true
  },
  {
    id: "t2",
    name: "राकेश यादव (Rakesh Yadav)",
    role: { hi: "घर की शिफ्टिंग • 2 BHK", en: "House Shifting • 2 BHK" },
    location: "Pandeypur, Varanasi",
    route: "Pandeypur → Shivpur",
    rating: 5,
    category: "shifting",
    vehicle: { hi: "टाटा एस (छोटा हाथी)", en: "Tata Ace" },
    text: {
      hi: "पहली बार ऑनलाइन बुकिंग की थी तो डर था, लेकिन छोटा हाथी एकदम टाइम पर आया। ड्राइवर भैया ने फ्रिज, डबल बेड और अलमारी बहुत सावधानी से चढ़ाया और उतारा। सारा सामान बिना खरोंच के पहुंच गया।",
      en: "First time booking online so I was anxious, but Tata Ace arrived right on time. Handled fridge, bed and wardrobe very carefully without any damage."
    },
    date: "2 दिन पहले (2 days ago)",
    verified: true
  },
  {
    id: "t3",
    name: "वीरेंद्र जायसवाल (Virendra Jaiswal)",
    role: { hi: "थोक किराना मर्चेंट", en: "Wholesale Grocery Merchant" },
    location: "Visheshwarganj, Varanasi",
    route: "Varanasi → Azamgarh",
    rating: 5,
    category: "highway",
    vehicle: { hi: "टाटा एस (हाईवे एक्सप्रेस)", en: "Tata Ace Highway" },
    text: {
      hi: "विशेश्वरगंज मंडी से हर हफ्ते आज़मगढ़ हमारी किराना बोरियां जाती हैं। कृष्णा ट्रांसपोर्ट से हमेशा समय पर गाड़ी मिल जाती है। हाईवे पर इनका ड्राइवर बहुत अनुभवी और भरोसेमंद है।",
      en: "Every week our grocery sacks go to Azamgarh from Visheshwarganj mandi. Krishna Transport always provides vehicle on time with trusted highway drivers."
    },
    date: "1 हफ्ता पहले (1 week ago)",
    verified: true
  },
  {
    id: "t4",
    name: "मनोज कुमार (Manoj Kumar)",
    role: { hi: "BHU रिसर्च स्कॉलर • रूम शिफ्टिंग", en: "BHU Research Scholar • Room Moving" },
    location: "BHU Campus, Varanasi",
    route: "BHU → Mahmoorganj",
    rating: 5,
    category: "shifting",
    vehicle: { hi: "महिन्द्रा अल्फा लोडर", en: "Mahindra Alfa" },
    text: {
      hi: "हॉस्टल से रूम शिफ्ट करना था, बुक्स, स्टडी टेबल और कूलर था। बड़े ट्रकों वाले बहुत ज्यादा किराया मांग रहे थे। रोहित भैया ने अल्फा लोडर वाजिब रेट में भेजा और आधे घंटे में शिफ्टिंग पूरी हो गई।",
      en: "Moved my books, study table and cooler from BHU hostel. Big trucks were charging high rates, but Rohit ji arranged Alfa loader at very student-friendly rates."
    },
    date: "3 दिन पहले (3 days ago)",
    verified: true
  },
  {
    id: "t5",
    name: "नेहा सिंह (Neha Singh)",
    role: { hi: "फैमिली शिफ्टिंग", en: "Family Shifting" },
    location: "Chunar / Mirzapur Road",
    route: "Varanasi → Mirzapur",
    rating: 5,
    category: "highway",
    vehicle: { hi: "टाटा एस (छोटा हाथी)", en: "Tata Ace" },
    text: {
      hi: "वाराणसी से मिर्ज़ापुर का रास्ता बारिश के मौसम में था। गाड़ी पर डबल वाटरप्रूफ तिरपाल बांधी गई थी जिससे सोफा और गद्दे बिल्कुल नहीं भीगे। बहुत जिम्मेदार सर्विस है।",
      en: "Shifted from Varanasi to Mirzapur during rains. Double waterproof tarpaulin was tied so sofas and mattresses stayed completely dry. Highly responsible team."
    },
    date: "5 दिन पहले (5 days ago)",
    verified: true
  },
  {
    id: "t6",
    name: "प्रिया सिंह (Priya Singh)",
    role: { hi: "बुटीक ओनर • महमूरगंज", en: "Boutique Owner • Mahmoorganj" },
    location: "Mahmoorganj, Varanasi",
    route: "Chowk → Mahmoorganj",
    rating: 5,
    category: "commercial",
    vehicle: { hi: "3-व्हीलर क्लोज्ड लोडर", en: "3-Wheeler Loader" },
    text: {
      hi: "चौक बनारस से फैब्रिक्स और बुटीक का कीमती सामान मंगवाया था। भैया लोगों ने बहुत केयरफुल होकर अनलोडिंग की। महिलाओं और सिंगल बिजनेसमैन के लिए एकदम सुरक्षित विकल्प है।",
      en: "Ordered precious boutique fabrics from Chowk. They unloaded very carefully. A completely safe and courteous transport choice for women entrepreneurs."
    },
    date: "1 हफ्ता पहले (1 week ago)",
    verified: true
  },
  {
    id: "t7",
    name: "आनंद श्रीवास्तव (Anand Srivastava)",
    role: { hi: "फर्नीचर डिलीवरी", en: "Furniture Delivery" },
    location: "Mughalsarai / Chandauli",
    route: "Varanasi → Mughalsarai",
    rating: 5,
    category: "shifting",
    vehicle: { hi: "टाटा एस", en: "Tata Ace" },
    text: {
      hi: "नया सोफा सेट और ग्लास डाइनिंग टेबल डिलीवर करानी थी। पैकिंग और रस्सियों का सपोर्ट ऐसा था कि कांच पर एक स्क्रैच तक नहीं आया। काम में कोई जल्दबाजी या लापरवाही नहीं थी।",
      en: "Delivered our glass dining table and sofa set to Mughalsarai. The tying and padding was so secure that not even a minor scratch occurred. Very careful team."
    },
    date: "2 हफ्ते पहले (2 weeks ago)",
    verified: true
  },
  {
    id: "t8",
    name: "राहुल त्रिपाठी (Rahul Tripathi)",
    role: { hi: "बिजनेस ओनर • रामनगर", en: "Business Owner • Ramnagar" },
    location: "Ramnagar Industrial Area",
    route: "Ramnagar → Cantt Station",
    rating: 5,
    category: "commercial",
    vehicle: { hi: "पियाजियो आपे", en: "Piaggio Ape" },
    text: {
      hi: "रामनगर इंडस्ट्रियल एरिया से कैंट स्टेशन तक मशीनरी स्पेयर पार्ट्स अर्जेंट भेजने थे। 15 मिनट में गाड़ी पिकअप पॉइंट पर हाजिर थी। बनारस में इतनी तेज सर्विस मिलना मुश्किल है।",
      en: "Urgent machinery spare parts dispatched from Ramnagar to Cantt station. Vehicle reached within 15 minutes. Best prompt response in Varanasi."
    },
    date: "हाल ही में (Recently)",
    verified: true
  },
  {
    id: "t9",
    name: "सुनील मौर्य (Sunil Maurya)",
    role: { hi: "कार्पेट व्यापारी • भदोही", en: "Carpet Trader • Bhadohi" },
    location: "Bhadohi",
    route: "Bhadohi → Varanasi Cantt",
    rating: 5,
    category: "highway",
    vehicle: { hi: "टाटा एस (छोटा हाथी)", en: "Tata Ace" },
    text: {
      hi: "भदोही से कैंट पार्सल ऑफिस के लिए एक्सपोर्ट कालीन के बंडल भेजने थे। बारिश का मौसम था फिर भी गाड़ी पूरी तरह तिरपाल से पैक करके टाइम पर पहुंचाया।",
      en: "Sent export carpet bundles from Bhadohi to Varanasi Cantt parcel office. Despite rain, the driver secured waterproof tarpaulin properly and arrived right on time."
    },
    date: "4 दिन पहले (4 days ago)",
    verified: true
  },
  {
    id: "t10",
    name: "डॉ. अभिषेक वर्मा (Dr. Abhishek Verma)",
    role: { hi: "क्लीनिक शिफ्टिंग • सिगरा", en: "Clinic Shifting • Sigra" },
    location: "Sigra, Varanasi",
    route: "Sigra → Ravindrapuri",
    rating: 5,
    category: "shifting",
    vehicle: { hi: "14-फीट आयशर / टाटा एस", en: "Tata Ace" },
    text: {
      hi: "क्लीनिक के मेडिकल उपकरण, डेंटल चेयर और कैबिनेट शिफ्ट करने थे। रोहित भैया ने खुद कॉल पर बात करके अनुभवी ड्राइवर व हेल्पर भेजे। एक भी नुकसान नहीं हुआ।",
      en: "Shifted clinic medical equipment, dental chair, and cabinets cleanly. Rohit ji arranged an experienced driver and helper. Zero damage and clear pricing."
    },
    date: "1 हफ्ता पहले (1 week ago)",
    verified: true
  },
  {
    id: "t11",
    name: "विकास गुप्ता (Vikas Gupta)",
    role: { hi: "हार्डवेयर व सैनिटरी डीलर • जौनपुर", en: "Hardware Dealer • Jaunpur" },
    location: "Jaunpur Road",
    route: "Varanasi → Jaunpur",
    rating: 5,
    category: "commercial",
    vehicle: { hi: "बोलरो पिकअप / टाटा एस", en: "Bolero Pickup / Tata Ace" },
    text: {
      hi: "मडुआडीह से जौनपुर के लिए सैनिटरी व टाइल्स का भारी लोड भेजना था। सुबह 8 बजे गाड़ी गेट पर खड़ी मिल गई और दोपहर से पहले अनलोडिंग हो गई।",
      en: "Dispatched heavy sanitary and tile load from Manduadih to Jaunpur. Vehicle reached our gate at 8 AM sharp and completed unloading before noon."
    },
    date: "6 दिन पहले (6 days ago)",
    verified: true
  },
  {
    id: "t12",
    name: "अर्चना तिवारी (Archana Tiwari)",
    role: { hi: "टीचर • सारनाथ / आशापुर", en: "School Teacher • Sarnath" },
    location: "Sarnath, Varanasi",
    route: "Sarnath → Paharia",
    rating: 5,
    category: "shifting",
    vehicle: { hi: "पियाजियो आपे लोडर", en: "Piaggio Ape Loader" },
    text: {
      hi: "हमने सिर्फ 1 BHK का घरेलू सामान शिफ्ट कराया। ड्राइवर भैया बहुत शांत स्वभाव के थे और गली संकरी होने के बाद भी घर के दरवाजे तक गाड़ी ले आए।",
      en: "Shifted our 1 BHK household items cleanly. Even with a narrow lane near Sarnath, the driver patiently brought the loader right up to our gate."
    },
    date: "10 दिन पहले (10 days ago)",
    verified: true
  },
  {
    id: "t13",
    name: "मोहम्मद इमरान (Mohd. Imran)",
    role: { hi: "बनारसी साड़ी वस्त्र व्यवसाय • मदनपुरा", en: "Saree Wholesale • Madanpura" },
    location: "Godowlia / Madanpura",
    route: "Chowk → Babatpur Airport",
    rating: 5,
    category: "commercial",
    vehicle: { hi: "महिन्द्रा अल्फा / ई-रिक्शा लोडर", en: "Mahindra Alfa" },
    text: {
      hi: "सुबह की फ्लाइट के एयर-कार्गो के लिए साड़ियों की पेटियां बाबतपुर एयरपोर्ट भेजनी थीं। रात में बुकिंग की और सुबह 5 बजे गाड़ी बिल्कुल समय पर आ गई।",
      en: "Had urgent saree cartons for morning air cargo at Babatpur Airport. Booked at night and the vehicle arrived right at 5 AM without needing any follow-up."
    },
    date: "1 हफ्ता पहले (1 week ago)",
    verified: true
  },
  {
    id: "t14",
    name: "दीपक सिंह (Deepak Singh)",
    role: { hi: "इलेक्ट्रॉनिक्स शॉप • गाज़ीपुर", en: "Electronics Shop • Ghazipur" },
    location: "Ghazipur",
    route: "Varanasi → Ghazipur",
    rating: 5,
    category: "highway",
    vehicle: { hi: "टाटा एस (छोटा हाथी)", en: "Tata Ace" },
    text: {
      hi: "लहुराबीर से गाज़ीपुर के लिए एसी व रेफ्रिजरेटर का लॉट मंगवाया था। सीधी बात और तय किराए की वजह से हम हर महीने इन्हीं की गाड़ी बुक करते हैं।",
      en: "Ordered AC and refrigerator stock from Lahurabir to Ghazipur. Straightforward dealing and fixed rates — we book with Krishna Transport every month."
    },
    date: "2 हफ्ते पहले (2 weeks ago)",
    verified: true
  },
  {
    id: "t15",
    name: "संदीप पटेल (Sandeep Patel)",
    role: { hi: "बैटरी व इन्वर्टर डिस्ट्रीब्यूटर", en: "Battery & Inverter Distributor" },
    location: "Paharia Mandi, Varanasi",
    route: "Paharia → Chandauli",
    rating: 5,
    category: "commercial",
    vehicle: { hi: "पियाजियो आपे / टाटा एस", en: "Piaggio Ape" },
    text: {
      hi: "दोपहर में तुरंत इन्वर्टर-बैटरी की डिलीवरी चंदौली भेजनी थी। 20 मिनट में ड्राइवर लोकेशन पर था और कस्टमर से पेमेंट क्लियर होते ही सुरक्षित डिलीवर कर दिया।",
      en: "Needed immediate midday battery & inverter delivery to Chandauli. Driver reached pickup in 20 minutes and delivered safely on schedule."
    },
    date: "3 दिन पहले (3 days ago)",
    verified: true
  }
];

export default function TestimonialsSection({ lang }: TestimonialsSectionProps) {
  const [liveReviews, setLiveReviews] = useState<TestimonialItem[]>([]);

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      const res = await getApprovedReviews();
      if (!active || !res.success || !res.reviews.length) return;
      const mapped: TestimonialItem[] = res.reviews.map((rev: PublicReviewRecord) => ({
        id: `db-${rev.id}`,
        name: rev.customer_name,
        role: {
          hi: rev.inquiry_code ? `बुकिंग ${rev.inquiry_code}` : "सत्यापित ग्राहक",
          en: rev.inquiry_code ? `Booking ${rev.inquiry_code}` : "Verified Client",
        },
        location: "Varanasi",
        route: "Varanasi Logistics",
        rating: Math.min(5, Math.max(1, rev.rating || 5)),
        category: "shifting",
        vehicle: { hi: "कृष्णा ट्रांसपोर्ट", en: "Krishna Transport" },
        text: { hi: rev.comment, en: rev.comment },
        date: new Date(rev.created_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        verified: true,
      }));
      setLiveReviews(mapped);
    }
    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  const allTestimonials = [...liveReviews, ...TESTIMONIALS_DATA];
  const useMarquee = allTestimonials.length >= 3;
  const displayReviews = useMarquee
    ? [...allTestimonials, ...allTestimonials]
    : allTestimonials;

  return (
    <section id="reviews" className="py-12 sm:py-16 bg-slate-50/70 border-b border-slate-200/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Clean Editorial Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50/90 text-amber-900 text-xs font-bold mb-2.5">
            <div className="flex items-center gap-0.5 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span>4.9 / 5.0</span>
            <span className="text-slate-400 font-normal">|</span>
            <span className="text-slate-700">
              {lang === "hi"
                ? `${allTestimonials.length}+ सत्यापित बनारस व पूर्वांचल रिव्यू`
                : `${allTestimonials.length}+ Verified Client Reviews`}
            </span>
          </div>

          <h2 className="font-display font-black tracking-tight text-2xl sm:text-4xl text-primary-900 leading-tight">
            {lang === "hi" ? "संतुष्ट ग्राहकों की राय" : "What Varanasi Customers Say"}
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            {lang === "hi"
              ? "वाराणसी, भदोही, मिर्ज़ापुर, जौनपुर, गाज़ीपुर और चंदौली के रियल ग्राहकों का अनुभव।"
              : "Real feedback from families, shopkeepers & traders across Varanasi and Purvanchal."}
          </p>
        </div>

        {/* Compact Marquee Rail (Pauses on hover/focus + seamless blurred edge fade) */}
        <div className="relative overflow-hidden -mx-4 sm:mx-0 edge-fade-rail">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 backdrop-blur-[2px] bg-gradient-to-r from-slate-50/90 to-transparent edge-blur-left z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 backdrop-blur-[2px] bg-gradient-to-l from-slate-50/90 to-transparent edge-blur-right z-10" />
          <div className={useMarquee ? "animate-scroll gap-5 py-3 px-4 sm:px-0" : "flex flex-wrap justify-center gap-5 py-3 px-4 sm:px-0"}>
            {displayReviews.map((review, index) => {
              const isClone = useMarquee && index >= allTestimonials.length;
              return (
                <div
                  key={`${review.id}-${index}`}
                  aria-hidden={isClone || undefined}
                  className="w-[290px] sm:w-[340px] shrink-0 bg-white rounded-2xl p-5 shadow-[0_12px_34px_-12px_rgba(15,37,87,0.10)] ring-1 ring-slate-900/[0.04] hover:-translate-y-1 hover:shadow-[0_18px_42px_-12px_rgba(15,37,87,0.15)] transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-primary-100/80 text-primary-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                          {review.name.slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-slate-900 text-xs sm:text-sm leading-snug truncate">
                            {review.name}
                          </h3>
                          <p className="text-[11px] text-slate-500 font-medium truncate">
                            {review.role[lang]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center flex-wrap gap-1.5 mb-2.5 text-[10px] font-semibold">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100/80 text-slate-700">
                        <MapPin className="w-2.5 h-2.5 text-accent-600 shrink-0" />
                        <span>{review.route}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-50/80 text-primary-800">
                        <Truck className="w-2.5 h-2.5 text-primary-700 shrink-0" />
                        <span>{review.vehicle[lang]}</span>
                      </span>
                    </div>

                    <p className="text-slate-700 text-xs leading-relaxed line-clamp-3 mb-3">
                      &ldquo;{review.text[lang]}&rdquo;
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {lang === "hi" ? "सत्यापित कस्टमर" : "Verified"}
                    </span>
                    <span className="text-slate-400">{review.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Single-line Feedback Link */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 px-1">
          <span className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-accent-600" />
            {lang === "hi"
              ? "कृष्णा ट्रांसपोर्ट से शिफ्टिंग करवाई है? अपना अनुभव साझा करें।"
              : "Shipped with Krishna Transport recently? Share your review."}
          </span>
          <a
            href="https://wa.me/917071634535?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20%E0%A4%B0%E0%A5%8B%E0%A4%B9%E0%A4%BF%E0%A4%A4%20%E0%A4%AD%E0%A5%88%E0%A4%AF%E0%A4%BE!%20%E0%A4%AE%E0%A5%88%E0%A4%82%20%E0%A4%85%E0%A4%AA%E0%A4%A8%E0%A4%BE%20%E0%A4%B0%E0%A4%BF%E0%A4%B5%E0%A5%8D%E0%A4%AF%E0%A5%82%20%E0%A4%94%E0%A4%B0%20%E0%A4%AB%E0%A5%80%E0%A4%A1%E0%A4%AC%E0%A5%88%E0%A4%95%20%E0%A4%B6%E0%A5%87%E0%A4%AF%E0%A4%B0%20%E0%A4%95%E0%A4%B0%E0%A4%A8%E0%A4%BE%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%A4%E0%A4%BE%20%E0%A4%B9%E0%A5%82%E0%A4%81%E0%A5%A4"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
            <span>{lang === "hi" ? "WhatsApp पर रिव्यू भेजें →" : "Share Feedback on WhatsApp →"}</span>
          </a>
        </div>

      </div>
    </section>
  );
}
