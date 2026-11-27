export type PartnerOrganisation = {
  name: string;
  logoEmoji: string;
  blurb: string;
  contactEmail: string;
  website: string;
};

export type PartnerActivityStat = {
  activityId: string;
  title: string;
  saved: number;
  completed: number;
  students: number;
};

export type PartnerViewProps = {
  locale: "en" | "vi";
  organisation: PartnerOrganisation | null;
  stats: PartnerActivityStat[];
};

export function PartnerView(props: PartnerViewProps) {
  throw new Error(`PartnerView not implemented (${props.organisation?.name ?? "none"})`);
}
