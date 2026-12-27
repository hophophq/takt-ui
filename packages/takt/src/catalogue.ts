// Shared by the package registry, reference, galleries, search and review queue.
// Strings at the top level own a topic. Nested strings are typed companions.
type Branch = string | { name: string; recipe: boolean; children: Branch[] };
const topic = (name: string, ...children: Branch[]) => ({
  name,
  recipe: false,
  children,
});
const recipe = (name: string, ...children: Branch[]) => ({
  name,
  recipe: true,
  children,
});

export const sections = {
  core: {
    title: "Core components",
    gallery: "components",
    groups: {
      Layout: [
        "Divider",
        topic("Page", topic("PageHeader", recipe("SectionHeader"))),
        "ResizablePanel",
        topic("SidePanel", recipe("DockedPanel")),
        "Stack",
      ],
      Actions: [
        topic(
          "Button",
          "Chip",
          recipe("ActionTile", "ActionTileLink", "ActionTiles"),
          recipe("AskButton"),
        ),
        topic("ButtonGroup", "SplitButton"),
        "CopyButton",
        "DragHandle",
        topic("IconButton", recipe("CallControl")),
        topic(
          "SegmentedControl",
          recipe("CheckAnswerControl", "CheckAnswerTag"),
          recipe("MapSourcePicker"),
        ),
        "ToggleGroup",
        "Toolbar",
      ],
      Navigation: [
        "Breadcrumbs",
        "Pagination",
        topic("Stepper", "StageMeter"),
        "Tabs",
        topic("TextLink", recipe("BackLink")),
        "Tree",
      ],
      Disclosure: ["Accordion", "Collapsible"],
      Forms: [
        "Checkbox",
        "CheckboxGroup",
        "Field",
        topic("FieldRows", recipe("ChoiceListEditor")),
        topic("FieldSet", "FormSection"),
        "InlineEdit",
        topic(
          "Input",
          "Textarea",
          "TitleInput",
          "SecretInput",
          "NumberInput",
          "QuantityInput",
          "MoneyInput",
          "SuggestInput",
          "TokenInput",
          "SearchToggle",
        ),
        topic("RadioGroup", recipe("OfferList")),
        "Slider",
        "Switch",
      ],
      "Choice fields": [
        "Combobox",
        "HuePicker",
        "MultiSelect",
        topic("Select", "TagSelect", "TimeZoneSelect"),
      ],
      "Dates & time": [
        topic("Calendar", "DateTile"),
        topic("DatePicker", "DateRangePicker"),
        "RelativeTime",
        topic("TimePicker", "TimeRangePicker"),
      ],
      "Data display": [
        topic("Card", recipe("SectionCard"), recipe("Stat")),
        "CodeBlock",
        "CountBadge",
        "DescriptionList",
        topic("Kbd", "Shortcut"),
        "List",
        "Table",
        topic(
          "Tag",
          "StatusDot",
          recipe("EventStatusLegend"),
          recipe("Mention"),
          recipe("VerificationBadge"),
        ),
        "Timeline",
      ],
      Feedback: [
        "Callout",
        "EmptyState",
        topic(
          "Progress",
          "ProgressRing",
          recipe("ProgressPill"),
          recipe("SunMeter"),
        ),
        "Skeleton",
        topic("Spinner", recipe("LoadingState", recipe("ShimmerText"))),
        "Toast",
      ],
      Overlays: [
        "CommandMenu",
        "ContextMenu",
        topic("Dialog", "ConfirmDialog"),
        "HoverCard",
        topic(
          "Menu",
          "MenuAccount",
          "MenuCheckboxItem",
          "MenuFooter",
          "MenuLabel",
          "MenuRadioItem",
          "MenuSub",
        ),
        "Popover",
        "Sheet",
        "Tooltip",
      ],
      Media: [
        topic("Avatar", "AvatarGroup", recipe("AppLogo")),
        topic("Carousel", recipe("FlowShowcase")),
        topic("Icon", recipe("BrandIcon")),
        "Image",
        "Lightbox",
      ],
      Files: [
        "FileDropzone",
        topic("FileList", "Thumbnail", recipe("FileGrid")),
        topic("FileTrigger", recipe("PhotoCapture")),
      ],
    },
  },
  specialized: {
    title: "Specialized components",
    gallery: "components",
    groups: {
      Brand: ["BrandTheme", "Illustration", "Logo", "Orbit"],
      Charts: [
        topic(
          "ChartContainer",
          "ChartDataTable",
          "ChartLegend",
          "ChartLegendContent",
          "ChartTooltip",
          "ChartTooltipContent",
        ),
        "FunnelChart",
        "Sparkline",
      ],
      Codes: ["Barcode"],
      Drawing: ["ImageAnnotator", "SignaturePad"],
      Writing: [
        "HtmlEditor",
        topic("Markdown", "MarkdownInline"),
        topic(
          "RichTextEditor",
          topic("PaletteGroup", "PaletteItem"),
          "RichTextToolbar",
          recipe("DocumentEditor"),
        ),
        "TextDiff",
      ],
      Messaging: [topic("EmojiPicker", "EmojiButton")],
      Scheduling: [
        "MonthCalendar",
        topic("ResourceTimeline", "DayStrip", recipe("ResourceGantt")),
        topic("WeekCalendar", "CalendarToolbar"),
      ],
      "Maps & fleet": [
        "AppleLookAround",
        "AppleSolarMap",
        "MapView",
        "SolarModuleImage",
        "SolarPanelMap",
        "SolarPanelMap3D",
        "Vehicle",
      ],
      Energy: ["EnergyMixRing", "StringSummary"],
      Print: ["PrintColorField"],
      Presentations: [
        topic("Slide", "SlideFrame", "SlideLattice", recipe("SlideStats")),
      ],
    },
  },
  blocks: {
    title: "Blocks",
    gallery: "blocks",
    groups: {
      "Page actions": [
        "ActionBar",
        topic("SaveBar", "SaveStatus"),
        "SelectionBar",
      ],
      "Form editing & selection": [
        "ErrorSummary",
        "OptionalFields",
        "OptionList",
        "AddressFields",
        "AddressSearchInput",
      ],
      "Form builder": [
        "FormOutline",
        topic("IntakeFormStep", "IntakeFormEnding", "IntakeFormIntro"),
      ],
      "Records, tables & filters": [
        topic("DataTable", "ColumnVisibility"),
        "DataToolbar",
        topic("FilterMenu", topic("FilterChips", "FilterChip")),
        "SavedViews",
        "KanbanBoard",
      ],
      "History & notifications": [
        "ActivityFeed",
        "ActivityLog",
        "EventLog",
        "NotificationInbox",
        "WorkingState",
      ],
      "Field work": [
        topic("Checklist", "InspectionChecklist"),
        topic("MeasurementGrid", "LimitHint", "ResultBadge"),
      ],
      Scheduling: [
        topic("BookingScheduler", "BookingConfirmation", "BookingSummary"),
        "DateTimeRangeField",
        "RecurrenceEditor",
        topic("RouteMap", "RouteList"),
        "SlotPicker",
        "SuggestionList",
        "WeeklyHoursEditor",
      ],
      "Quoting & signing": ["CostBreakdown", "MarginHint", "DocumentSignature"],
      "Media & publishing": [topic("ImageGallery", "ImageGrid")],
      Communication: [
        topic("CallJoinPanel", "CallJoinRequest"),
        "CallLayout",
        "Message",
        topic("MessageComposer", "ComposerFileList"),
        topic("MessageList", "NewItemsPill"),
        topic("VideoGrid", "VideoTile"),
      ],
      "AI & assistant": [
        topic("AskCard", "AskTile", "ReviewPill", recipe("ReviewQueue")),
        topic("AssistantActivity", "AgentStatus"),
        "AssistantBar",
        "AssistantComposer",
        "AssistantMessage",
        "AssistantQuestion",
        "PromptSuggestions",
        topic("ProposedChange", recipe("ProposedChangeStack")),
        topic("VoiceSession", "VoiceLevel"),
      ],
      "Settings & permissions": [
        topic("OptionCard", "OptionRow"),
        "AccessMatrix",
      ],
      "Integration setup": [
        topic("ConnectDialog", "ConnectionChecks", "PermissionList"),
        topic("IntegrationCard", "ConnectionStatus", "IntegrationHeader"),
      ],
    },
  },
  layouts: {
    title: "Layouts",
    gallery: "layouts",
    groups: {
      "Page layouts": [
        "AppShell",
        "FolderNav",
        "MobileNav",
        "ListPage",
        "DetailPage",
        "RecordHeader",
        "SettingsSection",
        topic("FlowLayout", "FlowActions", "FlowHeader"),
      ],
    },
  },
  examples: {
    title: "Examples",
    gallery: "examples",
    groups: {
      "Component examples": [
        topic("AssemblyCanvas", "AssemblyCard", "ConnectionPulse"),
        topic(
          "CallScreen",
          "CallControls",
          "CallEnded",
          "CallNotice",
          "CallRating",
          "CallStatus",
        ),
        "DailyBriefing",
        "DevicePreview",
        "HopGame",
        "NotFoundPage",
        "SitePreview",
      ],
    },
  },
} as const;

