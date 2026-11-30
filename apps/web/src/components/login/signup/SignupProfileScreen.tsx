"use client";

import { BlockButton } from "@solid-connect/ui/block-button";
import { FormInput } from "@solid-connect/ui/form-input";
import { type Dispatch, type SetStateAction, useRef, useState } from "react";
import { showIconToast } from "@/lib/toast/showIconToast";
import { IconSignupProfileImage } from "@/public/svgs/auth";

type SignupProfileScreenProps = {
  toNextStage: () => void;
  nickname: string;
  setNickname: Dispatch<SetStateAction<string>>;
  defaultProfileImageUrl: string;
  profileImageFile: File | null;
  setProfileImageFile: Dispatch<SetStateAction<File | null>>;
};

const SignupProfileScreenBase = ({
  toNextStage,
  nickname,
  setNickname,
  defaultProfileImageUrl,
  profileImageFile,
  setProfileImageFile,
  isDesktop,
}: SignupProfileScreenProps & { isDesktop: boolean }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedProfileImageFileView, setUploadedProfileImageFileView] = useState<string | null>(null);

  const submit = () => {
    if (!nickname) {
      showIconToast("logo", "닉네임을 입력해주세요.");
      return;
    }
    toNextStage();
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setProfileImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedProfileImageFileView(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const getImage = () => {
    if (uploadedProfileImageFileView) {
      return (
        <img src={uploadedProfileImageFileView} alt="프로필 이미지" className="h-[120px] w-[120px] rounded-full" />
      );
    }
    if (defaultProfileImageUrl) {
      return <img src={defaultProfileImageUrl} alt="프로필 이미지" className="h-[120px] w-[120px] rounded-full" />;
    }
    return <IconSignupProfileImage />;
  };

  return (
    <div>
      <div className={isDesktop ? "" : "px-5"}>
        <div className={isDesktop ? "" : "mt-5"}>
          <span className="text-k-900 typo-bold-1">
            닉네임을
            <br />
            등록해주세요.
          </span>
        </div>

        <div className="mt-[30px]">
          <div className="flex justify-center">
            <div className="cursor-pointer" onClick={handleImageClick}>
              {getImage()}
            </div>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleImageUpload}
            />
          </div>

          <div className="mt-[30px]">
            <label htmlFor="nickname" className="mb-1 text-k-900 typo-sb-7">
              닉네임
            </label>
            <FormInput
              id="nickname"
              variant="gray"
              type="text"
              placeholder="닉네임을 입력해주세요"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
            {/* TODO: 닉네임 검증 실시간 보여주기 추가 */}
          </div>
        </div>
      </div>

      <div className={isDesktop ? "mt-8" : "mt-10 px-5 pb-7"}>
        <BlockButton disabled={!nickname} onClick={submit}>
          가입 완료
        </BlockButton>
      </div>
    </div>
  );
};

export const DesktopSignupProfileScreen = (props: SignupProfileScreenProps) => (
  <SignupProfileScreenBase {...props} isDesktop />
);

export const MobileSignupProfileScreen = (props: SignupProfileScreenProps) => (
  <SignupProfileScreenBase {...props} isDesktop={false} />
);

export default MobileSignupProfileScreen;
