import { Card } from "@/components/ui/card";
import { CompanySettingSummaryItem } from "@/features/company-settings/components/company-setting-summary-item";
import type { CompanySetting } from "@/types/domain.types";

interface CompanyProfileSummaryProps {
  company: CompanySetting;
}

export function CompanyProfileSummary({
  company,
}: CompanyProfileSummaryProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
        <CompanySettingSummaryItem label="Nama perusahaan" value={company.name} />
        <CompanySettingSummaryItem label="Tagline" value={company.tagline} />
        <CompanySettingSummaryItem label="WhatsApp / telepon" value={company.phone} />
        <CompanySettingSummaryItem label="Nama admin dokumen" value={company.admin_name} />
        <CompanySettingSummaryItem label="Alamat kantor" value={company.office_address} />
      </dl>

      <Card className="space-y-2 rounded-lg border border-border bg-muted/20 p-3 shadow-none">
        <div>
          <h3 className="text-xs font-bold text-foreground">Rekening pembayaran</h3>
          <p className="text-[10px] text-muted-foreground">
            Informasi ini dicantumkan pada dokumen pembayaran.
          </p>
        </div>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-3">
          <CompanySettingSummaryItem label="Bank" value={company.bank_name} />
          <CompanySettingSummaryItem label="Nomor rekening" value={company.bank_account_number} />
          <CompanySettingSummaryItem label="Atas nama" value={company.bank_account_name} />
        </dl>
      </Card>
    </div>
  );
}
