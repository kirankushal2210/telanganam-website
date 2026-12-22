"use client";

import React, { useState } from "react";
import { RotateCcw, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { LedgerButton } from "@/components/admin/LedgerPrimitives";
import { useAdminStore } from "@/context/AdminStoreContext";
import type { AdminRole } from "@/lib/admin-mock";

export function SettingsManager() {
  const { team, toggleTeamMember, inviteTeamMember, resetDemoData } = useAdminStore();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("OPS");

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Enter both name and email.");
      return;
    }
    inviteTeamMember({
      id: `tm-${Date.now().toString(36)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      active: true,
      lastActiveAt: new Date().toISOString(),
    });
    setInviteOpen(false);
    setName("");
    setEmail("");
    setRole("OPS");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Team roster, access roles, and local demo ledger controls"
        actions={
          <>
            <LedgerButton variant="outline" size="md" onClick={resetDemoData}>
              <RotateCcw className="size-3.5" />
              Reset demo data
            </LedgerButton>
            <LedgerButton variant="primary" size="md" onClick={() => setInviteOpen(true)}>
              <UserPlus className="size-3.5" />
              Invite Admin
            </LedgerButton>
          </>
        }
      />

      <section className="ledger-panel overflow-hidden">
        <div className="border-b border-[#E6E2D8] px-5 py-3.5">
          <h2 className="text-[13px] font-semibold text-[#141311]">Admin Team</h2>
          <p className="mt-0.5 text-xs text-[#6B665E]">
            OWNER has full access · OPS manages catalog &amp; fulfillment · SUPPORT handles lookups.
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="px-5 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Name</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Email</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Role</TableHead>
              <TableHead className="px-5 text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {team.map((member) => (
              <TableRow key={member.id} className="ledger-row">
                <TableCell className="px-5 py-3 text-[13px] font-medium text-[#141311]">
                  {member.name}
                </TableCell>
                <TableCell className="ledger-mono py-3 text-xs text-[#5B554D]">{member.email}</TableCell>
                <TableCell className="py-3">
                  <StatusBadge status={member.role} />
                </TableCell>
                <TableCell className="px-5 py-3 text-right">
                  <Switch
                    checked={member.active}
                    onCheckedChange={(checked) => toggleTeamMember(member.id, checked)}
                    disabled={member.role === "OWNER"}
                    aria-label={`Toggle ${member.name}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="admin-theme border-[#E6E2D8] bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="ledger-serif text-base font-semibold text-[#141311]">
              Invite Admin
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B665E]">
              Adds a team member to the local ledger roster.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="inv-name" className="text-xs font-medium text-[#3A3631]">Full Name</Label>
              <Input
                id="inv-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ravi Kumar"
                className="h-9 border-[#E6E2D8] bg-white text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-email" className="text-xs font-medium text-[#3A3631]">Email</Label>
              <Input
                id="inv-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ravi@telangaanam.in"
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#3A3631]">Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as AdminRole)}>
                <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OWNER">OWNER — Full access</SelectItem>
                  <SelectItem value="OPS">OPS — Catalog, orders &amp; bookings</SelectItem>
                  <SelectItem value="SUPPORT">SUPPORT — Orders &amp; customer lookup</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <LedgerButton variant="outline" onClick={() => setInviteOpen(false)}>Cancel</LedgerButton>
              <LedgerButton variant="primary" type="submit">Send invite</LedgerButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
