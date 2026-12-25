import { componentExamples } from "@/lib/component-examples";
import { CompactCalendar, DefaultCalendar, DefaultRangeCalendar, LimitedCalendar, PresetCalendar, SmallCalendar } from "./calendar-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";

export function CalendarPage() {
  return (
    <>
      <PageIntro title="Calendar">Choose a single date or a date range.</PageIntro>

      <ComponentSection id="default" title="Default" description="Arrow keys move between days, Page Up and Page Down between months.">
        <div className="component-preview"><DefaultCalendar /></div>
      </ComponentSection>
      <ComponentSection id="range" title="Date range">
        <div className="component-preview"><DefaultRangeCalendar /></div>
      </ComponentSection>
      <ComponentSection id="sizes" title="Sizes">
        <div className="component-preview">
          <div className="calendar-comparison"><SmallCalendar /><DefaultCalendar /></div>
        </div>
      </ComponentSection>
      <ComponentSection id="presets" title="Presets">
        <div className="component-preview"><PresetCalendar /></div>
      </ComponentSection>
      <ComponentSection id="compact" title="Compact">
        <div className="component-preview"><CompactCalendar /></div>
      </ComponentSection>
      <ComponentSection id="limits" title="Date limits" description="Dates outside the approved interval remain visible but unavailable.">
        <div className="component-preview"><LimitedCalendar /></div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.calendar} />

      <PagePagination current="/calendar/" />
    </>
  );
}
