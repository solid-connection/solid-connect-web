import Link from "next/link";
import Image from "@/components/ui/FallbackImage";
import { IconLoveLetter } from "@/public/svgs/home";
import type { News } from "@/types/news";

export type NewsSectionProps = {
  newsList: News[];
};

const NewsSection = ({ newsList }: NewsSectionProps) => (
  <section aria-labelledby="home-news" className="mt-6 px-5 md:mt-0 md:px-0 md:pb-8">
    <h2
      id="home-news"
      className="mb-2.5 flex items-center gap-1.5 font-serif text-k-700 typo-sb-7 md:mb-4 md:gap-2 md:text-k-900 md:typo-bold-4"
    >
      솔커에서 맛보는 소식
      <IconLoveLetter />
    </h2>
    {newsList.length === 0 && (
      <p className="text-k-500 typo-regular-4 md:py-6 md:text-k-600 md:typo-regular-2">등록된 소식이 없어요.</p>
    )}
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {newsList.map((news) => (
        <Link
          key={news.id}
          target="_blank"
          href={news.url}
          rel="noreferrer"
          className="flex min-w-0 items-start gap-4 md:block md:overflow-hidden md:rounded-lg md:border md:border-k-100 md:bg-white md:transition-colors md:hover:border-k-300 md:focus-visible:outline-primary"
        >
          <Image
            loading="lazy"
            className="h-24 w-44 max-w-[50%] shrink-0 rounded-xl object-cover md:h-36 md:w-full md:max-w-none md:rounded-none"
            src={news.imageUrl}
            cdnHostType="default"
            alt=""
            sizes="(max-width: 767px) 45vw, (max-width: 1535px) 50vw, 33vw"
            width={480}
            height={260}
          />
          <div className="min-w-0 flex-1 [overflow-wrap:anywhere] md:p-4">
            <h3 className="text-k-700 typo-sb-9 md:line-clamp-2 md:text-k-900 md:typo-bold-5">{news.title}</h3>
            <p className="mt-0.5 font-serif text-k-500 typo-regular-4 md:mt-2 md:line-clamp-2 md:typo-medium-4">
              {news.description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

export default NewsSection;
