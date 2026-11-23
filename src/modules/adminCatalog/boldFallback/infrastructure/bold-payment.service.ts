import { BoldPaymentClient } from "@/modules/payments/bold/infrastructure/bold-payment.client";
import type { BoldTransactionStatusDTO } from "../contracts/bold-fallback.dto";

// Wrapper delgado sobre BoldPaymentClient (modules/payments/bold) para
// preservar la API pública de boldFallback. La fuente única de las
// llamadas HTTP a Bold ahora vive en modules/payments/bold.
export class BoldPaymentService {
  private readonly client = new BoldPaymentClient();

  async queryByReference(
    transactionId: string,
    apiKey: string
  ): Promise<BoldTransactionStatusDTO> {
    return this.client.queryByReference(transactionId, apiKey);
  }

  // Estado del link de pago (mismo endpoint y mismo formato de llave con el que se crea el link).
  async queryLinkStatus(boldLinkId: string, apiKey: string): Promise<BoldTransactionStatusDTO> {
    const result = await this.client.getLinkStatus(boldLinkId, apiKey);
    if (!result.ok) {
      return { error: `Bold API ${result.status}: ${(result.body ?? "").slice(0, 200)}` };
    }
    const status = result.data.status ?? result.data.payload?.status;
    const boldPaymentId = result.data.payment_id ?? result.data.transaction_id ?? result.data.id;
    return { status, boldPaymentId };
  }
}
