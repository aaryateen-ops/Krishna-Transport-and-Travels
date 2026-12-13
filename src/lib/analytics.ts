export type LeadEventName = "generate_lead" | "whatsapp_click" | "call_click";

interface LeadEventParams {
  source: string;
  service?: string;
  route?: string;
  vehicle?: string;
}

declare global {
  interface Window {
    gtag?: (
      command: "event",
      eventName: LeadEventName,
      params?: Record<string, string | number>
    ) => void;
  }
}

/**
 * Fires non-blocking GA4 lead/conversion events when gtag is loaded in the browser.
 */
export function trackLeadEvent(eventName: LeadEventName, params: LeadEventParams): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  const payload: Record<string, string | number> = {
    event_category: "lead_generation",
    source: params.source,
    currency: "INR",
    value: 600,
  };

  if (params.service) payload.service = params.service;
  if (params.route) payload.route = params.route;
  if (params.vehicle) payload.vehicle = params.vehicle;

  window.gtag("event", eventName, payload);
}