export type Section = keyof typeof sections;
export type Gallery = (typeof sections)[Section]["gallery"];
export const sectionIds = Object.keys(sections) as Section[];
export type Placement = {
  section: Section;
  category: string;
  role:
    | "Core"
    | "Specialist"
    | "Block"
    | "Layout"
    | "Example"
    | "Companion"
    | "Recipe";
  path: string[];
};
const roles = {
  core: "Core",
  specialized: "Specialist",
  blocks: "Block",
  layouts: "Layout",
  examples: "Example",
} as const;
const index = new Map<string, Placement>();
const members = new Map<string, string[]>();
export const categories: {
  section: Section;
  name: string;
  roots: string[];
  ids: string[];
}[] = [];
for (const section of sectionIds) {
  for (const [category, branches] of Object.entries(sections[section].groups)) {
    const ids: string[] = [];
    function visit(branch: Branch, parents: string[]): string {
      const { name, children, recipe } =
        typeof branch === "string"
          ? { name: branch, children: [], recipe: false }
          : branch;
      if (index.has(name)) throw Error("Duplicate catalogue entry " + name);
      const path = [...parents, name];
      index.set(name, {
        section,
        category,
        path,
        role: !parents.length
          ? roles[section]
          : recipe
            ? "Recipe"
            : "Companion",
      });
      ids.push(name);
      members.set(
        name,
        children.map((c) => visit(c, path)),
      );
      return name;
    }
    const roots = branches.map((b: Branch) => visit(b, []));
    categories.push({ section, name: category, roots, ids });
  }
}
export function placement(id: string) {
  const item = index.get(id);
  if (!item) throw Error("Missing catalogue entry " + id);
  return item;
}
export function topicMembers(name: string): string[] {
  return [name, ...(members.get(name) ?? []).flatMap(topicMembers)];
}
export function validateCatalogue(names: string[]) {
  const ids = new Set(names);
  for (const name of names) placement(name);
  for (const id of index.keys())
    if (!ids.has(id)) throw Error("Unknown catalogue entry " + id);
  if (ids.size !== names.length) throw Error("Duplicate component in registry");
}
