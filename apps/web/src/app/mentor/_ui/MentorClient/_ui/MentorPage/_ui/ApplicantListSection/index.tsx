import { EmptyCard } from "@solid-connect/ui/empty-card";
import { useGetMentoringList } from "@/apis/mentor";
import MentorExpandChatCard from "@/components/mentor/MentorExpandChatCard";
import useInfinityScroll from "@/utils/useInfinityScroll";
import { MentorApplicantListSkeleton } from "../../../../../MentorPageSkeleton";

const ApplicantListSection = () => {
  const { data: mentoringApplicantList = [], fetchNextPage, hasNextPage, isPending } = useGetMentoringList({ size: 6 });
  const { lastElementRef } = useInfinityScroll({ fetchNextPage, hasNextPage });

  return (
    <>
      {isPending ? (
        <MentorApplicantListSkeleton />
      ) : mentoringApplicantList.length === 0 ? (
        <EmptyCard message={"나와 매칭된 멘토입니다"} />
      ) : (
        mentoringApplicantList.map((mentor, index) => (
          <MentorExpandChatCard
            lastElementRef={index === mentoringApplicantList.length - 1 ? lastElementRef : undefined}
            key={mentor.mentoringId}
            message="님이 멘티 신청을 보냈어요."
            {...mentor}
          />
        ))
      )}
    </>
  );
};

export default ApplicantListSection;
