import type { ComponentPropsWithRef, ReactNode } from "react";
import { Check } from "./icons/index.js";
import { classNames } from "./polymorphic.js";

export type FieldProps = {
  /** Always visible. A placeholder is not a label. */
  label: ReactNode;
  /** Placement of the whole field. */
  className?: string;
};

function Field({ children, className, label }: FieldProps & { children: ReactNode }) {
  return (
    <label className={classNames("form-field", className)}>
      <span className="form-label text-label-16">{label}</span>
      {children}
    </label>
  );
}

export type TextFieldProps = FieldProps & Omit<ComponentPropsWithRef<"input">, "className" | "prefix"> & {
  /** Fixed text before the value, such as https:// */
  prefix?: string;
};

export function TextField({ className, label, prefix, ...props }: TextFieldProps) {
  const input = <input type="text" {...props} className="form-control text-label-14" />;
  return (
    <Field className={className} label={label}>
      {prefix ? <span className="input-prefix"><span className="text-label-13-mono">{prefix}</span>{input}</span> : input}
    </Field>
  );
}

export type TextAreaProps = FieldProps & Omit<ComponentPropsWithRef<"textarea">, "className">;

export function TextArea({ className, label, ...props }: TextAreaProps) {
  return <Field className={className} label={label}><textarea rows={3} {...props} className="form-control text-label-14" /></Field>;
}

export type ChoiceProps = FieldProps & Omit<ComponentPropsWithRef<"input">, "className" | "type" | "role">;

export function Checkbox({ className, label, ...props }: ChoiceProps) {
  return (
    <label className={classNames("control-checkbox", className)}>
      <input {...props} type="checkbox" />
      <span className="control-indicator"><Check /></span>
      <span className="text-label-13">{label}</span>
    </label>
  );
}

/** Give the radios in one group the same `name`. */
export function Radio({ className, label, ...props }: ChoiceProps) {
  return (
    <label className={classNames("control-radio", className)}>
      <input {...props} type="radio" />
      <span className="control-indicator" />
      <span className="text-label-13">{label}</span>
    </label>
  );
}

/** For a setting that applies immediately. Use Checkbox in a form that is saved. */
export function Switch({ className, label, ...props }: ChoiceProps) {
  return (
    <label className={classNames("control-switch", className)}>
      <input {...props} type="checkbox" role="switch" />
      <span className="switch-track"><span /></span>
      <span className="text-label-13">{label}</span>
    </label>
  );
}
