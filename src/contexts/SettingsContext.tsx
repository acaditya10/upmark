"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteSettings, Service } from "@/types";

interface SettingsContextValue {
  settings: SiteSettings | null;
  services: Service[];
}

const SettingsContext = createContext<SettingsContextValue>({ settings: null, services: [] });

export function SettingsProvider({
  settings,
  services = [],
  children,
}: {
  settings: SiteSettings | null;
  services?: Service[];
  children: ReactNode;
}) {
  return (
    <SettingsContext.Provider value={{ settings, services }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SiteSettings | null {
  return useContext(SettingsContext).settings;
}

export function useServices(): Service[] {
  return useContext(SettingsContext).services;
}
