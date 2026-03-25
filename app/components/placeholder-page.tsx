import { DashboardLayout } from "~/components/dashboard-layout";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <DashboardLayout>
      <section className="rounded-2xl border border-[#abadaf]/15 bg-white p-5 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#005f98] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#595c5e] sm:text-base">
          {description}
        </p>
      </section>
    </DashboardLayout>
  );
}

