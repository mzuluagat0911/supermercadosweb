import { AreasManager } from "@/components/admin/AreasManager";
import { RrhhManager } from "@/components/admin/RrhhManager";

export default function AdminRrhhPage() {
  return (
    <div className="space-y-8">
      <RrhhManager />
      <AreasManager />
    </div>
  );
}
