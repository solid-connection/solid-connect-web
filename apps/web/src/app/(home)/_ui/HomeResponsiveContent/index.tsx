"use client";

import type { News } from "@/types/news";
import type { ListUniversity } from "@/types/university";
import useIsDesktopViewport from "@/utils/useIsDesktopViewport";
import FindLastYearScoreBar from "../FindLastYearScoreBar";
import type { HomeDesktopData } from "../HomeDesktopView/_utils/getHomeDesktopData";
import HomeDesktopEntryPanel from "../HomeDesktopView/HomeDesktopEntryPanel";
import {
  DesktopHomeHeader,
  DesktopSchoolCounts,
  DesktopSchoolListAndNews,
} from "../HomeDesktopView/HomeDesktopSections";
import HomeEntrySection from "../HomeEntrySection";
import HomeEntrySectionSkeleton from "../HomeEntrySection/skeleton";
import { HomeUniversitySearchProvider } from "../HomeUniversitySearchSection/_hooks/HomeUniversitySearchProvider";
import NewsSection from "../NewsSection";
import PopularUniversitySection from "../PopularUniversitySection";
import UniversityList from "../UniversityList";
import type { HomeUniversityPreviewList } from "../UniversityList/types";

type HomeResponsiveContentProps = {
  recommendedUniversities: ListUniversity[];
  homeUniversityPreviews: HomeUniversityPreviewList;
  desktopData: HomeDesktopData;
  newsList: News[];
};

const HomeResponsiveView = ({
  recommendedUniversities,
  homeUniversityPreviews,
  desktopData,
  newsList,
}: HomeResponsiveContentProps) => {
  const isDesktop = useIsDesktopViewport();

  return (
    <div className="mx-auto min-h-screen w-full max-w-screen-2xl bg-white md:px-6 md:py-8 lg:px-10">
      <div className="md:hidden">
        <FindLastYearScoreBar />
      </div>
      <DesktopHomeHeader />
      <div className="md:grid md:items-start md:gap-8 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="min-w-0 md:grid md:grid-cols-2 md:gap-6 xl:sticky xl:top-8 xl:block xl:space-y-6">
          {isDesktop === null ? (
            <HomeEntrySectionSkeleton />
          ) : isDesktop ? (
            <HomeDesktopEntryPanel />
          ) : (
            <HomeEntrySection />
          )}
          <div className="hidden md:block">
            <DesktopSchoolCounts {...desktopData} />
          </div>
        </aside>
        <main className="min-w-0 md:space-y-8">
          <PopularUniversitySection universities={recommendedUniversities} />
          {isDesktop === true && (
            <DesktopSchoolListAndNews previewUniversities={desktopData.previewUniversities} newsList={newsList} />
          )}
          {isDesktop === false && (
            <>
              <div className="p-5">
                <UniversityList homeUniversityPreviews={homeUniversityPreviews} />
              </div>
              <NewsSection newsList={newsList} />
            </>
          )}
        </main>
      </div>
    </div>
  );
};

const HomeResponsiveContent = (props: HomeResponsiveContentProps) => (
  <HomeUniversitySearchProvider>
    <HomeResponsiveView {...props} />
  </HomeUniversitySearchProvider>
);

export default HomeResponsiveContent;
