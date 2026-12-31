/** E-invoicing setup: checklist, documents, FTA login, TrustBill keys, submit. */
import type { ProviderJob } from "@/hooks/resources/prod/Provider.r";
import React from "react";
import { ConnectionSection } from "./connectionSection";
import { CustomerFiles, MyFiles } from "./filesSection";
import { CustomerLogin } from "./loginSection";
import { WorkSection } from "./workSection";

export function EinvoiceWorkflow({ job }: { job: ProviderJob }) {
  const connected = !!(job.connections?.live || job.connections?.sandbox);
  const steps = [
    { label: "Mark the job as in progress", done: job.status !== "assigned" },
    { label: "Get the customer's legal documents and FTA (EmaraTax) login", done: job.customer_files.length > 0 && (!job.login.needed || job.login.given) },
    { label: `Onboard ${job.customer.legal_entity ?? "the company"} with TrustBill and connect it to this platform`, done: connected },
    { label: "Enter the live TrustBill keys below (sandbox keys too, if the customer wants to test)", done: job.live_connected },
    { label: "Submit the job for the customer's review", done: job.status === "submitted" || job.status === "completed" },
  ];
  return (
    <>
      <WorkSection job={job} steps={steps} />
      <CustomerFiles job={job} />
      <CustomerLogin job={job} />
      <ConnectionSection job={job} />
      <MyFiles job={job} blocked={connected ? null : "Save the TrustBill keys first: sandbox is enough to submit."} />
    </>
  );
}
