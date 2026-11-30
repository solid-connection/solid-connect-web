"use client";

import Image from "next/image";
import { useState } from "react";
import { hasUniversityPhoto } from "@/apis/universities/hasUniversityPhoto";
import UniversityZoneLink from "@/components/ui/UniversityZoneLink";
import { getHomeUniversitySlugByName } from "@/constants/university";
import { IconRightArrow } from "@/public/svgs/home";
import type { ListUniversity } from "@/types/university";
import { normalizeImageUrlToUploadCdn } from "@/utils/cdnUrl";
import shortenLanguageTestName from "@/utils/universityUtils";

const getLanguageRequirementText = (university: ListUniversity) => {
  const [firstRequirement] = university.languageRequirements;

  if (!firstRequirement) {
    return "어학 조건 없음";
  }

  const testName = shortenLanguageTestName(firstRequirement.languageTestType) ?? firstRequirement.languageTestType;

  return `${testName} ${firstRequirement.minScore}`;
};

const PopularUniversitySection = ({ universities }: { universities: ListUniversity[] }) => {
  const [failedPhotos, setFailedPhotos] = useState<ReadonlySet<string>>(() => new Set());
  const visibleSchools = universities.filter(
    (school) => hasUniversityPhoto(school.backgroundImageUrl) && !failedPhotos.has(school.backgroundImageUrl),
  );
  return (
    <section aria-labelledby="popular-universities" className="border-t-[5px] border-k-50 py-5 pl-5 md:border-0 md:p-0">
      <header className="mb-2 flex items-center justify-between md:mb-4">
        <h2 id="popular-universities" className="text-k-700 typo-sb-7 md:text-k-900 md:typo-bold-4">
          실시간 인기있는 파견학교
        </h2>
        <UniversityZoneLink
          href="/university"
          className="hidden items-center gap-1 text-k-500 typo-sb-9 hover:text-primary md:flex"
        >
          더보기 <IconRightArrow className="h-4 w-4" />
        </UniversityZoneLink>
      </header>
      {visibleSchools.length === 0 && <p className="py-6 text-k-600 typo-regular-2">표시할 파견학교가 없어요.</p>}
      <div className="flex gap-2 overflow-x-auto md:grid md:grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] md:gap-4 md:overflow-visible md:[&>a:nth-child(n+7)]:hidden">
        {visibleSchools.map((university, index) => (
          <UniversityZoneLink
            key={university.id}
            href={`/university/${getHomeUniversitySlugByName(university.homeUniversityName)}/${university.id}`}
            className="w-[153px] shrink-0 overflow-hidden rounded-lg bg-white focus-visible:outline-primary md:w-auto md:border md:border-k-100 md:hover:border-k-300"
          >
            <div className="relative h-[120px] bg-k-100 md:h-40">
              <Image
                src={normalizeImageUrlToUploadCdn(university.backgroundImageUrl)}
                alt={`${university.koreanName} 배경 이미지`}
                fill
                sizes="(max-width: 767px) 153px, (max-width: 1279px) 33vw, 25vw"
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                className="object-cover"
                onError={() => setFailedPhotos((previous) => new Set(previous).add(university.backgroundImageUrl))}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent md:from-black/55 md:via-black/10" />
              <span className="absolute inset-x-2.5 bottom-2 truncate text-white typo-sb-9 md:hidden">
                {university.koreanName}
              </span>
              <span className="absolute bottom-3 left-3 hidden rounded-full bg-white/90 px-2.5 py-1 text-k-700 typo-sb-11 md:block">
                {university.country}
              </span>
            </div>
            <div className="hidden min-h-28 p-4 md:block">
              <h3 className="line-clamp-2 text-k-900 typo-bold-5" title={university.koreanName}>
                {university.koreanName}
              </h3>
              <p className="mt-1 text-k-500 typo-medium-5">{university.region}</p>
              <p className="mt-3 text-primary typo-sb-11">{getLanguageRequirementText(university)}</p>
            </div>
          </UniversityZoneLink>
        ))}
      </div>
    </section>
  );
};
export default PopularUniversitySection;
