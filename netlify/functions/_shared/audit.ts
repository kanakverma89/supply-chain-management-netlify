import { createServiceClient } from "./db";
import type { AppRole } from "./auth";

type AuditEntry = {
  actorId: string;
  actorRole: AppRole;
  entityType: string;
  entityId: string;
  action: string;
  metadata?: Record<string, unknown>;
};

export const createAuditLog = async ({
  actorId,
  actorRole,
  entityType,
  entityId,
  action,
  metadata = {},
}: AuditEntry) => {
  const supabase = createServiceClient();
  await supabase.from("audit_logs").insert({
    actor_id: actorId,
    actor_role: actorRole,
    entity_type: entityType,
    entity_id: entityId,
    action,
    metadata,
  });
};
