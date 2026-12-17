// src/components/services/fdi/Intro.tsx
"use client";
import React from "react";
import { motion } from "framer-motion";
import Deliverables from "./Deliverables";

interface Step {
  id: number;
  title: string;
  text: string;
  number: string;
}

const stepData: Step[] = [
  {
    id: 0,
    title: "Build the foundation",
    text: "Clean up the chart of accounts, map entities and sites to a common reporting structure, and connect the GL, payroll, CRM, and operating systems so plans and actuals come from the same source.",
    number: "1",
  },
  {
    id: 1,
    title: "Plan from the drivers",
    text: "Build driver-based budgets and rolling forecasts around the levers that move the business (volume, pricing, labor, productivity, mix), with scenarios that show what happens to EBITDA, cash, and covenants when those levers move.",
    number: "2",
  },
  {
    id: 2,
    title: "Run the monthly cycle",
    text: "Install a close-to-report cadence: budget vs. actual, forecast reforecasts, variance commentary, and KPI dashboards delivered to management, the sponsor, and lenders on a fixed calendar. We run it with your team, then hand it off.",
    number: "3",
  },
];

interface StepItemProps {
  title: string;
  text: string;
  number: string;
}

const StepItem: React.FC<StepItemProps> = ({ title, text, number }) => (
  <div className="flex flex-col items-start gap-1 py-4 px-6 md:px-8 md:gap-3">
    <div className="flex flex-row items-center gap-2">
      <h3 className="text-xl tracking-tight text-neutral-800 md:text-2xl font-gambetta">
        {number}. {title}
      </h3>
    </div>
    <p className="text-neutral-600 tracking-tight">{text}</p>
  </div>
);

const Intro: React.FC = () => (
  <section className="px-4 bg-[#F7F7F7] w-full md:px-[5%] pb-8 md:pb-12 pt-16 md:pt-20">
    <div className="flex items-start flex-col">
      <div className="flex items-center mb-4 justify-center gap-4">
        <div className="h-px bg-neutral-300 w-[30px]" />
        <span
          style={{ letterSpacing: "2px" }}
          className="uppercase text-gray-600 text-xs"
        >
          What is FDI?
        </span>
        <div className="h-px bg-neutral-300 w-[30px]" />
      </div>
      <h2 className="text-neutral-800 text-2xl md:text-3xl lg:text-4xl max-w-[28ch] font-gambetta text-center md:text-start tracking-tight">
        The FP&A function your hold period needs, built and run alongside your
        team
      </h2>
      <div className="flex flex-col gap-4 mt-6">
        <p className="tracking-tight md:max-w-[84ch] text-md md:text-lg text-start text-neutral-600">
          STOC Advisory&apos;s Finance & Data Intelligence (FDI) practice
          stands up and runs FP&A for private equity-backed and founder-led
          companies. We work alongside sponsors, CFOs, and controllers to build
          the budget, forecast, and reporting cadence a growing company needs,
          tie operating drivers to EBITDA and cash, and give leadership and the
          board numbers they can act on. Clients get one version of the numbers,
          a repeatable monthly cycle, and a finance team that is ahead of the
          business, not reconciling it after the fact.
        </p>
      </div>
    </div>

    <div className="flex flex-col h-full mt-6 md:mt-10 md:flex-row">
      <div className="flex bg-[#F7F7F7] md:px-4 lg:px-8 py-12 items-start md:w-[35vw] rounded-xl flex-col gap-3 md:gap-4">
        <h3 className="text-neutral-800 text-2xl md:text-3xl lg:text-4xl font-gambetta leading-tight tracking-tight">
          Our Approach
        </h3>
        <motion.div
          className="h-[1px] bg-neutral-200 w-full flex flex-col"
          initial={{ width: 0 }}
          whileInView={{ width: "100%" }}
          transition={{ duration: 1, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.3 }}
        />
        <div className="bg-[#FCFCFC] mt-4 md:mt-6 py-6 rounded-lg">
          {stepData.map(({ id, title, text, number }) => (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: id * 0.1 }}
              viewport={{ once: true, amount: 0.1 }}
            >
              <StepItem title={title} text={text} number={number} />
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: "easeOut",
              delay: stepData.length * 0.1,
            }}
            viewport={{ once: true, amount: 0.1 }}
            className="bg-[#041E40] mt-4 mx-4 px-6 py-6 md:px-8 rounded-md"
          >
            <p className="tracking-tight text-md md:text-lg text-start text-neutral-100">
              Let&apos;s build a finance function that sees around corners.
              Reach out to schedule a discovery session with our FDI team.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="flex md:w-[65vw] relative">
        <Deliverables />
      </div>
    </div>
  </section>
);

export default Intro;
