import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Loader } from "@/components/ui/Loader";
import { PageHeader } from "@/components/ui/PageHeader";
import { scmService } from "@/services/scmService";
import type { AuditLog } from "@/types";
import { capitalize, formatDate } from "@/utils/format";

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLogs(await scmService.getAuditLogs());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load audit logs");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <Loader label="Loading audit history..." />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Track who created, updated, and deleted operational records across the application."
      />

      <Card>
        {logs.length === 0 ? (
          <EmptyState
            title="No audit events yet"
            description="Once users perform operational actions, you will see a traceable history here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-3 font-medium">Actor</th>
                  <th className="pb-3 font-medium">Action</th>
                  <th className="pb-3 font-medium">Entity</th>
                  <th className="pb-3 font-medium">Metadata</th>
                  <th className="pb-3 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 align-top">
                    <td className="py-4">
                      <p className="font-semibold text-ink">{log.actor?.full_name ?? log.actor_id}</p>
                      <p className="text-xs text-slate-500">{capitalize(log.actor_role)}</p>
                    </td>
                    <td className="py-4">
                      <p className="font-medium">{capitalize(log.action)}</p>
                    </td>
                    <td className="py-4">
                      <p>{capitalize(log.entity_type)}</p>
                      <p className="text-xs text-slate-500">{log.entity_id}</p>
                    </td>
                    <td className="py-4">
                      <pre className="max-w-md whitespace-pre-wrap rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                        {JSON.stringify(log.metadata, null, 2)}
                      </pre>
                    </td>
                    <td className="py-4">{formatDate(log.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
