"use client";

import React, { createContext, useContext, useMemo } from "react";
import type { ProjectDetail } from "@/data/projectsData";
import type { ServiceDetail } from "@/data/servicesData";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/data/siteSettings";
import { DEFAULT_HIGHLIGHTS, type Highlights } from "@/data/highlights";
import { siteInfo } from "@/lib/site";
import { pageVariables, resolvePage, type PageKey, type SavedPages } from "@/lib/pageText";

type SiteContent = { projects: ProjectDetail[]; services: ServiceDetail[]; settings: SiteSettings; highlights: Highlights; pages: SavedPages };

const ContentContext = createContext<SiteContent>({
  projects: [],
  services: [],
  settings: DEFAULT_SETTINGS,
  highlights: DEFAULT_HIGHLIGHTS,
  pages: {},
});

export function ContentProvider({ children, ...value }: SiteContent & { children: React.ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext);

/** Contact details and links from the dashboard. */
export function useSite() {
  const { settings } = useContext(ContentContext);
  return useMemo(() => siteInfo(settings), [settings]);
}

/** Headings, paragraphs, cards and pictures of one page. */
export function usePageText(key: PageKey) {
  const { pages, highlights, services } = useContext(ContentContext);
  const site = useSite();
  return useMemo(
    () => resolvePage(key, pages[key], pageVariables(highlights, site, services.length)),
    [key, pages, highlights, services, site],
  );
}
