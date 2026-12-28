"use client";

import React, { useState } from "react";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AdminStoreProvider } from "@/context/AdminStoreContext";
import { StaffOrdersProvider } from "@/context/StaffOrdersContext";
import { AdminWorkspaceSidebar } from "@/app/admin/_components/AdminWorkspaceSidebar";
import { AdminWorkspaceHeader } from "@/app/admin/_components/AdminWorkspaceHeader";

export function AdminWorkspaceShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <StaffOrdersProvider>
        <AdminStoreProvider>
          <div className="admin-workspace fixed inset-0 z-40 flex overflow-hidden bg-[#F8F9FA] text-[#09090B]">
            <AdminWorkspaceSidebar
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((c) => !c)}
              mobileOpen={mobileOpen}
              onMobileOpenChange={setMobileOpen}
            />
            <TooltipProvider delayDuration={150}>
              <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
                <AdminWorkspaceHeader onOpenMobileNav={() => setMobileOpen(true)} />
                <div className="flex-1 overflow-y-auto">
                  <div className="flex min-h-full w-full flex-col px-4 py-3 sm:px-5 lg:h-full">
                    {children}
                  </div>
                </div>
              </div>
            </TooltipProvider>
            <Toaster
              theme="light"
              position="bottom-right"
              toastOptions={{
                className:
                  "admin-workspace border border-[#E4E4E7] bg-white text-[#09090B] shadow-md",
              }}
            />
          </div>
        </AdminStoreProvider>
        </StaffOrdersProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
