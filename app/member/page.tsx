import type { Metadata } from "next";
import { MemberPage } from "@/components/member-page";

export const metadata: Metadata = {
  title: "Member Runners Velocity - Running Velocity",
};

export default function MemberRoute() {
  return (
    <div className="container simple-page">
      <MemberPage />
    </div>
  );
}
