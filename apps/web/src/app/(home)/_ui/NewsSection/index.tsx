import Link from "next/link";
import Image from "@/components/ui/FallbackImage";
import { IconLoveLetter } from "@/public/svgs/home";
import type { News } from "@/types/news";

export type NewsSectionProps = {
  newsList: News[];
};

const NewsSection = ({ newsList }: NewsSectionProps) => (
  <section aria-labelledby="home-news" className="mt-6 px-5">
    <h2 id="home-news" className="mb-2.5 flex items-center gap-1.5 font-serif text-k-700 typo-sb-7">
      솔커에서 맛보는 소식
      <IconLoveLetter />
    </h2>
    {newsList.length === 0 && <p className="text-k-500 typo-regular-4">등록된 소식이 없어요.</p>}
    <div className="flex flex-col gap-4">
      {newsList.map((news) => (
        <Link key={news.id} target="_blank" href={news.url} rel="noreferrer" className="flex items-start gap-4">
          <Image
            loading="lazy"
            className="h-24 w-44 max-w-[50%] shrink-0 rounded-xl object-cover"
            src={news.imageUrl}
            cdnHostType="default"
            alt=""
            width={176}
            height={96}
          />
          <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <h3 className="text-k-700 typo-sb-9">{news.title}</h3>
            <p className="mt-0.5 font-serif text-k-500 typo-regular-4">{news.description}</p>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

export default NewsSection;
