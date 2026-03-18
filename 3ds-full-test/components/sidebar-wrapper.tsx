"use client";

import dynamic from "next/dynamic";

const AppSidebarComponent = dynamic(
  () => import("@/components/app-sidebar").then((mod) => mod.AppSidebar),
  { ssr: false },
);

export function SidebarWrapper() {
  return <AppSidebarComponent />;
}
