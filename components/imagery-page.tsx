import { contrastLevels, grainDots, grainOpacity } from "@/lib/photo-style";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { PhotoEditor } from "./photo-editor";
import { SpecTable } from "./spec-table";

const { input, output } = contrastLevels;

const values = [
  { name: "Contrast, input levels", value: `${input.black} – ${input.white}`, use: "Makes dark areas darker and light areas lighter" },
  { name: "Contrast, output levels", value: `${output.black} – ${output.white}`, use: "Keeps black and white soft" },
  { name: "Grain, opacity", value: `${Math.round(grainOpacity * 100)}%`, use: "Color noise in a layer on top of the photo" },
  { name: "Grain, size", value: `1/${grainDots}`, use: "One dot, as a share of the longest side" },
];

export function ImageryPage() {
  return (
    <>
      <PageIntro title="Imagery">WOWEN photos have visible grain and a soft, clear contrast.</PageIntro>

      <ComponentSection
        id="photo-editor"
        title="Photo editor"
        description="Upload a photo to give it the WOWEN image style, then download it in the size you need: 1920 × 1080 for articles and wide surfaces, 1280 × 1280 for square ones. Text and logotypes are placed on top of the grain and stay sharp. Avatars have no grain."
      >
        <PhotoEditor />
      </ComponentSection>

      <ComponentSection id="values" title="Values" description="The same style in another program, such as Photoshop. Contrast comes first and grain last.">
        <SpecTable
          isEven
          label="Image style values"
          columns={["Setting", "Value", "What it does"]}
          rows={values.map(({ name, use, value }) => ({
            name,
            cells: [
              <code className="text-label-12-mono" key="value">{value}</code>,
              <span className="text-label-13" key="use">{use}</span>,
            ],
          }))}
        />
      </ComponentSection>

      <PagePagination current="/imagery/" />
    </>
  );
}
