import type { Metadata } from "next";
import { AdminVouchersClient } from "@/components/admin/AdminVouchersClient";
import { PromoBannerForm } from "@/components/admin/PromoBannerForm";
import { getPromoBannerConfig } from "@/lib/promo-banner";
import { getAdminVouchers } from "@/lib/vouchers";

export const metadata: Metadata = {
  title: "Voucher & Promo | Panel Admin",
  description:
    "Kelola kode voucher diskon checkout dan banner promo atas halaman utama RuangAI.",
};

export default async function AdminPromoPage() {
  const [vouchers, promoBanner] = await Promise.all([
    getAdminVouchers(),
    getPromoBannerConfig(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.03em] text-charcoal-ink sm:text-3xl">
          Voucher &amp; Promo
        </h1>
        <p className="mt-1 text-sm text-slate-body">
          Buat kode diskon untuk halaman checkout dan atur banner promo yang tampil di bagian paling atas halaman utama.
        </p>
      </div>

      <AdminVouchersClient initialVouchers={vouchers} />
      <PromoBannerForm initialConfig={promoBanner} />
    </div>
  );
}
