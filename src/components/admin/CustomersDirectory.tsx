"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/admin/PageHeader";
import { CopyButton } from "@/components/admin/CopyButton";
import { useAdminStore } from "@/context/AdminStoreContext";
import { formatINR } from "@/lib/admin-mock";

export function CustomersDirectory() {
  const { customers } = useAdminStore();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.replace(/\s+/g, "").includes(q.replace(/\s+/g, "")) ||
        c.city.toLowerCase().includes(q),
    );
  }, [customers, search]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} patrons ordered by lifetime spend`}
        actions={
          <div className="relative w-full sm:w-[240px]">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#8A8479]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, phone, city…"
              className="h-8 border-[#E6E2D8] bg-white pl-8 text-xs"
            />
          </div>
        }
      />

      <div className="ledger-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="px-4 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Name</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Phone</TableHead>
              <TableHead className="text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Orders</TableHead>
              <TableHead className="text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Lifetime Spend</TableHead>
              <TableHead className="px-4 text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Bookings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((customer) => (
              <TableRow key={customer.id} className="ledger-row group">
                <TableCell className="px-4 py-3">
                  <div className="text-[13px] font-medium text-[#141311]">{customer.name}</div>
                  <div className="text-[11px] text-[#6B665E]">{customer.city}</div>
                </TableCell>
                <TableCell className="py-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="ledger-mono text-xs text-[#5B554D]">{customer.phone}</span>
                    <CopyButton
                      value={customer.phone}
                      label={`Copy ${customer.phone}`}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                </TableCell>
                <TableCell className="ledger-mono py-3 text-right text-xs text-[#141311]">
                  {customer.ordersCount}
                </TableCell>
                <TableCell className="ledger-mono py-3 text-right text-xs font-semibold text-[#141311]">
                  {formatINR(customer.lifetimeSpendPaise)}
                </TableCell>
                <TableCell className="ledger-mono px-4 py-3 text-right text-xs text-[#141311]">
                  {customer.linkedBookingsCount > 0 ? (
                    <span className="inline-flex rounded-full border border-[#285943]/25 bg-[#285943]/[0.08] px-2 py-0.5 text-[10.5px] font-medium text-[#285943]">
                      {customer.linkedBookingsCount}
                    </span>
                  ) : (
                    <span className="text-[#A8A298]">0</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
