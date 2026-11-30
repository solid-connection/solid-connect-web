import Image from "@/components/ui/FallbackImage";
import UniversityZoneLink from "@/components/ui/UniversityZoneLink";
import { getHomeUniversitySlugByName, HOME_UNIVERSITY_LIST } from "@/constants/university";
import { IconRightArrow } from "@/public/svgs/home";
import { IconDirectionRight } from "@/public/svgs/mentor";
import type { ListUniversity } from "@/types/university";
import { normalizeImageUrlToUploadCdn } from "@/utils/cdnUrl";
import type { HomeDesktopData } from "./_utils/getHomeDesktopData";

const getUniversityHref = (university: Pick<ListUniversity, "id" | "homeUniversityName">) => {
  const homeUniversitySlug = getHomeUniversitySlugByName(university.homeUniversityName);

  return homeUniversitySlug ? `/university/${homeUniversitySlug}/${university.id}` : "/university";
};

export const DesktopHomeHeader = () => (
  <header className="mb-8 hidden md:flex items-end justify-between gap-6">
    <div>
      <h1 className="text-k-900 typo-bold-1">교환학생 준비</h1>
    </div>

    <UniversityZoneLink
      href="/university"
      className="flex shrink-0 items-center gap-2 py-2 text-primary typo-sb-9 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      전체 파견학교
      <IconDirectionRight className="h-4 w-4" />
    </UniversityZoneLink>
  </header>
);
export const DesktopSchoolCounts = ({
  totalUniversityCount,
  countryCount,
  universityCountsByHome,
}: Omit<HomeDesktopData, "previewUniversities">) => (
  <section className="border-t border-k-100 pt-6">
    <h2 className="text-k-900 typo-bold-4">학교 현황</h2>
    <dl className="mt-4 grid grid-cols-2 gap-4">
      <div>
        <dt className="text-k-600 typo-medium-5">전체 학교</dt>
        <dd className="mt-1 text-k-900 tabular-nums typo-sb-5">{totalUniversityCount}개</dd>
      </div>
      <div>
        <dt className="text-k-600 typo-medium-5">국가</dt>
        <dd className="mt-1 text-k-900 tabular-nums typo-sb-5">{countryCount}개</dd>
      </div>
    </dl>
    <div className="mt-4 divide-y divide-k-50">
      {HOME_UNIVERSITY_LIST.map((homeUniversity) => (
        <UniversityZoneLink
          key={homeUniversity.slug}
          href={`/university/${homeUniversity.slug}`}
          className="flex items-center justify-between py-3 text-k-700 hover:text-primary"
        >
          <span className="typo-medium-3">{homeUniversity.name}</span>
          <span className="typo-sb-9">{universityCountsByHome[homeUniversity.slug]}개</span>
        </UniversityZoneLink>
      ))}
    </div>
  </section>
);
export const DesktopSchoolList = ({ previewUniversities }: Pick<HomeDesktopData, "previewUniversities">) => (
  <section>
    <SectionHeader title="전체 학교 리스트" />
    {previewUniversities.length === 0 && <p className="py-6 text-k-600 typo-regular-2">등록된 파견학교가 없어요.</p>}
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {previewUniversities.map((university) => (
        <UniversityZoneLink
          key={university.id}
          href={getUniversityHref(university)}
          className="flex min-w-0 items-center gap-4 rounded-lg border border-k-100 bg-white p-4 transition-colors hover:border-k-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <Image
            className="h-14 w-14 shrink-0 rounded-full border border-k-50 object-cover"
            src={normalizeImageUrlToUploadCdn(university.logoImageUrl)}
            width={56}
            height={56}
            alt={`${university.koreanName} 로고`}
            fallbackSrc="/svgs/placeholders/university-logo-placeholder.svg"
          />
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-k-900 typo-bold-5" title={university.koreanName}>
              {university.koreanName}
            </h3>
            <p className="mt-1 truncate text-k-500 typo-medium-5">
              {university.country} · {university.region}
            </p>
            <p className="mt-2 text-primary typo-sb-11">모집 {university.studentCapacity}명</p>
          </div>
        </UniversityZoneLink>
      ))}
    </div>
  </section>
);

const SectionHeader = ({ title }: { title: string }) => {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="text-k-900 typo-bold-4">{title}</h2>
      <UniversityZoneLink
        href="/university"
        className="flex items-center gap-1 text-k-500 typo-sb-9 hover:text-primary"
      >
        더보기
        <IconRightArrow className="h-4 w-4" />
      </UniversityZoneLink>
    </div>
  );
};
