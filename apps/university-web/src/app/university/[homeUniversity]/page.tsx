import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAllUniversitiesSafe } from "@/apis/universities/server";
import TopDetailNavigation from "@/components/layout/TopDetailNavigation";
import { getHomeUniversityBySlug, HOME_UNIVERSITY_SLUGS } from "@/constants/university";
import type { HomeUniversitySlug, ListUniversity, UniversityListRow } from "@/types/university";

import UniversityListContent from "./_ui/UniversityListContent";
import UniversityListCsrFallback from "./_ui/UniversityListCsrFallback";

export const revalidate = false;
export const dynamicParams = false;

// 정적 경로 생성
export async function generateStaticParams() {
  return HOME_UNIVERSITY_SLUGS.map((slug) => ({
    homeUniversity: slug,
  }));
}

type PageProps = {
  params: Promise<{ homeUniversity: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { homeUniversity } = await params;
  const universityInfo = getHomeUniversityBySlug(homeUniversity);

  if (!universityInfo) {
    return {
      title: "파견 학교 목록",
    };
  }

  return {
    title: `${universityInfo.shortName} 교환학생 파견 학교 목록 | 솔리드커넥션`,
    description: `${universityInfo.name} 학생들을 위한 교환학생 파견 학교 정보를 확인하세요.`,
  };
}

function toListRow(university: ListUniversity): UniversityListRow {
  return {
    id: university.id,
    koreanName: university.koreanName,
    homeUniversityName: university.homeUniversityName,
    region: university.region,
    country: university.country,
    logoImageUrl: university.logoImageUrl,
    studentCapacity: university.studentCapacity,
    languageRequirements: university.languageRequirements.map(({ languageTestType, minScore }) => ({
      languageTestType,
      minScore,
    })),
  };
}

const UniversityListPage = async ({ params }: PageProps) => {
  const { homeUniversity } = await params;

  // 유효한 슬러그인지 확인
  if (!HOME_UNIVERSITY_SLUGS.includes(homeUniversity as HomeUniversitySlug)) {
    notFound();
  }

  const homeUniversitySlug = homeUniversity as HomeUniversitySlug;
  const universityInfo = getHomeUniversityBySlug(homeUniversitySlug);

  if (!universityInfo) {
    notFound();
  }

  const universities = await getAllUniversitiesSafe({
    homeUniversityId: universityInfo.homeUniversityId,
  });

  return (
    <>
      <TopDetailNavigation title={`${universityInfo.shortName} 파견학교`} backHref="/university" />
      {universities === null ? (
        // 서버에서 목록을 못 가져온 경우, 빈 목록을 정적으로 굳히지 않고 브라우저에서 다시 조회한다.
        <UniversityListCsrFallback
          homeUniversityId={universityInfo.homeUniversityId}
          homeUniversitySlug={homeUniversitySlug}
        />
      ) : (
        <UniversityListContent
          universities={universities.map(toListRow)}
          homeUniversitySlug={homeUniversitySlug}
          title={`${universityInfo.shortName} 파견학교`}
        />
      )}
    </>
  );
};

export default UniversityListPage;
