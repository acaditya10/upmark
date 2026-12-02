import { cache } from "react";
import { getAdminDb } from "./firebase-admin";
import type { CaseStudy, WorkItem, Service, Lead, SiteSettings, Testimonial } from "@/types";

/**
 * Server-only Firestore functions using the Firebase Admin SDK.
 * These are wrapped with React `cache()` so the same data is fetched
 * only once per request, even when called from multiple components.
 *
 * IMPORTANT: This file must only be imported from Server Components.
 */

// ─── Settings ───────────────────────────────────────────────

export const getServerSiteSettings = cache(async (): Promise<SiteSettings | null> => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("settings").doc("global").get();
    if (!snapshot.exists) return null;
    const data = snapshot.data() as SiteSettings;
    // Serialize Firestore Timestamps to plain values for Client Components
    return serializeTimestamps(data) as SiteSettings;
  } catch (error) {
    console.error("Error fetching site settings (server):", error);
    return null;
  }
});

// ─── Case Studies ───────────────────────────────────────────

export const getServerCaseStudies = cache(async (): Promise<CaseStudy[]> => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("case_studies").orderBy("createdAt", "desc").get();
    return snapshot.docs.map((d) => serializeTimestamps({ id: d.id, ...d.data() }) as CaseStudy);
  } catch (error) {
    console.error("Error fetching case studies (server):", error);
    return [];
  }
});

// ─── Work Items ─────────────────────────────────────────────

export const getServerWorkItems = cache(async (): Promise<WorkItem[]> => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("work").orderBy("createdAt", "desc").get();
    return snapshot.docs.map((d) => serializeTimestamps({ id: d.id, ...d.data() }) as WorkItem);
  } catch (error) {
    console.error("Error fetching work items (server):", error);
    return [];
  }
});

// ─── Services ───────────────────────────────────────────────

export const getServerServices = cache(async (): Promise<Service[]> => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("services").orderBy("createdAt", "desc").get();
    return snapshot.docs.map((d) => serializeTimestamps({ id: d.id, ...d.data() }) as Service);
  } catch (error) {
    console.error("Error fetching services (server):", error);
    return [];
  }
});

// ─── Testimonials ───────────────────────────────────────────

export const getServerTestimonials = cache(async (): Promise<Testimonial[]> => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("testimonials").orderBy("createdAt", "desc").get();
    return snapshot.docs.map((d) => serializeTimestamps({ id: d.id, ...d.data() }) as Testimonial);
  } catch {
    // Fallback without orderBy in case composite index is missing
    try {
      const db = getAdminDb();
      const snapshot = await db.collection("testimonials").get();
      return snapshot.docs
        .map((d) => serializeTimestamps({ id: d.id, ...d.data() }) as Testimonial)
        .sort((a, b) => {
          const aTime = typeof a.createdAt === "string" ? new Date(a.createdAt).getTime() : 0;
          const bTime = typeof b.createdAt === "string" ? new Date(b.createdAt).getTime() : 0;
          return bTime - aTime;
        });
    } catch (error) {
      console.error("Error fetching testimonials (server):", error);
      return [];
    }
  }
});

export const getServerFeaturedTestimonials = cache(async (): Promise<Testimonial[]> => {
  try {
    const all = await getServerTestimonials();
    const featured = all.filter((t) => t.featured === true);
    if (featured.length > 0) return featured;
    return all
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      .slice(0, 3);
  } catch (error) {
    console.error("Error fetching featured testimonials (server):", error);
    return [];
  }
});

// ─── Leads ──────────────────────────────────────────────────

export const getServerLeads = cache(async (): Promise<Lead[]> => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("leads").orderBy("createdAt", "desc").get();
    return snapshot.docs.map((d) => serializeTimestamps({ id: d.id, ...d.data() }) as Lead);
  } catch (error) {
    console.error("Error fetching leads (server):", error);
    return [];
  }
});

// ─── Timestamp Serialization Helper ─────────────────────────

/**
 * Recursively converts Firestore Timestamp objects to ISO strings.
 * This is needed because Firestore Timestamps have toJSON methods
 * which are not serializable across the Server→Client Component boundary.
 */
function serializeTimestamps(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj;

  // Firestore Timestamp: has toDate() and seconds/nanoseconds
  if (typeof obj === "object" && typeof (obj as Record<string, unknown>).toDate === "function") {
    return ((obj as { toDate: () => Date }).toDate()).toISOString();
  }

  // Firestore Timestamp from Admin SDK: has _seconds and _nanoseconds
  if (typeof obj === "object" && "_seconds" in obj && "_nanoseconds" in obj) {
    const ts = obj as { _seconds: number; _nanoseconds: number };
    return new Date(ts._seconds * 1000).toISOString();
  }

  if (Array.isArray(obj)) {
    return obj.map(serializeTimestamps);
  }

  if (typeof obj === "object") {
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      result[key] = serializeTimestamps((obj as Record<string, unknown>)[key]);
    }
    return result;
  }

  return obj;
}
