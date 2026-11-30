import type { FC, SVGProps } from "react";
import { toast } from "react-hot-toast";

import { IconToastCap, IconToastLike, IconToastLink, IconToastLogo, IconToastUniv } from "@/public/svgs/toast";

export type ToastIconKey = "like" | "link" | "univ" | "cap" | "logo";

const ICONS: Record<ToastIconKey, FC<SVGProps<SVGSVGElement>>> = {
  like: IconToastLike,
  link: IconToastLink,
  univ: IconToastUniv,
  cap: IconToastCap,
  logo: IconToastLogo,
};

const TOAST_DURATION = 3000;
const TOAST_COOLDOWN = 3500;
const activeToastKeys = new Set<string>();

export type ShowIconToastOptions = {
  /** 동일한 아이콘+메시지 토스트를 TOAST_COOLDOWN 동안 억제할지 여부 (기본 true) */
  dedupe?: boolean;
};

export const showIconToast = (icon: ToastIconKey, message: string, options?: ShowIconToastOptions) => {
  const Icon = ICONS[icon];
  const key = `${icon}:${message}`;
  const dedupe = options?.dedupe ?? true;

  if (dedupe) {
    if (activeToastKeys.has(key)) return;
    activeToastKeys.add(key);
  }

  toast.custom(
    () => (
      <div
        style={{ pointerEvents: "none" }}
        className="animate-fadeIn flex min-h-[62px] w-full max-w-[350px] items-center justify-center gap-2.5 rounded-[12px] bg-white px-5 py-4 shadow-magic-toast"
      >
        <Icon className="flex-shrink-0" />
        <span className="break-words bg-gradient-to-r from-primary to-sub-a bg-clip-text text-center font-serif text-[16px] font-semibold leading-[150%] text-transparent [-webkit-text-fill-color:transparent]">
          {message}
        </span>
      </div>
    ),
    { duration: TOAST_DURATION },
  );

  if (dedupe) {
    setTimeout(() => activeToastKeys.delete(key), TOAST_COOLDOWN);
  }
};
