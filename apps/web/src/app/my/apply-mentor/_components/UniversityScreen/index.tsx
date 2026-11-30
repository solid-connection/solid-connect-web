"use client";

import { BlockButton } from "@solid-connect/ui/block-button";
import clsx from "clsx";
import { useMemo, useRef } from "react";
import { useFormContext } from "react-hook-form";
import type { z } from "zod";
import { useUniversitySearch } from "@/apis/universities";
import { COUNTRY_CODE_MAP } from "@/constants/university";
import { showIconToast } from "@/lib/toast/showIconToast";
import type { mentorApplicationSchema } from "../../_lib/schema";

type FormValues = z.input<typeof mentorApplicationSchema>;

type UniversityScreenProps = {
  isSubmitting: boolean;
  onNext: () => void;
};

type UniversityScreenBaseProps = UniversityScreenProps & {
  isDesktop: boolean;
};

const UniversityScreenBase = ({ isSubmitting, onNext, isDesktop }: UniversityScreenBaseProps) => {
  const {
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext<FormValues>();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const countryCode = watch("country");
  const universityId = watch("universityId");
  const term = watch("term");
  const verificationFile = watch("verificationFile");
  const selectedCountryName = countryCode ? COUNTRY_CODE_MAP[countryCode] : "";

  // 모든 대학 목록 가져오기
  const { data: allUniversities = [], isLoading } = useUniversitySearch("");

  // 선택된 국가에 따라 대학 목록 필터링
  const filteredUniversities = useMemo(() => {
    if (!selectedCountryName || !allUniversities) return [];
    return allUniversities.filter((uni) => uni.country === selectedCountryName);
  }, [selectedCountryName, allUniversities]);

  const handleUniversityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextUniversityId = Number(e.target.value);

    if (!nextUniversityId) {
      setValue("universityId", 0, { shouldValidate: true });
      setValue("term", "", { shouldValidate: true });
      return;
    }

    const selectedUniversity = filteredUniversities.find((university) => university.id === nextUniversityId);
    setValue("universityId", nextUniversityId, { shouldValidate: true });
    setValue("term", selectedUniversity?.term ?? "", { shouldValidate: true });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 형식 체크 (png, jpg, pdf)
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setValue("verificationFile", null);
      showIconToast("logo", "파일 형식은 png, jpg, pdf만 허용됩니다.");
      return;
    }

    // 파일 크기 체크 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setValue("verificationFile", null);
      showIconToast("logo", "파일 크기는 10MB 이하여야 합니다.");
      return;
    }

    setValue("verificationFile", file);
  };

  const handleRemoveFile = () => {
    setValue("verificationFile", null as File | null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleNext = async () => {
    const isValid = await trigger(["universityId", "term", "verificationFile"]);
    if (isValid) {
      onNext();
    }
  };

  return (
    <div className={clsx({ "pb-28": !isDesktop })}>
      <div className={clsx({ "px-5": !isDesktop })}>
        <div className={clsx({ "mt-5": !isDesktop })}>
          <span className="text-k-900 typo-bold-1">
            나의
            <span className="text-primary"> 수학 학교</span>를
            <br />
            선택해주세요
          </span>
        </div>

        <div className={clsx("mt-10 grid gap-5", isDesktop ? "grid-cols-2" : "grid-cols-1")}>
          {/* 선택한 국가 */}
          <div className={clsx("flex flex-col gap-2", isDesktop && "col-span-2")}>
            <label className="text-k-900 typo-sb-9">국가</label>
            <div className="flex h-12 items-center rounded-lg border border-k-200 bg-k-50 px-4 text-accent-custom-indigo typo-regular-2">
              {selectedCountryName || "이전 단계에서 국가를 선택해주세요"}
            </div>
          </div>

          {/* 학교 선택 */}
          <div className={clsx("flex flex-col gap-2", isDesktop && "col-span-2")}>
            <label className="text-k-900 typo-sb-9">학교</label>
            {isLoading ? (
              <div className="flex h-12 items-center justify-center rounded-lg border border-k-200 bg-k-50 px-4 text-k-400 typo-regular-2">
                학교 목록을 불러오는 중...
              </div>
            ) : (
              <select
                value={universityId || ""}
                onChange={handleUniversityChange}
                disabled={!selectedCountryName || filteredUniversities.length === 0}
                className={clsx(
                  "h-12 rounded-lg border border-k-200 bg-k-50 px-4 typo-regular-2 focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 [&>option:checked]:text-primary",
                  universityId > 0 && "text-accent-custom-indigo",
                )}
              >
                <option value="" className="text-k-400">
                  {!selectedCountryName
                    ? "먼저 국가를 선택해주세요"
                    : filteredUniversities.length === 0
                      ? "해당 국가에 등록된 학교가 없습니다"
                      : "학교를 선택해주세요"}
                </option>
                {filteredUniversities.map((university) => (
                  <option key={university.id} value={university.id} className="text-primary">
                    {university.koreanName} ({university.term})
                  </option>
                ))}
              </select>
            )}
            {errors.universityId && <p className="text-red-500 typo-regular-2">{errors.universityId.message}</p>}
            {errors.term && <p className="text-red-500 typo-regular-2">{errors.term.message}</p>}
          </div>

          {/* 증명서 첨부 */}
          <div className="flex flex-col gap-2">
            <label className="text-k-900 typo-sb-9">증명서 첨부</label>
            <div className="rounded-lg border border-k-200 bg-k-50 p-4">
              {verificationFile ? (
                <div className="flex items-center justify-between">
                  <span className="text-primary typo-regular-2">{verificationFile.name}</span>
                  <button onClick={handleRemoveFile} type="button" className="text-k-400 hover:text-k-600">
                    <span className="typo-sb-5">✕</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                  className="w-full text-left text-k-400 typo-regular-2"
                >
                  파일을 선택해주세요
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
              />
            </div>
            {errors.verificationFile && (
              <p className="text-red-500 typo-regular-2">{errors.verificationFile.message}</p>
            )}

            {/* 증명서 안내 */}
            <div className="mt-2 rounded-lg bg-k-50 p-4">
              <h4 className="mb-2 text-k-700 typo-sb-9">[증명서 예시]</h4>
              <ul className="list-inside list-disc space-y-1 text-k-500 typo-regular-5">
                <li>
                  합격증, 재학증명서 등 해당 해외 대학교에 재적 중인 사실을 증명할 수 있는 이미지나 서류를 첨부해
                  주세요.
                </li>
                <li>실명을 제외한 개인정보는 모두 가려주세요.</li>
                <li>업로드 가능한 파일 유형은 [png, jpg, pdf] 입니다.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div
        className={clsx(
          isDesktop
            ? "mt-10 w-full max-w-sm"
            : "fixed bottom-0 left-0 right-0 w-full bg-white pb-14 md:left-[88px] md:right-auto md:w-[calc(100%-88px)]",
        )}
      >
        <div className={clsx({ "mx-auto w-full max-w-app px-5 md:max-w-none": !isDesktop })}>
          <BlockButton
            className="mb-[29px]"
            disabled={isSubmitting || !selectedCountryName || !universityId || !term || !verificationFile}
            onClick={handleNext}
          >
            {isSubmitting ? "신청 중..." : "신청하기"}
          </BlockButton>
        </div>
      </div>
    </div>
  );
};

export const DesktopUniversityScreen = (props: UniversityScreenProps) => <UniversityScreenBase {...props} isDesktop />;

export const MobileUniversityScreen = (props: UniversityScreenProps) => (
  <UniversityScreenBase {...props} isDesktop={false} />
);

export default MobileUniversityScreen;
