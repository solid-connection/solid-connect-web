import { UniversityCardContent } from "@solid-connect/ui/university-card-content";
import Link from "next/link";
import Image from "@/components/ui/FallbackImage";
import { getHomeUniversitySlugByName } from "@/constants/university";
import type { UniversityListRow } from "@/types/university";
import { normalizeImageUrlToUploadCdn } from "@/utils/cdnUrl";
import shortenLanguageTestName from "@/utils/universityUtils";

type UniversityCardProps = {
  university: UniversityListRow;
  showCapacity?: boolean;
  linkPrefix?: string;
};

const UniversityCard = ({ university, showCapacity = true, linkPrefix = "/university" }: UniversityCardProps) => {
  const convertedKoreanName = university.koreanName;
  const capacityLabel =
    university.studentCapacity === null || university.studentCapacity === undefined
      ? "모집 인원 미정"
      : `모집 ${university.studentCapacity}명`;

  const mappedHomeUniversitySlug = getHomeUniversitySlugByName(university.homeUniversityName);
  const hasExplicitPrefix = linkPrefix !== "/university";
  const universityDetailHref = mappedHomeUniversitySlug
    ? `/university/${mappedHomeUniversitySlug}/${university.id}`
    : hasExplicitPrefix
      ? `${linkPrefix}/${university.id}`
      : "/university";

  return (
    <Link
      prefetch={false}
      className="block"
      href={universityDetailHref}
      aria-labelledby={`university-name-${university.id}`}
    >
      <UniversityCardContent
        variant="catalog"
        title={convertedKoreanName}
        titleId={`university-name-${university.id}`}
        location={`${university.country} | ${university.region}`}
        capacity={showCapacity ? capacityLabel : undefined}
        requirements={university.languageRequirements
          .slice(0, 3)
          .map(
            ({ languageTestType, minScore }) =>
              `${shortenLanguageTestName(languageTestType) ?? languageTestType} ${minScore}`,
          )}
        logo={
          <Image
            className="h-14 w-14 rounded-full object-cover md:h-16 md:w-16"
            src={normalizeImageUrlToUploadCdn(university.logoImageUrl)}
            width={56}
            height={56}
            alt="대학 이미지"
            fallbackSrc="/svgs/placeholders/university-logo-placeholder.svg"
          />
        }
      />
    </Link>
  );
};

export default UniversityCard;
