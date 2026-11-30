import { BlockButton } from "@solid-connect/ui/block-button";

type ApplicationBottomActionBarProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

const ApplicationBottomActionBarBase = ({
  label,
  onClick,
  isDesktop,
  disabled = false,
}: ApplicationBottomActionBarProps & { isDesktop: boolean }) => {
  if (isDesktop) {
    return (
      <div className="mt-8">
        <BlockButton onClick={onClick} disabled={disabled}>
          {label}
        </BlockButton>
      </div>
    );
  }

  return (
    <div className="fixed bottom-[78px] left-1/2 w-full max-w-app -translate-x-1/2 px-5 md:bottom-0 md:left-[88px] md:w-[calc(100%-88px)] md:max-w-none md:translate-x-0 md:bg-white md:px-0">
      <div className="md:mb-[37px] md:px-5">
        <BlockButton onClick={onClick} disabled={disabled}>
          {label}
        </BlockButton>
      </div>
    </div>
  );
};

export const DesktopApplicationBottomActionBar = (props: ApplicationBottomActionBarProps) => (
  <ApplicationBottomActionBarBase {...props} isDesktop />
);

export const MobileApplicationBottomActionBar = (props: ApplicationBottomActionBarProps) => (
  <ApplicationBottomActionBarBase {...props} isDesktop={false} />
);

export default MobileApplicationBottomActionBar;
