"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowLeftRight, ImagePlus, Plus, Trash2, Upload } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { LEDGER_SPRING, LedgerButton } from "@/components/admin/LedgerPrimitives";
import { StockCount, StockNotice, useStaffStock } from "@/components/admin/StockCount";
import { inShop, PriceBox, ShelfNotice, useStaffShelf } from "@/components/admin/ShelfControls";
import { findVariant } from "@/data/skus";
import { useAdminStore } from "@/context/AdminStoreContext";
import type { AdminProduct, AdminProductType, AdminVertical } from "@/lib/admin-mock";
import type { ProductCategory } from "@/data/catalog";

interface VariantDraft {
  id: string;
  sku: string;
  label: string;
  priceInr: string;
  compareAtInr: string;
  isOneOfOne: boolean;
}

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  images: string[];
  active: boolean;
  vertical: AdminVertical;
  category: ProductCategory;
  productType: AdminProductType;
  hsnCode: string;
  gstRate: "0" | "5" | "12" | "18";
  shelfLifeNote: string;
  variants: VariantDraft[];
}

function toSlug(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function initialFromProduct(product?: AdminProduct): ProductFormState {
  if (!product) {
    return {
      name: "",
      slug: "",
      description: "",
      images: [],
      active: false,
      vertical: "Kitchen",
      category: "masalas",
      productType: "Non-Perishable",
      hsnCode: "0910",
      gstRate: "5",
      shelfLifeNote: "Stone-ground in Hyderabad, 6 months airtight",
      variants: [
        {
          id: "v-new-1",
          sku: "TLG-NEW-100G",
          label: "100 g pack",
          priceInr: "",
          compareAtInr: "",
          isOneOfOne: false,
        },
      ],
    };
  }
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    images: [...product.images],
    active: product.active,
    vertical: product.vertical,
    category: product.category,
    productType: product.productType,
    hsnCode: product.hsnCode,
    gstRate: String(product.gstRate) as "0" | "5" | "12" | "18",
    shelfLifeNote: product.shelfLifeNote,
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      label: v.label,
      priceInr: String(v.pricePaise / 100),
      compareAtInr: v.compareAtPaise ? String(v.compareAtPaise / 100) : "",
      isOneOfOne: v.isOneOfOne,
    })),
  };
}

