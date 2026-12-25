type SegmentedControlProps<Value extends string> = {
  name: string;
  options: readonly { id: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

/** A choice between a few options that are all visible. Place it in a group with a title. */
export function SegmentedControl<Value extends string>({ name, onChange, options, value }: SegmentedControlProps<Value>) {
  return (
    <div className="segmented-control">
      {options.map(({ id, label }) => (
        <label key={id}>
          <input className="visually-hidden" type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} />
          <span className="text-label-14">{label}</span>
        </label>
      ))}
    </div>
  );
}
