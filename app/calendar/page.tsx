import { CalendarPage } from "@/components/calendar-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Calendar",
  description: "WOWEN calendar component, date states, and interaction guidance.",
  path: "/calendar/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <CalendarPage />
    </>
  );
}
