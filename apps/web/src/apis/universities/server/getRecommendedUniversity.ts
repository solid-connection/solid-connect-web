import type { ListUniversity } from "@/types/university";
import serverFetch from "@/utils/serverFetchUtil";
import { hasUniversityPhoto } from "../hasUniversityPhoto";

type GetRecommendedUniversityResponse = { recommendedUniversities: ListUniversity[] };

const getRecommendedUniversity = async () => {
  const endpoint = "/univ-apply-infos/recommend";

  const res = await serverFetch<GetRecommendedUniversityResponse>(endpoint);

  if (!res.ok) return res;

  return {
    ...res,
    data: {
      ...res.data,
      recommendedUniversities: res.data.recommendedUniversities.filter((school) =>
        hasUniversityPhoto(school.backgroundImageUrl),
      ),
    },
  };
};

export default getRecommendedUniversity;
