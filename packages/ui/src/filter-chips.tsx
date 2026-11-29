import clsx from "clsx";
import type { Dispatch, SetStateAction } from "react";

type FilterChipsProps = {
  choices: string[];
  choice: string | null;
  setChoice: Dispatch<SetStateAction<string | null>>;
  style?: React.CSSProperties;
  color?: {
    activeBtn?: string;
    deactiveBtn?: string;
    activeBtnFont?: string;
    deactiveBtnFont?: string;
    background?: string;
  };
};

const FilterChips = ({ choices, choice, setChoice, style, color }: FilterChipsProps) => {
  const defaultColor = {
    activeBtn: "bg-primary",
    deactiveBtn: "bg-k-50",
    activeBtnFont: "text-white",
    deactiveBtnFont: "text-k-300",
    background: "bg-white", // background-1 색상값 직접 사용
  };

  const resultColor = { ...defaultColor, ...color };

  const handleButtonClick = (c: string) => {
    // 이미 선택된 버튼을 다시 클릭할 경우 선택 취소
    if (c === choice) {
      setChoice(null);
    } else {
      setChoice(c);
    }
  };

  return (
    <div
      className={clsx("flex flex-row gap-2 overflow-x-auto whitespace-nowrap", resultColor.background)}
      style={{ ...style }}
    >
      {choices.map((c) => {
        const isActive = c === choice;
        return (
          <button
            key={c}
            aria-pressed={isActive}
            className={clsx(
              "rounded-full px-3 py-1 leading-5 transition-all duration-200 ease-in-out",
              isActive ? `${resultColor.activeBtn}` : `${resultColor.deactiveBtn}`,
            )}
            onClick={() => handleButtonClick(c)}
            type="button"
          >
            <span
              className={clsx(
                "font-serif typo-medium-2",
                isActive ? `${resultColor.activeBtnFont}` : `${resultColor.deactiveBtnFont}`,
              )}
            >
              {c}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export { FilterChips };
