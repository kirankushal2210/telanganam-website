"use client";

import React, { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { LedgerButton, SegmentedToggle } from "@/components/admin/LedgerPrimitives";
import { useAdminStore } from "@/context/AdminStoreContext";
import type {
  AnnouncementBar,
  CmsFaq,
  FaqGroup,
  HeroBanner,
  StoreSettings,
} from "@/lib/admin-mock";

const FAQ_GROUPS: FaqGroup[] = ["Kitchen", "Handlooms", "Shipping", "Events"];
type CmsTab = "announcement" | "banners" | "faqs" | "settings";

export function ContentManager() {
  const {
    cms,
    updateAnnouncement,
    updateBanner,
    saveFaq,
    deleteFaq,
    updateSettings,
  } = useAdminStore();

  const [tab, setTab] = useState<CmsTab>("announcement");
  const [announcement, setAnnouncement] = useState<AnnouncementBar>(cms.announcement);
  const [settings, setSettings] = useState<StoreSettings>(cms.settings);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);

  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqGroup, setFaqGroup] = useState<FaqGroup>("Kitchen");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const openNewFaq = () => {
    setEditingFaqId(null);
    setFaqGroup("Kitchen");
    setFaqQuestion("");
    setFaqAnswer("");
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: CmsFaq) => {
    setEditingFaqId(faq.id);
    setFaqGroup(faq.group);
    setFaqQuestion(faq.question);
    setFaqAnswer(faq.answer);
    setFaqModalOpen(true);
  };

  const submitFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      toast.error("Fill in both question and answer.");
      return;
    }
    saveFaq({
      id: editingFaqId ?? `faq-${Date.now().toString(36)}`,
      group: faqGroup,
      question: faqQuestion.trim(),
      answer: faqAnswer.trim(),
    });
    setFaqModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Content"
        subtitle="Announcement bar, hero banners, FAQs, and checkout defaults"
        actions={
          <SegmentedToggle
            layoutId="cms-tab-pill"
            ariaLabel="Content section"
            value={tab}
            onChange={setTab}
            options={[
              { value: "announcement", label: "Announcement" },
              { value: "banners", label: "Hero Banners" },
              { value: "faqs", label: "FAQs" },
              { value: "settings", label: "Store Settings" },
            ]}
          />
        }
      />

      {tab === "announcement" ? (
        <div className="space-y-4">
          <div className="ledger-panel overflow-hidden">
            <div className="border-b border-[#E6E2D8] bg-[#FAF8F4] px-4 py-2 text-[10px] font-medium tracking-[0.08em] text-[#6B665E] uppercase">
              Live Preview
            </div>
            <div
              className={`flex items-center justify-center gap-2 px-4 py-2.5 text-center text-xs font-medium ${
                announcement.active
                  ? "bg-[#141311] text-[#F6F4EF]"
                  : "bg-[#EFECE5] text-[#8A8479] line-through"
              }`}
            >
              <span>{announcement.text || "Announcement text…"}</span>
              {announcement.linkUrl ? <ExternalLink className="size-3 shrink-0 opacity-75" /> : null}
            </div>
          </div>

          <section className="ledger-panel space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[#141311]">Announcement Bar</h2>
              <div className="flex items-center gap-2">
                <Label htmlFor="ann-active" className="text-xs text-[#6B665E]">
                  {announcement.active ? "Active" : "Hidden"}
                </Label>
                <Switch
                  id="ann-active"
                  checked={announcement.active}
                  onCheckedChange={(checked) => setAnnouncement((a) => ({ ...a, active: checked }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ann-text" className="text-xs font-medium text-[#3A3631]">Banner Text</Label>
              <Input
                id="ann-text"
                value={announcement.text}
                onChange={(e) => setAnnouncement((a) => ({ ...a, text: e.target.value }))}
                className="h-9 border-[#E6E2D8] bg-white text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="ann-link" className="text-xs font-medium text-[#3A3631]">Target Link</Label>
                <Input
                  id="ann-link"
                  value={announcement.linkUrl}
                  onChange={(e) => setAnnouncement((a) => ({ ...a, linkUrl: e.target.value }))}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-start" className="text-xs font-medium text-[#3A3631]">Start Date</Label>
                <Input
                  id="ann-start"
                  type="date"
                  value={announcement.startDate}
                  onChange={(e) => setAnnouncement((a) => ({ ...a, startDate: e.target.value }))}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-end" className="text-xs font-medium text-[#3A3631]">End Date</Label>
                <Input
                  id="ann-end"
                  type="date"
                  value={announcement.endDate}
                  onChange={(e) => setAnnouncement((a) => ({ ...a, endDate: e.target.value }))}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <LedgerButton variant="primary" size="md" onClick={() => updateAnnouncement(announcement)}>
                Save announcement
              </LedgerButton>
            </div>
          </section>
        </div>
      ) : null}

      {tab === "banners" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cms.banners.map((banner) => (
            <article key={banner.id} className="ledger-panel flex flex-col overflow-hidden">
              <div className="relative aspect-[16/9] bg-[#EFECE5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={banner.image} alt={banner.headline} className="size-full object-cover" />
                <span className="ledger-mono absolute top-2 left-2 rounded border border-[#E6E2D8] bg-white/95 px-1.5 py-0.5 text-[10px] font-medium text-[#141311]">
                  #{banner.sortOrder}
                </span>
                <div className="absolute top-2 right-2">
                  <StatusBadge status={banner.active ? "Active" : "Draft"} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-sm font-semibold text-[#141311]">{banner.headline}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#6B665E]">{banner.subline}</p>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#ECE7DD] pt-3 mt-4">
                  <span className="ledger-mono truncate text-[11px] text-[#8A8479]">{banner.ctaUrl}</span>
                  <LedgerButton variant="outline" size="xs" onClick={() => setEditingBanner({ ...banner })}>
                    <Pencil className="size-3" />
                    Edit
                  </LedgerButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {tab === "faqs" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <LedgerButton variant="primary" size="sm" onClick={openNewFaq}>
              <Plus className="size-3.5" />
              Add FAQ
            </LedgerButton>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {FAQ_GROUPS.map((group) => {
              const items = cms.faqs.filter((f) => f.group === group);
              return (
                <section key={group} className="ledger-panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#E6E2D8] bg-[#FAF8F4] px-4 py-2.5">
                    <h3 className="text-[11px] font-semibold tracking-[0.06em] text-[#3A3631] uppercase">
                      {group}
                    </h3>
                    <span className="ledger-mono text-[11px] text-[#6B665E]">{items.length}</span>
                  </div>
                  {items.length === 0 ? (
                    <p className="px-4 py-5 text-xs text-[#8A8479]">No FAQs in this group yet.</p>
                  ) : (
                    <ul className="divide-y divide-[#ECE7DD]">
                      {items.map((faq) => (
                        <li key={faq.id} className="flex items-start justify-between gap-3 px-4 py-3">
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-[#141311]">{faq.question}</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#6B665E]">{faq.answer}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditFaq(faq)}
                              className="cursor-pointer rounded p-1 text-[#8A8479] hover:bg-[#EFECE5] hover:text-[#141311]"
                              aria-label="Edit FAQ"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteFaq(faq.id)}
                              className="cursor-pointer rounded p-1 text-[#8A8479] hover:bg-[#B9382C]/[0.08] hover:text-[#B9382C]"
                              aria-label="Delete FAQ"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === "settings" ? (
        <section className="ledger-panel max-w-2xl space-y-4 p-5">
          <h2 className="text-[13px] font-semibold text-[#141311]">Store Commerce Defaults</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="st-wa" className="text-xs font-medium text-[#3A3631]">WhatsApp Number</Label>
              <Input
                id="st-wa"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings((s) => ({ ...s, whatsappNumber: e.target.value }))}
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-ship" className="text-xs font-medium text-[#3A3631]">
                Free Shipping Threshold (₹)
              </Label>
              <Input
                id="st-ship"
                type="number"
                min={0}
                value={settings.freeShippingThresholdPaise / 100}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    freeShippingThresholdPaise: Math.max(0, Number(e.target.value) || 0) * 100,
                  }))
                }
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-md border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5">
              <div>
                <p className="text-xs font-medium text-[#141311]">Cash on Delivery</p>
                <p className="text-[11px] text-[#6B665E]">Allow COD at checkout</p>
              </div>
              <Switch
                checked={settings.codEnabled}
                onCheckedChange={(checked) => setSettings((s) => ({ ...s, codEnabled: checked }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-prepaid" className="text-xs font-medium text-[#3A3631]">
                Prepaid Discount (₹)
              </Label>
              <Input
                id="st-prepaid"
                type="number"
                min={0}
                value={settings.prepaidDiscountPaise / 100}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    prepaidDiscountPaise: Math.max(0, Number(e.target.value) || 0) * 100,
                  }))
                }
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-dispatch" className="text-xs font-medium text-[#3A3631]">Dispatch Notice</Label>
            <Textarea
              id="st-dispatch"
              rows={2}
              value={settings.dispatchNotice}
              onChange={(e) => setSettings((s) => ({ ...s, dispatchNotice: e.target.value }))}
              className="border-[#E6E2D8] bg-white text-xs"
            />
          </div>
          <div className="flex justify-end">
            <LedgerButton variant="primary" size="md" onClick={() => updateSettings(settings)}>
              Save settings
            </LedgerButton>
          </div>
        </section>
      ) : null}

      {/* Banner Edit Sheet */}
      <Sheet open={editingBanner !== null} onOpenChange={(open) => !open && setEditingBanner(null)}>
        <SheetContent side="right" className="admin-theme w-full border-l border-[#E6E2D8] p-0 sm:max-w-md">
          {editingBanner ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b border-[#E6E2D8] bg-white px-5 py-4">
                <SheetTitle className="ledger-serif text-base font-semibold text-[#141311]">Edit Banner</SheetTitle>
                <SheetDescription className="text-xs text-[#6B665E]">
                  Update headline, link, sort order, and visibility.
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 overflow-y-auto bg-[#F6F4EF] p-5">
                <div className="overflow-hidden rounded-md border border-[#E6E2D8] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={editingBanner.image} alt={editingBanner.headline} className="aspect-[16/9] w-full object-cover" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#3A3631]">Headline</Label>
                  <Input
                    value={editingBanner.headline}
                    onChange={(e) => setEditingBanner((b) => (b ? { ...b, headline: e.target.value } : b))}
                    className="h-9 border-[#E6E2D8] bg-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#3A3631]">Subline</Label>
                  <Textarea
                    rows={2}
                    value={editingBanner.subline}
                    onChange={(e) => setEditingBanner((b) => (b ? { ...b, subline: e.target.value } : b))}
                    className="border-[#E6E2D8] bg-white text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-[#3A3631]">CTA Label</Label>
                    <Input
                      value={editingBanner.ctaLabel}
                      onChange={(e) => setEditingBanner((b) => (b ? { ...b, ctaLabel: e.target.value } : b))}
                      className="h-9 border-[#E6E2D8] bg-white text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-[#3A3631]">Sort Order</Label>
                    <Input
                      type="number"
                      min={1}
                      value={editingBanner.sortOrder}
                      onChange={(e) =>
                        setEditingBanner((b) => (b ? { ...b, sortOrder: Math.max(1, Number(e.target.value) || 1) } : b))
                      }
                      className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#3A3631]">CTA URL</Label>
                  <Input
                    value={editingBanner.ctaUrl}
                    onChange={(e) => setEditingBanner((b) => (b ? { ...b, ctaUrl: e.target.value } : b))}
                    className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border border-[#E6E2D8] bg-white px-3 py-2">
                  <span className="text-xs font-medium text-[#3A3631]">Active on homepage</span>
                  <Switch
                    checked={editingBanner.active}
                    onCheckedChange={(checked) => setEditingBanner((b) => (b ? { ...b, active: checked } : b))}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-[#E6E2D8] bg-white px-5 py-3">
                <LedgerButton variant="outline" onClick={() => setEditingBanner(null)}>Cancel</LedgerButton>
                <LedgerButton
                  variant="primary"
                  onClick={() => {
                    updateBanner(editingBanner);
                    setEditingBanner(null);
                  }}
                >
                  Save banner
                </LedgerButton>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* FAQ Dialog */}
      <Dialog open={faqModalOpen} onOpenChange={setFaqModalOpen}>
        <DialogContent className="admin-theme border-[#E6E2D8] bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="ledger-serif text-base font-semibold text-[#141311]">
              {editingFaqId ? "Edit FAQ" : "Add FAQ"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B665E]">
              Shown inside the storefront FAQ accordion.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitFaq} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#3A3631]">Group</Label>
              <Select value={faqGroup} onValueChange={(v) => setFaqGroup(v as FaqGroup)}>
                <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FAQ_GROUPS.map((g) => (
                    <SelectItem key={g} value={g}>{g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="faq-q" className="text-xs font-medium text-[#3A3631]">Question</Label>
              <Input
                id="faq-q"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                className="h-9 border-[#E6E2D8] bg-white text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="faq-a" className="text-xs font-medium text-[#3A3631]">Answer</Label>
              <Textarea
                id="faq-a"
                rows={3}
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                className="border-[#E6E2D8] bg-white text-xs"
              />
            </div>
            <DialogFooter>
              <LedgerButton variant="outline" onClick={() => setFaqModalOpen(false)}>Cancel</LedgerButton>
              <LedgerButton variant="primary" type="submit">{editingFaqId ? "Save FAQ" : "Add FAQ"}</LedgerButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
