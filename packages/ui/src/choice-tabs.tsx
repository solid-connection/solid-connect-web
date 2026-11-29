type ChoiceTabsProps<T extends string> = {
  choices: readonly T[];
  choice: T;
  setChoice: (choice: T) => void;
  color?: {
    activeBtn?: string;
    deactiveBtn?: string;
    activeBtnFont?: string;
    deactiveBtnFont?: string;
  };
};

const ChoiceTabs = <const T extends string>({ choices, choice, setChoice, color }: ChoiceTabsProps<T>) => {
  return (
    <div className="flex h-9 w-full cursor-pointer flex-row typo-medium-2">
      {choices.map((c) => (
        <button
          key={c}
          aria-pressed={choice === c}
          style={{ color: choice === c ? color?.activeBtnFont : color?.deactiveBtnFont }}
          className={`flex w-full items-center justify-center bg-white ${choice === c ? "border-b-2 border-primary" : ""} ${choice === c ? "text-black" : "text-gray-200"}`}
          onClick={() => setChoice(c)}
          type="button"
        >
          <div>{c}</div>
        </button>
      ))}
    </div>
  );
};

export { ChoiceTabs };
