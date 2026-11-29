interface EmptyCardProps {
  message?: string;
}
const EmptyCard = ({ message = "존재하지 않습니다" }: EmptyCardProps) => {
  return (
    <div className="flex h-full w-full flex-shrink-0 items-center justify-center gap-[10px] rounded-lg bg-white px-4 py-[14px] shadow-sdwB">
      <p className="text-ellipsis text-k-600 typo-regular-2">{message}</p>
    </div>
  );
};
export { EmptyCard };
