import { HrForm } from "@/components/rrhh/HrForm";
import { JobOpenings } from "@/components/rrhh/JobOpenings";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPrisma } from "@/lib/prisma";

export const metadata = {
  title: "RRHH",
};

export const dynamic = "force-dynamic";

export default async function RrhhPage() {
  const prisma = await getPrisma();
  const [areas, jobs, settings] = await Promise.all([
    prisma.hrArea.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.jobOpening.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);
  const whatsapp = settings?.hrWhatsapp ?? "";
  const email = settings?.hrEmail ?? "";
  const prettyPhone = whatsapp.replace(/^57/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");

  return (
    <div>
      <section className="border-b border-border bg-white py-16">
        <div className="section-container">
          <SectionHeading
            align="left"
            eyebrow="Recursos Humanos"
            title="Trabaja con nosotros"
            description="¿Quieres hacer parte de nuestro equipo? Completa el formulario y cuéntanos en qué área te gustaría aplicar. Estamos en constante búsqueda de talento comprometido con el servicio y la calidad."
          />
        </div>
      </section>

      {jobs.length > 0 && (
        <section className="section-container py-16">
          <SectionHeading
            align="left"
            eyebrow="Vacantes abiertas"
            title="¡Únete a nuestro equipo!"
            description={`Postúlate por WhatsApp al ${prettyPhone || whatsapp} o envía tu hoja de vida a ${email}.`}
          />
          <div className="mt-10">
            <JobOpenings jobs={jobs} />
          </div>
        </section>
      )}

      <section className="section-container pb-16">
        <div className="mx-auto max-w-3xl">
          <HrForm areas={areas} />
        </div>
      </section>
    </div>
  );
}
