"use client";

import { FilterChips } from "@solid-connect/ui/filter-chips";
import UniversityZoneLink from "@/components/ui/UniversityZoneLink";
import UniversityCards from "@/components/university/UniversityCards";
import { IconDirectionRight } from "@/public/svgs/mentor";

import useHomeUniversityList from "./_hooks/useHomeUniversityList";
import type { HomeUniversityPreviewList } from "./types";

interface UniversityListProps {
  homeUniversityPreviews: HomeUniversityPreviewList;
}

const UniversityList = ({ homeUniversityPreviews }: UniversityListProps) => {
  const { selectedHomeUniversity, setSelectedHomeUniversity, homeUniversityChoices, previewUniversities, moreHref } =
    useHomeUniversityList(homeUniversityPreviews);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between">
        <span className="text-k-700 typo-sb-5">전체 학교 리스트</span>
        <UniversityZoneLink href={moreHref}>
          <span className="flex items-center gap-1 text-k-500 typo-sb-9">
            더보기
            <IconDirectionRight className="h-4 w-4" />
          </span>
        </UniversityZoneLink>
      </div>
      <FilterChips
        choices={homeUniversityChoices}
        choice={selectedHomeUniversity}
        setChoice={setSelectedHomeUniversity}
        color={{
          activeBtn: "bg-primary-100",
          deactiveBtn: "bg-k-50",
          activeBtnFont: "text-primary",
          deactiveBtnFont: "text-k-300",
          background: "bg-white",
        }}
      />
      <UniversityCards colleges={previewUniversities} showCapacity={false} />
    </div>
  );
};

export default UniversityList;
