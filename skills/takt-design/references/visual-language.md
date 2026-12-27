# Takt visual language

## Frame and rhythm

- Use AppShell once. Choose Page width `wide` or `full` for comparison surfaces, `default` for records and `narrow` for focused forms. Keep sibling headers on the same baseline. Takt's narrow, default and wide maximums are 48, 64 and 80 rem.
- Import `@hophop-ai/takt/styles.css` once to use the included variable Inter. Skip extra font installs and CDN links. If the host already supplies a font, import `@hophop-ai/takt/styles-no-fonts.css` instead and set `--font-inter` to that family on the `.takt` wrapper.
- Use PageHeader or RecordHeader for hierarchy. Prefer medium-weight row labels and quieter secondary text. Reserve large numbers for Stat or a meaningful total. Align amounts to the end and use tabular figures.
- Use Stack with `sm` between actions, `md` between fields, `lg` within a section and `xl` between sections. In supporting layout CSS use the corresponding `--tk-space-*` tokens. Their rhythm is 4, 8, 12, 16, 24 and 32 pixels from xs through 2xl.
- Use the page surface for the main task. Separate neighboring sections with whitespace or Divider. A Card can hold a self-contained summary. Avoid a Card around every heading, list row or nested form. Skip decorative gradients, prominent shadows and heavy outlines.

## Emphasis

Choose one primary action for the current decision. A jobs queue usually leads with New job. A record might lead with Start job. Its editor leads with Save. Keep secondary actions neutral, put infrequent actions in Menu and reserve destructive treatment for destructive decisions. Use ButtonGroup only for actions that belong together.

Use `--tk-surface`, `--tk-surface-2`, `--tk-fill`, `--tk-line`, `--tk-ink` and `--tk-ink-2` for custom layout. Use `--tk-ink-2` for field labels and secondary copy and `--tk-link` for links. Use `--tk-accent` for active text on `--tk-accent-soft`. Pair `--tk-on-accent` with `--tk-accent-fill` or `--tk-accent-fill-hover` for solid actions. Prefer a primary Button. For errors use the field's error prop or `--tk-tag-red-fg`. Check normal text against its actual background at 4.5:1 or better, including hover and selected rows. Check every surface in both themes, including menus, form errors and selections. Avoid hard-coded white panels or black text.

Use the same status mapping in every view. For example, Scheduled uses a neutral Tag, In progress uses info, Completed uses success. Include the label with a StatusDot. Reserve CountBadge for actual totals. Choose icon names from `Icon.names`. Give an IconButton a specific label such as “Edit WO-1048”. Use Tooltip for help, Kbd for one key and Shortcut for a combination. Keep Vehicle in operational maps with heading and accessible labels.
