"use client";

import { BlockButton } from "@solid-connect/ui/block-button";
import clsx from "clsx";
import type { Dispatch, SetStateAction } from "react";
import { showIconToast } from "@/lib/toast/showIconToast";
import { IconPrepare1, IconPrepare2, IconPrepare3 } from "@/public/svgs/auth";
import { type PreparationStatus, PreparationStatusEnum } from "@/types/auth";

type SignupPrepareScreenProps = {
  preparation: PreparationStatus | null;
  setPreparation: Dispatch<SetStateAction<PreparationStatus | null>>;
  toNextStage: () => void;
};

const SignupPrepareScreenBase = ({
  preparation,
  setPreparation,
  toNextStage,
  isDesktop,
}: SignupPrepareScreenProps & { isDesktop: boolean }) => {
  const submit = () => {
    if (!preparation) {
      showIconToast("logo", "준비 단계를 선택해주세요.");
      return;
    }
    toNextStage();
  };

  return (
    <div>
      <div className={isDesktop ? "" : "px-5"}>
        <div className={isDesktop ? "" : "mt-5"}>
          <span className="text-k-900 typo-bold-1">
            현재 나의
            <span className="text-primary"> 준비 단계</span>를
            <br />
            선택해주세요.
          </span>
        </div>

        <div className="mt-10">
          <div className={isDesktop ? "grid gap-4" : "flex flex-col gap-5"}>
            <PrepareChoiceButton
              status={PreparationStatusEnum.CONSIDERING}
              description="교환학생 지원을 고민 중인가요?"
              name="예비 솔커"
              icon={<IconPrepare1 />}
              preparation={preparation}
              setPreparation={setPreparation}
            />

            <PrepareChoiceButton
              status={PreparationStatusEnum.PREPARING_FOR_DEPARTURE}
              description="출국을 앞두고 있거나 교환학생인가요?"
              name="일반 솔커"
              icon={<IconPrepare2 />}
              preparation={preparation}
              setPreparation={setPreparation}
            />

            <PrepareChoiceButton
              status={PreparationStatusEnum.STUDYING_ABROAD}
              description="솔커 멘토로 활동하길 희망하나요?"
              name="멘토 솔커"
              icon={<IconPrepare3 />}
              preparation={preparation}
              setPreparation={setPreparation}
            />
          </div>
        </div>
      </div>

      <div className={isDesktop ? "mt-8" : "mt-10 px-5 pb-7"}>
        <BlockButton disabled={!preparation} onClick={submit}>
          다음
        </BlockButton>
      </div>
    </div>
  );
};

type PrepareChoiceButtonProps = {
  status: PreparationStatusEnum;
  description: string;
  name: string;
  icon: React.ReactNode;
  preparation: PreparationStatus | null;
  setPreparation: Dispatch<SetStateAction<PreparationStatus | null>>;
};

const PrepareChoiceButton = ({
  status,
  description,
  name,
  icon,
  preparation,
  setPreparation,
}: PrepareChoiceButtonProps) => {
  return (
    <button
      className={clsx(
        "flex items-center gap-7 rounded-lg border px-6 py-5 text-left shadow-magic-signup-step focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        {
          "border-primary bg-primary-100": preparation === status,
          "border-white bg-white": preparation !== status,
        },
      )}
      onClick={() => setPreparation(status)}
      type="button"
    >
      <div className="flex w-16 shrink-0 justify-center">{icon}</div>
      <div className="flex min-w-0 flex-col items-start">
        <span className="text-k-500 typo-regular-4">{description}</span>
        <span className="text-k-800 typo-sb-4">{name}</span>
      </div>
    </button>
  );
};

export const DesktopSignupPrepareScreen = (props: SignupPrepareScreenProps) => (
  <SignupPrepareScreenBase {...props} isDesktop />
);

export const MobileSignupPrepareScreen = (props: SignupPrepareScreenProps) => (
  <SignupPrepareScreenBase {...props} isDesktop={false} />
);

export default MobileSignupPrepareScreen;
