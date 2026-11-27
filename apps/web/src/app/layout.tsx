import type { Metadata } from "next";
import type { ReactNode } from "react";
import { APP_NAME } from "@waypoint/shared";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Career exploration for high school students",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
