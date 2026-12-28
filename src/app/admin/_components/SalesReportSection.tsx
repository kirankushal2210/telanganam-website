"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { m } from "motion/react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "cn";

type TimeKey = "1d" | "7d" | "30d" | "90d" | "Max";
type ChannelFilter = "Total Sales" | "Online Store" | "Events & Catering" | "WhatsApp Direct";

const TIME_FILTERS: TimeKey[] = ["1d", "7d", "30d", "90d", "Max"];

const BASE_SERIES = [
  { month: "Jan", revenue: 28400, handlooms: 19200, orders: 142, date: "18 Jan 2026" },
  { month: "Feb", revenue: 31200, handlooms: 21500, orders: 158, date: "20 Feb 2026" },
  { month: "Mar", revenue: 29800, handlooms: 20400, orders: 149, date: "19 Mar 2026" },
  { month: "Apr", revenue: 34600, handlooms: 23800, orders: 171, date: "21 Apr 2026" },
  { month: "May", revenue: 32900, handlooms: 22100, orders: 164, date: "17 May 2026" },
  { month: "Jun", revenue: 37400, handlooms: 25600, orders: 186, date: "22 Jun 2026" },
  { month: "Jul", revenue: 41200, handlooms: 28900, orders: 204, date: "19 Jul 2026" },
  { month: "Aug", revenue: 38900, handlooms: 27100, orders: 192, date: "23 Aug 2026" },
  { month: "Sep", revenue: 40600, handlooms: 29400, orders: 198, date: "20 Sep 2026" },
  { month: "Oct", revenue: 45800, handlooms: 33200, orders: 229, date: "24 Oct 2026" },
  { month: "Nov", revenue: 42900, handlooms: 31100, orders: 214, date: "21 Nov 2026" },
  { month: "Dec", revenue: 44200, handlooms: 32400, orders: 222, date: "21 Dec 2026" },
];

const SALES_HEADLINE: Record<TimeKey, { figure: string; diff: string; pct: string; mult: number }> = {
  "1d": { figure: "₹44,200.00", diff: "+₹6,840.00", pct: "+18.3%", mult: 0.72 },
  "7d": { figure: "₹4,43,570.00", diff: "+₹2,33,000.00", pct: "+5.2%", mult: 1 },
  "30d": { figure: "₹12,84,920.00", diff: "+₹3,12,400.00", pct: "+8.9%", mult: 1.18 },
  "90d": { figure: "₹34,62,150.00", diff: "+₹8,45,200.00", pct: "+14.1%", mult: 1.35 },
  Max: { figure: "₹92,18,400.00", diff: "+₹21,60,000.00", pct: "+30.6%", mult: 1.55 },
};

const CHANNEL_MULT: Record<ChannelFilter, number> = {
  "Total Sales": 1,
  "Online Store": 0.64,
  "Events & Catering": 0.24,
  "WhatsApp Direct": 0.12,
};

function formatExactInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function SalesReportSection() {
  const [range, setRange] = useState<TimeKey>("7d");
  const [channel, setChannel] = useState<ChannelFilter>("Total Sales");
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotSize, setPlotSize] = useState({ width: 0, height: 190 });

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.floor(rect.width);
      const height = Math.max(150, Math.floor(rect.height));
      if (width > 0) setPlotSize({ width, height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const meta = SALES_HEADLINE[range];
  const channelMult = CHANNEL_MULT[channel];

  const chartData = useMemo(
    () =>
      BASE_SERIES.map((pt) => ({
        ...pt,
        revenue: Math.round(pt.revenue * meta.mult * channelMult),
        handlooms: Math.round(pt.handlooms * meta.mult * channelMult),
        orders: Math.max(12, Math.round(pt.orders * channelMult)),
      })),
    [meta.mult, channelMult],
  );

  const displayedTotal = useMemo(() => {
    if (channel === "Total Sales") return meta.figure;
    const raw =
      range === "1d"
        ? 44200
        : range === "7d"
          ? 443570
          : range === "30d"
            ? 1284920
            : range === "90d"
              ? 3462150
              : 9218400;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(raw * channelMult);
  }, [channel, channelMult, meta.figure, range]);

  return (
    <section className="adm-card flex flex-1 flex-col min-h-[245px] px-4 py-3 sm:px-5 sm:py-3.5">
      {/* Header Row */}
      <div className="flex shrink-0 flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="text-[12.5px] font-medium text-[#71717A]">Sales report: sample numbers, not your real sales</p>
          <h2 className="text-[24px] leading-none font-semibold tracking-tight text-[#09090B] tabular-nums sm:text-[26px]">
            {displayedTotal}
          </h2>
          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-emerald-700 tabular-nums">
            <ArrowUpRight className="size-3.5" />
            {meta.diff} ({meta.pct})
          </span>
        </div>

        {/* Right Controls: Segmented Time Pills + Total Sales Dropdown */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Sales timeframe"
            className="inline-flex items-center rounded-lg border border-[#E4E4E7] bg-[#F8F9FA] p-1"
          >
            {TIME_FILTERS.map((key) => {
              const active = range === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange(key)}
                  className={cn(
                    "relative cursor-pointer rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors",
                    active ? "text-white" : "text-[#71717A] hover:text-[#09090B]",
                  )}
                >
                  {active ? (
                    <m.span
                      layoutId="sales-range-dark-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-[#09090B]"
                    />
                  ) : null}
                  <span className="relative z-10">{key}</span>
                </button>
              );
            })}
          </div>

          <Select value={channel} onValueChange={(v) => setChannel(v as ChannelFilter)}>
            <SelectTrigger className="h-9 w-[170px] rounded-lg border-[#E4E4E7] bg-white text-[13px] font-medium text-[#09090B]">
              <SelectValue placeholder="Total Sales">{channel}</SelectValue>
            </SelectTrigger>
            <SelectContent className="admin-workspace rounded-lg border-[#E4E4E7] bg-white">
              <SelectItem value="Total Sales">Total Sales</SelectItem>
              <SelectItem value="Online Store">Online Store</SelectItem>
              <SelectItem value="Events & Catering">Events &amp; Catering</SelectItem>
              <SelectItem value="WhatsApp Direct">WhatsApp Direct</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Inline series markers */}
      <div className="mt-2 flex shrink-0 flex-wrap items-center gap-4 text-[11.5px] text-[#71717A]">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#1D4ED8]" />
          Total Revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#D99B26]" />
          Foods &amp; Handlooms
        </span>
      </div>

      {/* Multi-Line Area Chart (fills remaining vertical space cleanly at 100% zoom) */}
      <div ref={plotRef} className="mt-2 min-h-[160px] w-full min-w-0 flex-1">
        {plotSize.width > 0 ? (
          <AreaChart
            width={plotSize.width}
            height={plotSize.height}
            data={chartData}
            margin={{ top: 8, right: 14, left: 0, bottom: 2 }}
          >
            <defs>
              <linearGradient id="salesBlueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D4ED8" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#1D4ED8" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="salesOchreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D99B26" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#D99B26" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#E4E4E7" strokeDasharray="4 4" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tick={{ fill: "#71717A", fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
              tick={{ fill: "#71717A", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ stroke: "#D4D4D8", strokeWidth: 1, strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof chartData)[number];
                return (
                  <div className="rounded-lg bg-[#09090B] px-3.5 py-2 text-[12px] text-white shadow-lg tabular-nums">
                    <span className="font-medium">{row.date}</span>
                    <span className="mx-2 text-zinc-500">|</span>
                    <span className="text-zinc-200">{row.orders} Orders</span>
                    <span className="mx-2 text-zinc-500">|</span>
                    <span className="font-semibold text-amber-300">
                      {formatExactInr(row.revenue)} Revenue
                    </span>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#1D4ED8"
              strokeWidth={2.2}
              fill="url(#salesBlueFill)"
              isAnimationActive={false}
              activeDot={{ r: 4.5, fill: "#1D4ED8", stroke: "#FFFFFF", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="handlooms"
              stroke="#D99B26"
              strokeWidth={2}
              fill="url(#salesOchreFill)"
              isAnimationActive={false}
              activeDot={{ r: 4, fill: "#D99B26", stroke: "#FFFFFF", strokeWidth: 2 }}
            />
          </AreaChart>
        ) : (
          <div className="h-full min-h-[160px] w-full rounded-lg bg-[#FAFAFA]" />
        )}
      </div>
    </section>
  );
}
