import Hero from "@/components/services/fdi/Hero";
import Intro from "@/components/services/fdi/Intro";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finance & Data Intelligence | STOC Advisory",
  description:
    "FP&A, forecasting, and performance reporting for sponsor-backed companies, from close through exit.",
};

const FinanceDataIntelligencePage = () => {
  return (
    <main>
      <Hero />
      <Intro />
    </main>
  );
};

export default FinanceDataIntelligencePage;
