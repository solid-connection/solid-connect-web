"use client";

import type { ReactNode } from "react";
import useIsDesktopViewport from "@/utils/useIsDesktopViewport";
import HomeDesktopEntryPanel from "../HomeDesktopView/HomeDesktopEntryPanel";
import HomeEntrySection from "../HomeEntrySection";
import HomeEntrySectionSkeleton from "../HomeEntrySection/skeleton";
import { HomeUniversitySearchProvider } from "../HomeUniversitySearchSection/_hooks/HomeUniversitySearchProvider";
import UniversityList from "../UniversityList";
import type { HomeUniversityPreviewList } from "../UniversityList/types";

export function ResponsiveHomeEntry() {
  const desktop = useIsDesktopViewport();
  if (desktop === null) return <HomeEntrySectionSkeleton />;
  return (
    <HomeUniversitySearchProvider>
      {desktop ? <HomeDesktopEntryPanel /> : <HomeEntrySection />}
    </HomeUniversitySearchProvider>
  );
}

export function ResponsiveSchoolList({
  children,
  homeUniversityPreviews,
}: {
  children: ReactNode;
  homeUniversityPreviews: HomeUniversityPreviewList;
}) {
  const desktop = useIsDesktopViewport();
  if (desktop === null) return null;
  if (desktop) return children;
  return (
    <div className="p-5">
      <UniversityList homeUniversityPreviews={homeUniversityPreviews} />
    </div>
  );
}
