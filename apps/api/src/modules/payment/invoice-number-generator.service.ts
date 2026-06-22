import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class InvoiceNumberGeneratorService {
  constructor(private readonly prisma: PrismaService) {}

  async generateInvoiceNumber(country: string): Promise<string> {
    const isIndonesia = country.toUpperCase() === "ID" || country.toUpperCase() === "INDONESIA";
    const countryCode = isIndonesia ? "ID" : "US";

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const period = `${year}${month}`; // YYYYMM

    // Execute sequence check inside a transaction with pessimistic locking
    return this.prisma.$transaction(async (tx) => {
      // 1. Ensure the sequence row exists
      const existing = await tx.invoiceSequence.findUnique({
        where: {
          country_period: {
            country: countryCode,
            period,
          },
        },
      });

      if (!existing) {
        try {
          await tx.invoiceSequence.create({
            data: {
              country: countryCode,
              period,
              currentNumber: 0,
            },
          });
        } catch (e) {
          // Ignore unique constraint violation if created by concurrent request
        }
      }

      // 2. Lock the row using SELECT FOR UPDATE
      const lockedSeqs = await tx.$queryRaw<any[]>`
        SELECT id, "currentNumber" FROM "invoice_sequences"
        WHERE "country" = ${countryCode} AND "period" = ${period}
        FOR UPDATE
      `;

      if (!lockedSeqs || lockedSeqs.length === 0) {
        throw new Error("Unable to obtain serial invoice numbering lock");
      }

      const seq = lockedSeqs[0];
      const nextNumber = seq.currentNumber + 1;

      // 3. Update the counter
      await tx.invoiceSequence.update({
        where: { id: seq.id },
        data: { currentNumber: nextNumber },
      });

      const sequenceString = String(nextNumber).padStart(6, "0");
      return `CP-${countryCode}-${period}-${sequenceString}`;
    });
  }
}
