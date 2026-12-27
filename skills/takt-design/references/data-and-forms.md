# Data and forms

## Collection ownership

Keep raw data and filtering in the app. Apply saved view, query, filters and sorting before pagination. Use stable IDs for selection and key the editor by record ID. Keep the record being inspected independent from a bulk selection. See [page patterns](page-patterns.md) for controlled props.

For a small local collection, DataTable owns simple text search and header sorting. Give it a stable getRowId and plain column values for sorting. Keep host filters outside it. Use DetailPage with DescriptionList for ordered field sections and MultiSelect to choose visible fields. Pass only fields the current user may see. Save the chosen IDs in the host.

Use TokenInput for free text and HuePicker for theme-aware categories. Store the hue key. Use PrintColorField for an explicit document color. Keep signature strokes, image annotations and selected files in the host draft until the save succeeds.

## Editing contract

- Prefill create from context, such as a customer or selected schedule day. Copy values into a draft. Edit in place with InlineEdit for a single independent field, use Sheet for a short task and a dedicated form for coordinated changes.
- Use a real form with a submit Button. Label inputs directly or connect Field through htmlFor and id. Group related controls with FieldSet or FormSection. Use Textarea for notes. Cancel restores the original values and makes no write.
- Use Takt Select for a single choice. Both `options` and `<option>` children open the same picker, with search enabled above eight choices. Use Combobox for remote records and MultiSelect for multiple values. Pass the loader's AbortSignal to the request. Use RadioGroup or CheckboxGroup for visible choices and tiles for configurator options. Label Slider and give valueLabel when units matter.
- Use DatePicker or Calendar with a local YYYY-MM-DD string. Keep time and time zone explicit. Avoid converting a date-only value through UTC. Check crew conflicts against other active jobs and exclude the current job when rescheduling.
- MoneyInput takes valueCents, currency and onValueChange. NumberInput and QuantityInput take nullable numbers. Keep amounts in integer minor units with an explicit rounding rule. Derive line amounts, subtotal, tax and total. Snapshot the quote's rate. Format at display time with the chosen locale. Keep pricing rules in the host.
- Keep blank and zero distinct. Validate required references, ranges and cross-field rules before saving. For FileDropzone, distinguish selected local files from completed uploads.
- Disable repeat submission while pending. Persist related changes together. Clear dirty state only after success. On failure retain the draft and show the next useful action. Reject failed InlineEdit, ActivityFeed and ConfirmDialog callbacks so those controls keep the user's work.

## Example of a single-field assignment

For a fixed crew list, pass options with a value and label. Handle a nullable save even with the clear action disabled. Have `assign` check for visit conflicts and reject with an actionable message before committing the new crew.

```tsx
<InlineEdit
  key={job.id}
  aria-label="Assigned crew"
  value={job.crew}
  options={crews.map((value) => ({ value, label: value }))}
  clearable={false}
  onSave={async (next) => {
    if (!next) throw new Error("Choose a crew.");
    await assign(job.id, next);
  }}
/>
```

If resolving a conflict requires changing both crew and time, put them in the same form and save once.
