import { Injectable, Logger } from "@nestjs/common";

export interface AuditLogPayload {
  userId?: string;
  workspaceId?: string;
  action: string;
  details: string;
  ipAddress?: string;
  riskLevel: "low" | "medium" | "high";
  metadata?: Record<string, any>;
}

@Injectable()
export class AuditLogger {
  private readonly logger = new Logger("AuditSystem");

  logEvent(payload: AuditLogPayload) {
    const timestamp = new Date().toISOString();
    const logMsg = `[AUDIT] [${payload.riskLevel.toUpperCase()}] [Action: ${payload.action}] User: ${payload.userId || "anonymous"} - Details: ${payload.details}`;
    
    if (payload.riskLevel === "high") {
      this.logger.warn(logMsg);
    } else {
      this.logger.log(logMsg);
    }
    
    // In production, this writes directly to the postgres audit_logs table
  }
}
