import { Global, Module } from "@nestjs/common";
import { AuditLogger } from "../../common/logging/audit.logger";

@Global()
@Module({
  providers: [AuditLogger],
  exports: [AuditLogger],
})
export class SharedModule {}
