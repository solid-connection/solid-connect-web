"use client";

import { BlockButton } from "@solid-connect/ui/block-button";
import clsx from "clsx";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { mentorRegionList } from "@/constants/regions";
import { COUNTRY_CODE_MAP } from "@/constants/university";
import type { CountryCode } from "@/types/university";
import type { MentorApplicationFormInputData } from "../../_lib/schema";

type InterestCountriesScreenProps = {
  onNext: () => void;
};

type InterestCountriesScreenBaseProps = InterestCountriesScreenProps & {
  isDesktop: boolean;
};

const countryCodeByName = Object.fromEntries(
  Object.entries(COUNTRY_CODE_MAP).map(([code, countryName]) => [countryName, code]),
) as Record<string, CountryCode>;

const InterestCountriesScreenBase = ({ onNext, isDesktop }: InterestCountriesScreenBaseProps) => {
  const {
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext<MentorApplicationFormInputData>();

  const [selectedRegion, setSelectedRegion] = useState<string>("미주권");
  const selectedCountryCode = watch("country");

  const selectedCountryName = selectedCountryCode ? COUNTRY_CODE_MAP[selectedCountryCode] : "";

  const handleNext = async () => {
    const isValid = await trigger("country");
    if (isValid) {
      onNext();
    }
  };

  const selectCountry = (country: string) => {
    const countryCode = countryCodeByName[country];
    if (!countryCode) return;

    setValue("country", countryCode, { shouldValidate: true });
    setValue("universityId", 0);
    setValue("term", "");
  };

  const currentRegion = mentorRegionList.find((r) => r.name === selectedRegion);
  const currentCountries = currentRegion?.countries.filter((country) => countryCodeByName[country]) ?? [];

  return (
    <div className={clsx({ "pb-28": !isDesktop })}>
      <div className={clsx({ "px-5": !isDesktop })}>
        <div className={clsx({ "mt-5": !isDesktop })}>
          <span className="text-k-900 typo-bold-1">
            나의
            <span className="text-primary"> 수학 국가</span>를
            <br />
            선택해주세요.
          </span>
        </div>

        {/* Selected Country Tag */}
        {selectedCountryName && (
          <div className={clsx("mt-5 grid gap-3", isDesktop ? "grid-cols-5" : "grid-cols-3")}>
            <button
              className="relative h-10 rounded bg-primary-100 text-center text-k-800 typo-medium-2"
              onClick={() => {
                setValue("country", "" as CountryCode, { shouldValidate: true });
                setValue("universityId", 0);
                setValue("term", "");
              }}
              type="button"
            >
              {selectedCountryName}
              <span className="absolute right-0 top-0 p-1 leading-none">✕</span>
            </button>
          </div>
        )}

        {/* Error Message */}
        {errors.country && <p className="mt-2 text-red-500 typo-regular-2">{errors.country.message}</p>}

        {/* Region Tabs - Large Icon Buttons */}
        <div className={clsx("mt-10 grid gap-4", isDesktop ? "grid-cols-5" : "grid-cols-3")}>
          {mentorRegionList.map((region) => (
            <button
              key={region.name}
              type="button"
              onClick={() => setSelectedRegion(region.name)}
              className={clsx(
                "flex h-20 flex-col items-center justify-center gap-2 rounded-xl border-2 transition-all",
                {
                  "bg-primary-50 border-primary": selectedRegion === region.name,
                  "border-k-100 bg-white": selectedRegion !== region.name,
                },
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center">{region.icon}</div>
              <span
                className={clsx("text-center typo-sb-9", {
                  "text-primary": selectedRegion === region.name,
                  "text-k-700": selectedRegion !== region.name,
                })}
              >
                {region.name}
              </span>
            </button>
          ))}
        </div>

        {/* Country Buttons - Only show current region's countries */}
        <div className={clsx("mt-8 grid gap-3", isDesktop ? "grid-cols-5" : "grid-cols-3")}>
          {currentCountries.map((country) => (
            <button
              key={country}
              className={clsx("h-10 rounded border-none transition-colors typo-medium-2", {
                "bg-k-50 text-k-600 hover:bg-k-100": selectedCountryName !== country,
                "bg-primary-100 text-k-800": selectedCountryName === country,
              })}
              onClick={() => selectCountry(country)}
              type="button"
            >
              {country}
            </button>
          ))}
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
          <BlockButton className="mb-[29px]" disabled={!selectedCountryCode} onClick={handleNext}>
            다음
          </BlockButton>
        </div>
      </div>
    </div>
  );
};

export const DesktopInterestCountriesScreen = (props: InterestCountriesScreenProps) => (
  <InterestCountriesScreenBase {...props} isDesktop />
);

export const MobileInterestCountriesScreen = (props: InterestCountriesScreenProps) => (
  <InterestCountriesScreenBase {...props} isDesktop={false} />
);

export default MobileInterestCountriesScreen;
