import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import LandingInteractive from "@/components/LandingInteractive";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let spotsRemaining = 6;
  let cohortLabel = "December Cohort";
  let cutoffText = "December 20";

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase
      .from("cohort_config")
      .select("spots_remaining, cohort_label, cutoff_text")
      .eq("id", 1)
      .single();

    if (data) {
      spotsRemaining = data.spots_remaining;
      cohortLabel = data.cohort_label;
      cutoffText = data.cutoff_text;
    }
  }

  return (
    <LandingInteractive
      spotsRemaining={spotsRemaining}
      cohortLabel={cohortLabel}
      cutoffText={cutoffText}
    />
  );
}
