"use client";
import { useEffect } from "react";
import { captureUtmFromUrl } from "@/utils/utm";

export default function CaptureUtm() {
  useEffect(() => {
    captureUtmFromUrl();
  }, []);
  return null;
}
