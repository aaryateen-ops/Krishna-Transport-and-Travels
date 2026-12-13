"use server";

import { supabase, isAdminEmail } from "@/lib/supabase";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { headers } from "next/headers";

export interface InquiryData {
  fullName: string;
  phoneNumber: string;
  pickupLocation: string;
  dropLocation: string;
  bookingDate: string;
  bookingTime: string;
  goodsType: string;
  weight?: string;
  notes?: string;
  email?: string;
}

export interface InquiryRecord {
  id: string;
  inquiry_code: string;
  full_name: string;
  phone_number: string;
  email: string | null;
  pickup_location: string;
  drop_location: string;
  booking_date: string;
  booking_time: string;
  goods_type: string;
  weight: string | null;
  notes: string | null;
  status: string;
  quoted_amount: number | null;
  driver_name: string | null;
  driver_phone: string | null;
  vehicle_number: string | null;
  cancellation_reason: string | null;
  redirected_to_whatsapp: boolean | null;
  created_at: string;
  updated_at?: string;
}

export interface ReviewRecord {
  id: string;
  inquiry_code: string | null;
  customer_name: string;
  customer_phone: string | null;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface PublicReviewRecord {
  id: string;
  inquiry_code: string | null;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface RawDriverRow {
  id: string;
  name: string;
  phone: string;
  vehicle_type: string;
  vehicle_number: string;
  status: "available" | "on_duty";
}

const NON_CANCELLABLE_STATUSES = new Set(["completed", "cancelled", "in_transit"]);

/** Normalize Indian phone numbers to 10-digit standard by stripping +91/0/non-digits. */
function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

/** Generate unique Inquiry Code (KT-DDMM-XXX). */
function generateInquiryCode(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `KT-${dd}${mm}-${randomDigits}`;
}

/** Verify Supabase JWT belongs to the authorized super admin email. */
async function verifyAdminToken(token: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!token) {
    return { ok: false, error: "Session token is required." };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user || !isAdminEmail(user.email)) {
    return { ok: false, error: "Unauthorized access." };
  }

  return { ok: true };
}

// 1. Submit a transport inquiry
export async function submitInquiry(data: InquiryData) {
  try {
    const fullName = data.fullName?.trim();
    const normalizedPhone = normalizeIndianPhone(data.phoneNumber || "");
    const pickupLocation = data.pickupLocation?.trim();
    const dropLocation = data.dropLocation?.trim();
    const bookingDate = data.bookingDate?.trim();
    const bookingTime = data.bookingTime?.trim();
    const goodsType = data.goodsType?.trim();

    if (
      !fullName ||
      !normalizedPhone ||
      !pickupLocation ||
      !dropLocation ||
      !bookingDate ||
      !bookingTime ||
      !goodsType
    ) {
      return { success: false, error: "Please fill all required fields." };
    }

    if (!/^\d{10}$/.test(normalizedPhone)) {
      return { success: false, error: "Please enter a valid 10-digit Indian mobile number." };
    }

    const inquiryCode = generateInquiryCode();

    // Insert into Supabase (No .select() call since public role lacks read permissions)
    const { error } = await supabase.from("inquiries").insert([
      {
        inquiry_code: inquiryCode,
        full_name: fullName,
        phone_number: normalizedPhone,
        pickup_location: pickupLocation,
        drop_location: dropLocation,
        booking_date: bookingDate,
        booking_time: bookingTime,
        goods_type: goodsType,
        weight: data.weight?.trim() || null,
        notes: data.notes?.trim() || null,
        status: "pending",
        redirected_to_whatsapp: true,
        email: data.email?.trim().toLowerCase() || null,
      },
    ]);

    if (error) {
      console.error("Supabase insert error:", error);
      return { success: false, error: "Database error. Please try again." };
    }

    // Build tracking URL dynamically using request headers
    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol =
      host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
    const origin = `${protocol}://${host}`;
    const trackingUrl = `${origin}/track/${inquiryCode}`;

    // Generate prefilled WhatsApp message in Hindi/Hinglish
    const formattedMessage = `नमस्ते कृष्णा ट्रांसपोर्ट एंड ट्रेवल्स, मैं एक बुकिंग करना चाहता हूँ।

*बुकिंग आईडी (Booking ID):* ${inquiryCode}
*नाम (Name):* ${fullName}
*मोबाइल नंबर (Phone):* ${normalizedPhone}
*कहाँ से सामान उठाना है (Pickup):* ${pickupLocation}
*कहाँ पहुँचाना है (Drop):* ${dropLocation}
*तारीख (Date):* ${bookingDate}
*समय (Time):* ${bookingTime}
*सर्विस का प्रकार (Service):* ${goodsType}
${data.weight?.trim() ? `*अनुमानित वजन (Weight):* ${data.weight.trim()}\n` : ""}${data.notes?.trim() ? `*सामान की लिस्ट / नोट (Notes):* ${data.notes.trim()}\n` : ""}
*बुकिंग ट्रैक करें (Track Link):* ${trackingUrl}

कृपया किराया तय करने के लिए मुझसे संपर्क करें।`;

    const encodedText = encodeURIComponent(formattedMessage);
    const whatsappUrl = `https://wa.me/917071634535?text=${encodedText}`;

    return {
      success: true,
      inquiryCode,
      redirectUrl: whatsappUrl,
    };
  } catch (err: unknown) {
    console.error("Inquiry submission error:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 2. Public method to fetch a single inquiry by its code (read-only)
export async function getInquiryByCode(code: string) {
  try {
    if (!code?.trim()) {
      return { success: false, error: "Inquiry Code is required." };
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("inquiries")
      .select("*")
      .eq("inquiry_code", code.trim().toUpperCase())
      .maybeSingle();

    if (error) {
      console.error("Fetch inquiry by code error:", error);
      return { success: false, error: "Database lookup failed." };
    }

    if (!data) {
      return { success: false, error: "Inquiry not found. Check the code." };
    }

    return { success: true, inquiry: data as InquiryRecord };
  } catch (err: unknown) {
    console.error("Fetch inquiry exception:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 3. Fetch all inquiries for admin
export async function getInquiries(token: string) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Admin fetch error:", error);
      return { success: false, error: "Failed to load inquiries." };
    }

    return { success: true, inquiries: (data || []) as InquiryRecord[] };
  } catch (err: unknown) {
    console.error("Admin fetch exception:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 4. Update status and operations of an inquiry
export interface OperationalUpdateData {
  quoted_amount?: number | null;
  driver_name?: string | null;
  driver_phone?: string | null;
  vehicle_number?: string | null;
  status?: string;
  cancellation_reason?: string | null;
}

export async function updateInquiryOperations(
  id: string,
  updateData: OperationalUpdateData,
  token: string
) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const normalizedDriverPhone = updateData.driver_phone
      ? normalizeIndianPhone(updateData.driver_phone)
      : null;

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from("inquiries")
      .update({
        quoted_amount: updateData.quoted_amount,
        driver_name: updateData.driver_name,
        driver_phone: normalizedDriverPhone,
        vehicle_number: updateData.vehicle_number,
        status: updateData.status,
        cancellation_reason: updateData.cancellation_reason,
      })
      .eq("id", id);

    if (error) {
      console.error("Admin operations update error:", error);
      return { success: false, error: "Failed to update inquiry." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Admin operations update exception:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 5. Delete an inquiry (spam cleanup)
export async function deleteInquiry(id: string, token: string) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.from("inquiries").delete().eq("id", id);

    if (error) {
      console.error("Admin delete error:", error);
      return { success: false, error: "Failed to delete inquiry." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Admin delete exception:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 5.5 Fetch all inquiries for a specific customer email (secure, JWT verified)
export async function getCustomerInquiries(email: string, token: string) {
  try {
    if (!email?.trim()) return { success: false, error: "Customer email is required." };
    if (!token) return { success: false, error: "Session token is required." };

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (
      authError ||
      !user ||
      user.email?.trim().toLowerCase() !== email.trim().toLowerCase()
    ) {
      return { success: false, error: "Unauthorized access." };
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("inquiries")
      .select("*")
      .ilike("email", email.trim())
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch customer inquiries error:", error);
      return { success: false, error: "Failed to fetch booking history." };
    }

    return { success: true, inquiries: (data || []) as InquiryRecord[] };
  } catch (err: unknown) {
    console.error("Fetch customer inquiries exception:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 6. Cancel a booking by its code (guards lifecycle state and verifies JWT if supplied)
export async function cancelBooking(code: string, reason: string, token?: string) {
  try {
    const trimmedCode = code?.trim().toUpperCase();
    const trimmedReason = reason?.trim();

    if (!trimmedCode) return { success: false, error: "Booking code is required." };
    if (!trimmedReason || trimmedReason.length < 3) {
      return { success: false, error: "Please provide a valid cancellation reason." };
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from("inquiries")
      .select("id, status, email")
      .eq("inquiry_code", trimmedCode)
      .maybeSingle();

    if (fetchError) {
      console.error("Cancel booking lookup error:", fetchError);
      return { success: false, error: "Database lookup failed." };
    }

    if (!existing) {
      return { success: false, error: "Booking not found." };
    }

    if (token) {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser(token);

      if (authError || !user) {
        return { success: false, error: "Unauthorized access." };
      }

      const callerEmail = user.email?.trim().toLowerCase();
      const recordEmail = typeof existing.email === "string" ? existing.email.trim().toLowerCase() : "";
      if (!isAdminEmail(callerEmail) && (!recordEmail || callerEmail !== recordEmail)) {
        return { success: false, error: "Unauthorized cancellation request." };
      }
    }

    if (NON_CANCELLABLE_STATUSES.has(String(existing.status))) {
      return {
        success: false,
        error: "Completed, in-transit, or already cancelled bookings cannot be cancelled.",
      };
    }

    const { error } = await supabaseAdmin
      .from("inquiries")
      .update({
        status: "cancelled",
        cancellation_reason: trimmedReason,
      })
      .eq("id", existing.id);

    if (error) {
      console.error("Cancel booking error:", error);
      return { success: false, error: "Database update failed." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Cancel booking exception:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// 7. Customer Feedback & Review Submissions
export interface CustomerReviewInput {
  inquiryCode?: string;
  customerName: string;
  customerPhone?: string;
  rating: number;
  comment: string;
}

export async function submitCustomerReview(input: CustomerReviewInput) {
  try {
    const customerName = input.customerName?.trim();
    const comment = input.comment?.trim();
    if (!customerName || !comment) {
      return { success: false, error: "Customer name and comment are required." };
    }

    const normalizedPhone = input.customerPhone
      ? normalizeIndianPhone(input.customerPhone)
      : null;

    const { error } = await supabase.from("reviews").insert([
      {
        inquiry_code: input.inquiryCode ? input.inquiryCode.trim().toUpperCase() : null,
        customer_name: customerName,
        customer_phone: normalizedPhone || null,
        rating: Math.min(5, Math.max(1, Math.round(input.rating || 5))),
        comment,
        is_approved: true,
      },
    ]);

    if (error) {
      console.error("Submit review error:", error);
      return { success: false, error: "Failed to submit review." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Submit review exception:", err);
    return { success: false, error: "Failed to submit review." };
  }
}

// 7.5 Public approved reviews (strips phone numbers)
export async function getApprovedReviews() {
  try {
    const { data, error } = await supabase
      .from("reviews")
      .select("id, inquiry_code, customer_name, rating, comment, created_at")
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(12);

    if (error) {
      console.error("Get approved reviews error:", error);
      return { success: false, error: "Failed to load reviews.", reviews: [] as PublicReviewRecord[] };
    }

    return { success: true, reviews: (data || []) as PublicReviewRecord[] };
  } catch (err: unknown) {
    console.error("Get approved reviews exception:", err);
    return { success: false, error: "Failed to load reviews.", reviews: [] as PublicReviewRecord[] };
  }
}

// 8. Admin Reviews Fetch & Management
export async function getAdminReviews(token: string) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get admin reviews error:", error);
      return { success: false, error: "Failed to fetch reviews." };
    }

    return { success: true, reviews: (data || []) as ReviewRecord[] };
  } catch (err: unknown) {
    console.error("Get admin reviews exception:", err);
    return { success: false, error: "Failed to fetch reviews." };
  }
}

// 9. Admin Toggle Review Approval
export async function toggleReviewApproval(
  reviewId: string,
  isApproved: boolean,
  token: string
) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from("reviews")
      .update({ is_approved: isApproved })
      .eq("id", reviewId);

    if (error) {
      console.error("Toggle review approval error:", error);
      return { success: false, error: "Failed to update review status." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Toggle review approval exception:", err);
    return { success: false, error: "Failed to update review status." };
  }
}

// 10. Admin Delete Review
export async function deleteReview(reviewId: string, token: string) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.from("reviews").delete().eq("id", reviewId);

    if (error) {
      console.error("Delete review error:", error);
      return { success: false, error: "Failed to delete review." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Delete review exception:", err);
    return { success: false, error: "Failed to delete review." };
  }
}

// 11. Vehicle Pricing Settings (Dynamic Rates Master)
export interface PricingRecord {
  id: string;
  vehicle_name: string;
  base_fare: number;
  per_km_rate: number;
  helper_rate: number;
}

export async function getPricingSettings() {
  try {
    const { data, error } = await supabase
      .from("pricing_settings")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Get pricing settings error:", error);
      return { success: false, error: "Failed to fetch pricing settings." };
    }

    return { success: true, pricing: (data || []) as PricingRecord[] };
  } catch (err: unknown) {
    console.error("Get pricing settings exception:", err);
    return { success: false, error: "Failed to fetch pricing settings." };
  }
}

export async function updatePricingSettings(records: PricingRecord[], token: string) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const payload = records.map((rec) => ({
      id: rec.id,
      vehicle_name: rec.vehicle_name,
      base_fare: Number(rec.base_fare),
      per_km_rate: Number(rec.per_km_rate),
      helper_rate: Number(rec.helper_rate),
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabaseAdmin.from("pricing_settings").upsert(payload);
    if (error) {
      console.error("Update pricing settings error:", error);
      return { success: false, error: "Failed to save pricing settings to database." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Update pricing settings exception:", err);
    return { success: false, error: "Failed to update pricing settings." };
  }
}

// 12. Drivers Fleet Master Management (Persisted in PostgreSQL)
export interface DriverRecord {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  status: "available" | "on_duty";
}

export async function getDriversList() {
  try {
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get drivers error:", error);
      return { success: false, error: "Failed to fetch drivers." };
    }

    const rows = (data || []) as RawDriverRow[];
    const mapped: DriverRecord[] = rows.map((d) => ({
      id: d.id,
      name: d.name,
      phone: d.phone,
      vehicleType: d.vehicle_type,
      vehicleNumber: d.vehicle_number,
      status: d.status,
    }));

    return { success: true, drivers: mapped };
  } catch (err: unknown) {
    console.error("Get drivers exception:", err);
    return { success: false, error: "Failed to fetch drivers." };
  }
}

export async function createDriverRecord(
  driverData: {
    name: string;
    phone: string;
    vehicleType: string;
    vehicleNumber: string;
    status?: "available" | "on_duty";
  },
  token: string
) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const normalizedPhone = normalizeIndianPhone(driverData.phone);
    const id = `drv-${Date.now()}`;
    const supabaseAdmin = getSupabaseAdmin();

    const { error } = await supabaseAdmin.from("drivers").insert({
      id,
      name: driverData.name.trim(),
      phone: normalizedPhone,
      vehicle_type: driverData.vehicleType,
      vehicle_number: driverData.vehicleNumber.trim(),
      status: driverData.status || "available",
    });

    if (error) {
      console.error("Create driver error:", error);
      return { success: false, error: "Failed to create driver." };
    }

    return {
      success: true,
      driver: {
        id,
        name: driverData.name.trim(),
        phone: normalizedPhone,
        vehicleType: driverData.vehicleType,
        vehicleNumber: driverData.vehicleNumber.trim(),
        status: driverData.status || ("available" as const),
      },
    };
  } catch (err: unknown) {
    console.error("Create driver exception:", err);
    return { success: false, error: "Failed to create driver." };
  }
}

export async function updateDriverStatusRecord(
  id: string,
  status: "available" | "on_duty",
  token: string
) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from("drivers")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Update driver status error:", error);
      return { success: false, error: "Failed to update driver status." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Update driver status exception:", err);
    return { success: false, error: "Failed to update driver status." };
  }
}

export async function deleteDriverRecord(id: string, token: string) {
  try {
    const auth = await verifyAdminToken(token);
    if (!auth.ok) return { success: false, error: auth.error };

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.from("drivers").delete().eq("id", id);

    if (error) {
      console.error("Delete driver error:", error);
      return { success: false, error: "Failed to delete driver." };
    }

    return { success: true };
  } catch (err: unknown) {
    console.error("Delete driver exception:", err);
    return { success: false, error: "Failed to delete driver." };
  }
}
