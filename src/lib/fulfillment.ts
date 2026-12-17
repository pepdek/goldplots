// Print fulfillment interface. The provider is TBD, so the only implementation is a
// stub that records the job as awaiting a provider. Swap in a real provider by
// implementing PrintProvider and returning it from createPrintProvider().
import type { OrderRow } from './db';

export interface PrintJob {
  order: OrderRow;
  pdfKey: string; // R2 key of the print-ready PDF
  shipping: unknown; // Stripe shipping details (name + address)
}

export interface PrintResult {
  status: 'submitted' | 'awaiting_provider';
  reference: string | null;
}

export interface PrintProvider {
  name: string;
  submit(job: PrintJob): Promise<PrintResult>;
}

export const stubPrintProvider: PrintProvider = {
  name: 'stub',
  async submit(job) {
    console.log(`[print:stub] certificate ${job.order.certificate_number} queued; no provider configured`);
    return { status: 'awaiting_provider', reference: null };
  },
};

export function createPrintProvider(env: { PRINT_PROVIDER?: string }): PrintProvider {
  switch ((env.PRINT_PROVIDER ?? 'stub').toLowerCase()) {
    case 'stub':
      return stubPrintProvider;
    default:
      throw new Error(`Print provider "${env.PRINT_PROVIDER}" is not implemented yet`);
  }
}
