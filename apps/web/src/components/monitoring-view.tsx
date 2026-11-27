export type MonitoringUsage = {
  day: string;
  chats: number;
  maps: number;
  students: number;
};

export type MonitoringError = {
  source: string;
  message: string;
  count: number;
  lastSeen: string;
};

export type MonitoringViewProps = {
  locale: "en" | "vi";
  usage: MonitoringUsage[];
  errors: MonitoringError[];
};

export function MonitoringView(_props: MonitoringViewProps): never {
  throw new Error("not implemented");
}