export function ProductForm({
  mode,
  initialProduct,
}: {
  mode: "create" | "edit";
  initialProduct?: AdminProduct;
}) {
  const router = useRouter();
  const { products, saveProduct } = useAdminStore();
  const stock = useStaffStock();
  const shelf = useStaffShelf();
  const liveProduct =
    mode === "edit" && initialProduct
      ? products.find((p) => p.id === initialProduct.id) ?? initialProduct
      : undefined;
  // A product customers can see: its price and whether it is shown are saved
  // straight to the shop, like its stock
  const real = liveProduct && inShop(liveProduct.id) ? liveProduct.id : null;

  const initialSnapshot = useMemo(() => initialFromProduct(liveProduct), [liveProduct]);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() => JSON.stringify(initialSnapshot));
  const [form, setForm] = useState<ProductFormState>(initialSnapshot);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDirty = JSON.stringify(form) !== savedSnapshot;
  const update = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const urls = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => URL.createObjectURL(f));
    if (!urls.length) return;
    update("images", [...form.images, ...urls]);
    toast.success(`Added ${urls.length} preview ${urls.length === 1 ? "image" : "images"}`);
  };

  const moveImage = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= form.images.length) return;
    const next = [...form.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    update("images", next);
  };

  const updateVariant = (id: string, patch: Partial<VariantDraft>) => {
    update(
      "variants",
      form.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    );
  };

  const addVariant = () => {
    update("variants", [
      ...form.variants,
      {
        id: `v-${Date.now().toString(36)}`,
        sku: `TLG-${(form.slug || "NEW").toUpperCase()}-V${form.variants.length + 1}`,
        label: "",
        priceInr: "",
        compareAtInr: "",
        isOneOfOne: false,
      },
    ]);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error("Enter a product title first.");
      return;
    }
    const id = liveProduct?.id ?? (toSlug(form.slug || form.name) || `prod-${Date.now().toString(36)}`);
    const next: AdminProduct = {
      id,
      slug: toSlug(form.slug || form.name) || id,
      name: form.name.trim(),
      te: liveProduct?.te ?? "",
      vertical: form.vertical,
      category: form.category,
      productType: form.productType,
      description: form.description.trim(),
      images: form.images.length ? form.images : ["/images/mutton-masala.jpg"],
      active: form.active,
      hsnCode: form.hsnCode.trim() || "2106",
      gstRate: Number(form.gstRate) as 0 | 5 | 12 | 18,
      shelfLifeNote: form.shelfLifeNote.trim(),
      variants: form.variants.map((v) => ({
        id: v.id,
        sku: v.sku.trim(),
        label: v.label.trim() || "Standard",
        pricePaise: Math.max(0, Math.round(Number(v.priceInr) || 0)) * 100,
        compareAtPaise: v.compareAtInr ? Math.max(0, Math.round(Number(v.compareAtInr) || 0)) * 100 : undefined,
        isOneOfOne: v.isOneOfOne,
      })),
    };
    saveProduct(next);
    setSavedSnapshot(JSON.stringify(form));
    if (mode === "create") router.push("/admin/products");
  };

  return (
    <div className={isDirty ? "space-y-5 pb-20" : "space-y-5"}>
      <div>
        <Link
          href="/admin/products"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B665E] hover:text-[#141311]"
        >
          <ArrowLeft className="size-3.5" />
          Back to Products
        </Link>
        <PageHeader
          title={mode === "create" ? "Add Product" : form.name || "Edit Product"}
          subtitle={mode === "create" ? "New SKU saved straight to the ledger store" : `/${form.slug}`}
          actions={<StatusBadge status={(real ? !shelf.isHidden(real) : form.active) ? "Active" : "Draft"} />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="ledger-panel space-y-4 p-5">
            <h2 className="text-[13px] font-semibold text-[#141311]">Basic Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pf-name" className="text-xs font-medium text-[#3A3631]">
                  Title
                </Label>
                <Input
                  id="pf-name"
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug:
                        mode === "create" && prev.slug === toSlug(prev.name)
                          ? toSlug(nextName)
                          : prev.slug,
                    }));
                  }}
                  placeholder="Gongura Pachadi"
                  className="h-9 border-[#E6E2D8] bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-slug" className="text-xs font-medium text-[#3A3631]">
                  Slug
                </Label>
                <Input
                  id="pf-slug"
                  value={form.slug}
                  onChange={(e) => update("slug", toSlug(e.target.value))}
                  placeholder="gongura-pachadi"
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-desc" className="text-xs font-medium text-[#3A3631]">
                Description
              </Label>
              <Textarea
                id="pf-desc"
                rows={3}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                className="border-[#E6E2D8] bg-white text-sm"
              />
            </div>
          </section>

          <section className="ledger-panel space-y-4 p-5">
            <h2 className="text-[13px] font-semibold text-[#141311]">Media Gallery</h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`flex flex-col items-center justify-center rounded-md border border-dashed px-4 py-6 text-center transition-colors ${
                dragActive ? "border-[#141311] bg-[#EFECE5]" : "border-[#D5CFC3] bg-[#FAF8F4]"
              }`}
            >
              <Upload className="mb-2 size-4 text-[#8A8479]" />
              <p className="text-xs font-medium text-[#3A3631]">Drop product images here</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <LedgerButton
                variant="outline"
                size="xs"
                className="mt-2.5"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-3.5" />
                Choose files
              </LedgerButton>
            </div>

            {form.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((src, idx) => (
                  <div key={`${src}-${idx}`} className="overflow-hidden rounded-md border border-[#E6E2D8] bg-[#FAF8F4]">
                    <div className="relative aspect-square">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Preview ${idx + 1}`} className="size-full object-cover" />
                      {idx === 0 ? (
                        <span className="absolute top-1.5 left-1.5 rounded bg-[#141311]/90 px-1.5 py-0.5 text-[10px] font-medium text-[#F6F4EF]">
                          Main
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between border-t border-[#E6E2D8] bg-white px-2 py-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, idx === 0 ? 1 : -1)}
                        disabled={form.images.length < 2}
                        className="inline-flex cursor-pointer items-center gap-1 text-[10px] text-[#6B665E] hover:text-[#141311] disabled:opacity-35"
                      >
                        <ArrowLeftRight className="size-3" />
                        Move
                      </button>
                      <button
                        type="button"
                        onClick={() => update("images", form.images.filter((_, i) => i !== idx))}
                        className="cursor-pointer text-[#8A8479] hover:text-[#B9382C]"
                        aria-label="Remove image"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <StockNotice state={stock.state} />
          <ShelfNotice state={shelf.state} />
          <section className="ledger-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E6E2D8] px-5 py-3.5">
              <h2 className="text-[13px] font-semibold text-[#141311]">Variants &amp; Pricing</h2>
              <LedgerButton variant="outline" size="xs" onClick={addVariant}>
                <Plus className="size-3" />
                Add variant
              </LedgerButton>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
                  <TableHead className="px-4 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">SKU</TableHead>
                  <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Label</TableHead>
                  <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Price ₹</TableHead>
                  <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Compare ₹</TableHead>
                  <TableHead className="w-20 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Stock</TableHead>
                  <TableHead className="text-center text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">1-of-1</TableHead>
                  <TableHead className="w-10 px-2" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {form.variants.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="px-4 py-2">
                      <Input
                        value={v.sku}
                        onChange={(e) => updateVariant(v.id, { sku: e.target.value })}
                        className="ledger-mono h-8 min-w-[130px] border-[#E6E2D8] bg-white text-[11px]"
                      />
                    </TableCell>
                    <TableCell className="py-2">
                      <Input
                        value={v.label}
                        onChange={(e) => updateVariant(v.id, { label: e.target.value })}
                        className="h-8 min-w-[120px] border-[#E6E2D8] bg-white text-xs"
                      />
                    </TableCell>
                    <TableCell className="py-2">
                      {findVariant(v.id) ? (
                        <PriceBox variantId={v.id} name={v.label || v.sku} shelf={shelf} />
                      ) : (
                        <Input
                          type="number"
                          min={0}
                          value={v.priceInr}
                          onChange={(e) => updateVariant(v.id, { priceInr: e.target.value })}
                          className="ledger-mono h-8 w-24 border-[#E6E2D8] bg-white text-right text-xs"
                        />
                      )}
                    </TableCell>
                    <TableCell className="py-2">
                      <Input
                        type="number"
                        min={0}
                        value={v.compareAtInr}
                        onChange={(e) => updateVariant(v.id, { compareAtInr: e.target.value })}
                        placeholder="—"
                        className="ledger-mono h-8 w-24 border-[#E6E2D8] bg-white text-right text-xs"
                      />
                    </TableCell>
                    <TableCell className="py-2">
                      {findVariant(v.id) ? (
                        <StockCount variantId={v.id} name={v.label || v.sku} stock={stock} />
                      ) : (
                        <span className="text-xs text-[#8A8479]">Not in the shop yet</span>
                      )}
                    </TableCell>
                    <TableCell className="py-2 text-center">
                      <input
                        type="checkbox"
                        checked={v.isOneOfOne}
                        onChange={(e) =>
                          updateVariant(v.id, { isOneOfOne: e.target.checked })
                        }
                        aria-label={`Mark ${v.label || v.sku} as 1-of-1`}
                        className="size-4 cursor-pointer rounded border-[#CFC8BA] accent-[#2C4A6E]"
                      />
                    </TableCell>
                    <TableCell className="px-2 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (form.variants.length <= 1) {
                            toast.error("At least one variant is required.");
                            return;
                          }
                          update("variants", form.variants.filter((x) => x.id !== v.id));
                        }}
                        className="cursor-pointer rounded p-1 text-[#8A8479] hover:text-[#B9382C]"
                        aria-label="Remove variant"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </div>

        <div className="space-y-5">
          <section className="ledger-panel space-y-3 p-5">
            <h2 className="text-[13px] font-semibold text-[#141311]">Status</h2>
            <Select
              value={(real ? !shelf.isHidden(real) : form.active) ? "Active" : "Draft"}
              disabled={real !== null && shelf.state !== "ready"}
              onValueChange={(val) => (real ? shelf.saveHidden(real, val !== "Active") : update("active", val === "Active"))}
            >
              <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">{real ? "Shown in the shop" : "Active"}</SelectItem>
                <SelectItem value="Draft">{real ? "Hidden from the shop" : "Draft"}</SelectItem>
              </SelectContent>
            </Select>
          </section>

          <section className="ledger-panel space-y-4 p-5">
            <h2 className="text-[13px] font-semibold text-[#141311]">Organization</h2>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#3A3631]">Vertical</Label>
              <Select value={form.vertical} onValueChange={(v) => update("vertical", v as AdminVertical)}>
                <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kitchen">Kitchen</SelectItem>
                  <SelectItem value="Handlooms">Handlooms</SelectItem>
                  <SelectItem value="Gift Boxes">Gift Boxes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#3A3631]">Category</Label>
              <Select value={form.category} onValueChange={(v) => update("category", v as ProductCategory)}>
                <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="masalas">Telangana masalas</SelectItem>
                  <SelectItem value="pindi-vantalu">Pindi vantalu</SelectItem>
                  <SelectItem value="handlooms">Telangana handlooms</SelectItem>
                  <SelectItem value="combos">Gift boxes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#3A3631]">Product Type</Label>
              <Select value={form.productType} onValueChange={(v) => update("productType", v as AdminProductType)}>
                <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Perishable">Perishable</SelectItem>
                  <SelectItem value="Non-Perishable">Non-Perishable</SelectItem>
                  <SelectItem value="Handloom">Handloom</SelectItem>
                  <SelectItem value="Gift Box">Gift Box</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>

          <section className="ledger-panel space-y-4 p-5">
            <h2 className="text-[13px] font-semibold text-[#141311]">Tax &amp; Compliance</h2>
            <div className="space-y-1.5">
              <Label htmlFor="pf-hsn" className="text-xs font-medium text-[#3A3631]">
                HSN Code
              </Label>
              <Input
                id="pf-hsn"
                value={form.hsnCode}
                onChange={(e) => update("hsnCode", e.target.value)}
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#3A3631]">GST %</Label>
              <Select value={form.gstRate} onValueChange={(v) => update("gstRate", v as "0" | "5" | "12" | "18")}>
                <SelectTrigger className="ledger-mono h-9 w-full border-[#E6E2D8] bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0%</SelectItem>
                  <SelectItem value="5">5%</SelectItem>
                  <SelectItem value="12">12%</SelectItem>
                  <SelectItem value="18">18%</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>

          <section className="ledger-panel space-y-2 p-5">
            <Label htmlFor="pf-shelf" className="text-[13px] font-semibold text-[#141311]">
              Shelf-Life Note
            </Label>
            <Textarea
              id="pf-shelf"
              rows={2}
              value={form.shelfLifeNote}
              onChange={(e) => update("shelfLifeNote", e.target.value)}
              className="border-[#E6E2D8] bg-white text-xs"
            />
          </section>
        </div>
      </div>

      <AnimatePresence>
        {isDirty ? (
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={LEDGER_SPRING}
            className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#D5CFC3] bg-[#141311] px-4 py-2 text-[#F6F4EF] shadow-[0_16px_40px_-12px_rgba(20,19,17,0.35)]"
          >
            <span className="text-xs font-medium">Unsaved changes</span>
            <button
              type="button"
              onClick={() => setForm(JSON.parse(savedSnapshot) as ProductFormState)}
              className="cursor-pointer text-xs text-[#C7C0B3] hover:text-white"
            >
              Discard
            </button>
            <LedgerButton
              variant="outline"
              size="xs"
              className="bg-[#F6F4EF] text-[#141311] hover:bg-white"
              onClick={handleSave}
            >
              Save changes
            </LedgerButton>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
