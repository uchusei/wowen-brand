import { Button, Checkbox, Radio, Select, Switch, TextArea, TextField } from "@wowen/design-system";
import { componentExamples } from "@/lib/component-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";

export function InputsPage() {
  return (
    <>
      <PageIntro title="Inputs">Text fields and selection controls for WOWEN interfaces.</PageIntro>

      <ComponentSection id="form-controls" title="Form controls" description="Use persistent labels and neutral borders.">
        <div className="inputs-demo-grid">
          <section className="component-fieldset">
            <header className="component-fieldset-header"><h3 className="text-heading-16">Text fields</h3></header>
            <div className="component-fieldset-body">
              <div className="form-section form-example-grid">
                <TextField label="Name" autoComplete="off" defaultValue="Emma Hager" />
                <TextField label="Email" type="email" autoComplete="off" defaultValue="emma@wowen.se" />
                <TextField label="Password" type="password" autoComplete="off" defaultValue="wowen-system" />
                <Select label="Role" defaultValue="design">
                  <option value="design">Design</option>
                  <option value="engineering">Engineering</option>
                  <option value="operations">Operations</option>
                </Select>
                <TextField label="Website" className="form-example-wide" prefix="https://" defaultValue="wowen.se" />
                <TextArea label="Description" className="form-example-wide" defaultValue="A short, useful description." />
              </div>
            </div>
            <footer className="component-fieldset-footer component-fieldset-footer-actions"><Button>Save changes</Button></footer>
          </section>

          <section className="component-fieldset">
            <header className="component-fieldset-header"><h3 className="text-heading-16">Selection controls</h3></header>
            <div className="selection-control-layout">
              <fieldset className="selection-control-group">
                <legend className="form-label text-label-14 text-weight-medium">Checkbox</legend>
                <div className="selection-control-options">
                  <Checkbox label="Product updates" defaultChecked />
                  <Checkbox label="Research invitations" />
                </div>
              </fieldset>
              <fieldset className="selection-control-group">
                <legend className="form-label text-label-14 text-weight-medium">Radio</legend>
                <div className="selection-control-options">
                  <Radio label="Private" name="visibility" value="private" defaultChecked />
                  <Radio label="Public" name="visibility" value="public" />
                </div>
              </fieldset>
              <fieldset className="selection-control-group">
                <legend className="form-label text-label-14 text-weight-medium">Toggle</legend>
                <div className="selection-control-options"><Switch label="Notifications" defaultChecked /></div>
              </fieldset>
            </div>
          </section>
        </div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.inputs} />

      <PagePagination current="/inputs/" />
    </>
  );
}
