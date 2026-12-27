import { SlideStats } from "@hophop-ai/takt";

export function SlideStatsBasicDemo() {
  return (
    <SlideStats
      title="April"
      items={[
        { label: "Visits", value: "42" },
        { label: "Installs", value: "12" },
      ]}
    />
  );
}
