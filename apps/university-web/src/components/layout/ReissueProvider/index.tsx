"use client";

import { watchAccountChanges } from "@solid-connect/auth/store";

import { type ReactNode, useEffect } from "react";
import { initializeSession } from "@/utils/axiosInstance";

export default function ReissueProvider({ children }: { children: ReactNode }) {
  useEffect(watchAccountChanges, []);
  useEffect(function restoreSession() {
    void initializeSession();
  }, []);
  return children;
}
