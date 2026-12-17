// src/components/services/fdi/Deliverables.tsx
"use client";
import React from "react";
import { motion } from "framer-motion";

const data = [
  {
    id: 0,
    text: "1. Post-Close FP&A Stand-Up",
    description:
      "Finance function assessment within the first 100 days, reporting calendar and close-to-report timeline, planning model build, and the roles, tools, and processes needed to run FP&A in-house.",
  },
  {
    id: 1,
    text: "2. Budgeting, Forecasting & Scenario Planning",
    description:
      "Annual operating budgets, rolling 12 to 18 month forecasts, driver-based revenue, labor, and headcount models, and upside / downside scenarios that pressure-test the plan before the board does.",
  },
  {
    id: 2,
    text: "3. Cash Flow, Liquidity & Covenant Forecasting",
    description:
      "13-week cash flow forecasts, working capital planning, capex and debt service modeling, and forward-looking covenant compliance so there are no surprises at the quarterly test.",
  },
  {
    id: 3,
    text: "4. Management Reporting & Variance Analysis",
    description:
      "Monthly budget vs. actual and forecast vs. actual reporting, EBITDA and margin bridges, KPI trees that connect site and functional performance to the P&L, and plain-language variance commentary leadership can act on.",
  },
  {
    id: 4,
    text: "5. Platform & Add-On Integration",
    description:
      "Standardized chart of accounts and KPI definitions across acquired entities, consolidated reporting for buy-and-build platforms, synergy tracking against the deal model, and site-level benchmarking.",
  },
  {
    id: 5,
    text: "6. Board, Lender & Sponsor Reporting",
    description:
      "Automated, drillable board and lender packs with consistent metrics, performance against the underwriting case, and data-backed narratives for investment committees and operating partners.",
  },
  {
    id: 6,
    text: "7. Exit Readiness & Value Creation Tracking",
    description:
      "Historical KPI continuity and defensible adjusted EBITDA, attribution of operating improvements to value created, credible forward projections, and buyer-ready reporting that shows the business is scalable and repeatable.",
  },
];

const Deliverable = ({
  description,
  text,
}: {
  description: string;
  text: string;
}) => (
  <div
    className="
      group
      flex flex-col relative items-start py-4 px-6 md:px-8
      text-[#041E40]
      rounded-xl h-full
      transition-colors duration-300 ease-out
      hover:bg-[#FCFCFC]
    "
  >
    <div className="flex flex-col gap-1 md:gap-3 items-start">
      <h3 className="text-xl lg:text-2xl tracking-tight font-gambetta ">
        {text}
      </h3>
      <p className="text-neutral-600 tracking-tight">{description}</p>
    </div>
  </div>
);

const DeliverableGrid: React.FC = () => (
  <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
    {data.map((svc, idx) => (
      <motion.div
        key={svc.id}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.5,
          ease: "easeOut",
          delay: idx * 0.1,
        }}
        viewport={{ once: true, amount: 0.1 }}
      >
        <Deliverable description={svc.description} text={svc.text} />
      </motion.div>
    ))}
  </div>
);

const Deliverables: React.FC = () => (
  <section className="flex flex-col bg-[#F7F7F7] md:px-4 lg:px-8 py-12 gap-3 md:gap-4">
    <h3 className="text-neutral-800 text-2xl md:text-3xl lg:text-4xl font-gambetta text-start leading-tight tracking-tight">
      Core Deliverables
    </h3>

    <motion.div
      className="h-[1px] mb-4 bg-neutral-200 w-full my-1"
      initial={{ width: 0 }}
      whileInView={{ width: "100%" }}
      transition={{ duration: 1, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.3 }}
    />

    <DeliverableGrid />
  </section>
);

export default Deliverables;
