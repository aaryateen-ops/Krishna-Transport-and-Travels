"use client";

import React from "react";
import { trackLeadEvent, type LeadEventName } from "@/lib/analytics";

interface TrackedAnchorProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  eventName: LeadEventName;
  eventSource: string;
  eventService?: string;
  eventRoute?: string;
}

export function TrackedAnchor({
  eventName,
  eventSource,
  eventService,
  eventRoute,
  onClick,
  children,
  ...rest
}: TrackedAnchorProps) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        trackLeadEvent(eventName, {
          source: eventSource,
          service: eventService,
          route: eventRoute,
        });
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
