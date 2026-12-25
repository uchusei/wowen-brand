export type CodeExample = { label: string; code: string };

/** Shown on the component pages. scripts/audit-package.mjs compiles every example against the published package. */
export const componentExamples = {
  inputs: [
    {
      label: "Fields",
      code: `import { Select, TextArea, TextField } from "@wowen/design-system";

<TextField label="Email" name="email" type="email" />
<TextField label="Website" name="website" prefix="https://" />
<Select label="Role" name="role">
  <option>Design</option>
  <option>Engineering</option>
</Select>
<TextArea label="Description" name="description" />`,
    },
    {
      label: "Selection controls",
      code: `import { Checkbox, Radio, Switch } from "@wowen/design-system";

<Checkbox label="Product updates" name="updates" defaultChecked />
<Radio label="Private" name="visibility" value="private" defaultChecked />
<Radio label="Public" name="visibility" value="public" />
<Switch label="Notifications" name="notifications" />`,
    },
  ],
  badge: [
    {
      label: "Badge and pill",
      code: `import { Badge, Pill } from "@wowen/design-system";

<Badge>Beta</Badge>
<Badge variant="signal" size="small">Ready</Badge>

<Pill>Filter</Pill>
<Pill as="a" href="/colors/" variant="signal">View colors</Pill>`,
    },
  ],
  banner: [
    {
      label: "Banner",
      code: `import { Banner, Button } from "@wowen/design-system";

<Banner
  aria-label="Announcement"
  title="New"
  action={<Button as="a" href="/repository-graphics/" variant="secondary">View templates</Button>}
>
  Repository templates are available.
</Banner>

<Banner aria-label="Important status" title="Important" variant="inverse">
  Review access before sharing.
</Banner>`,
    },
  ],
  breadcrumbs: [
    {
      label: "Breadcrumbs",
      code: `import { Breadcrumbs } from "@wowen/design-system";

<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Components", href: "/inputs/" },
    { label: "Breadcrumbs", href: "/breadcrumbs/" },
  ]}
/>`,
    },
  ],
  button: [
    {
      label: "Button",
      code: `import { Button } from "@wowen/design-system";
import { Plus } from "@wowen/design-system/icons";

<Button type="submit">Save changes</Button>
<Button variant="secondary"><Plus />Create</Button>
<Button variant="tertiary" size="small">Cancel</Button>
<Button variant="secondary" iconOnly aria-label="Create"><Plus /></Button>
<Button as="a" href="/colors/">View colors</Button>`,
    },
  ],
  calendar: [
    {
      label: "Calendar",
      code: `import { addDays, Calendar, currentDate } from "@wowen/design-system";

<Calendar
  min={currentDate()}
  max={addDays(currentDate(), 30)}
  onValueChange={(date) => console.log(date)}
/>`,
    },
    {
      label: "Date range",
      code: `import { RangeCalendar } from "@wowen/design-system";

<RangeCalendar
  presets={[{ label: "Launch week", start: "2026-10-05", end: "2026-10-11" }]}
  onValueChange={({ start, end }) => console.log(start, end)}
/>`,
    },
  ],
  loadingDots: [
    {
      label: "Loading dots",
      code: `import { LoadingDots } from "@wowen/design-system";

<span aria-live="polite">Saving <LoadingDots /></span>`,
    },
  ],
} as const satisfies Record<string, readonly CodeExample[]>;
