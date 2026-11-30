import type { News } from "@/types/news";
import type { ListUniversity } from "@/types/university";
import FindLastYearScoreBar from "../FindLastYearScoreBar";
import type { HomeDesktopData } from "../HomeDesktopView/_utils/getHomeDesktopData";
import { DesktopHomeHeader, DesktopSchoolCounts, DesktopSchoolList } from "../HomeDesktopView/HomeDesktopSections";
import NewsSection from "../NewsSection";
import PopularUniversitySection from "../PopularUniversitySection";
import type { HomeUniversityPreviewList } from "../UniversityList/types";

import { ResponsiveHomeEntry, ResponsiveSchoolList } from "./ResponsiveHomeControls";

type HomeResponsiveContentProps = {
  recommendedUniversities: ListUniversity[];
  homeUniversityPreviews: HomeUniversityPreviewList;
  desktopData: HomeDesktopData;
  newsList: News[];
};

const HomeResponsiveContent = ({
  recommendedUniversities,
  homeUniversityPreviews,
  desktopData,
  newsList,
}: HomeResponsiveContentProps) => {
  return (
    <div className="mx-auto min-h-screen w-full max-w-screen-2xl bg-white md:px-6 md:py-8 lg:px-10">
      <div className="md:hidden">
        <FindLastYearScoreBar />
      </div>
      <DesktopHomeHeader />
      <div className="md:grid md:items-start md:gap-8 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="min-w-0 md:grid md:grid-cols-2 md:gap-6 xl:sticky xl:top-8 xl:block xl:space-y-6">
          <ResponsiveHomeEntry />
          <div className="hidden md:block">
            <DesktopSchoolCounts {...desktopData} />
          </div>
        </aside>
        <main className="min-w-0 md:space-y-8">
          <PopularUniversitySection universities={recommendedUniversities} />
          <ResponsiveSchoolList homeUniversityPreviews={homeUniversityPreviews}>
            <DesktopSchoolList previewUniversities={desktopData.previewUniversities} />
          </ResponsiveSchoolList>
          <NewsSection newsList={newsList} />
        </main>
      </div>
    </div>
  );
};

export default HomeResponsiveContent;
