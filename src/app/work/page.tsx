import { Suspense } from "react";
import { getServerSiteSettings, getServerWorkItems, getServerTestimonials } from "@/lib/firestore-server";
import { WorkPageClient } from "./WorkPageClient";

export default async function WorkPage() {
  const [settings, workItems, testimonials] = await Promise.all([
    getServerSiteSettings(),
    getServerWorkItems(),
    getServerTestimonials(),
  ]);

  return (
    <Suspense fallback={
      <div className="flex h-[50vh] items-center justify-center text-muted-text">
        <div className="w-10 h-10 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <WorkPageClient
        settings={settings}
        workItems={workItems}
        testimonials={testimonials}
      />
    </Suspense>
  );
}
