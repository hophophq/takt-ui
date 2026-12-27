"use client";
import { type ReactNode, useState } from "react";
import { Button } from "./Button.js";
import { LogRow } from "./LogRow.js";
import { CheckboxGroup } from "./Choices.js";
import { CountBadge, StatusLine } from "./Indicators.js";
import { Icon, type IconProps } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { ProposedChange, type ProposedChangeProps } from "./ProposedChange.js";
import { Orbit } from "./Brand.js";
import { MessageComposer, type MessageComposerProps } from "./Messages.js";
import { ShimmerText, LoadingState } from "./Setup.js";

export interface AskButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
}
export function AskButton({
  onClick,
  label = "Ask",
  disabled = false,
}: AskButtonProps) {
  return (
    <Button icon="sparkles" onClick={onClick} disabled={disabled}>
      {label}
    </Button>
  );
}

export interface AskTileProps {
  icon?: IconProps["name"];
  size?: number;
}
export function AskTile({ icon = "sparkles", size = 36 }: AskTileProps) {
  return (
    <span className="tk-ask-tile" style={{ width: size, height: size }}>
      <Icon name={icon} size={size * 0.55} />
    </span>
  );
}

export interface AskCardProps {
  title: string;
  description: string;
  icon?: IconProps["name"];
  onApply: () => void;
  onDismiss: () => void;
  busy?: boolean;
}
export function AskCard({
  title,
  description,
  icon = "task",
  onApply,
  onDismiss,
  busy = false,
}: AskCardProps) {
  return (
    <div className="tk-slab">
      <div className="tk-lineup">
        <AskTile icon={icon} />
        <strong>{title}</strong>
      </div>
      {description}
      <div className="tk-lineup">
        <Button variant="primary" loading={busy} onClick={onApply}>
          Approve
        </Button>
        <Button disabled={busy} onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
    </div>
  );
}

export interface ReviewPillProps {
  count: number;
  onClick: () => void;
  label?: string;
}
export function ReviewPill({
  count,
  onClick,
  label = "Review",
}: ReviewPillProps) {
  if (!count) return null;
  return (
    <Button className="tk-chip" onClick={onClick} icon="clipboard">
      {label}
      <CountBadge tone="accent">{count}</CountBadge>
    </Button>
  );
}

export interface ReviewQueueProps {
  items: readonly (AskCardProps & { id: string })[];
  emptyText?: string;
  title?: string;
}
export function ReviewQueue({
  items,
  emptyText = "All caught up",
  title = "Pending review",
}: ReviewQueueProps) {
  if (!items.length) return <span role="status">{emptyText}</span>;
  return (
    <div className="tk-pile">
      <strong>
        {title} · {items.length}
      </strong>
      <AskCard {...items[0]} />
    </div>
  );
}

export interface AgentStatusProps {
  state: "working" | "waiting" | "paused" | "failed" | "limited";
  detail?: string;
}
export function AgentStatus({ state, detail }: AgentStatusProps) {
  return (
    <StatusLine
      busy={state === "working"}
      hue={state === "failed" ? "red" : "amber"}
    >
      {state} {detail}
    </StatusLine>
  );
}

export interface ActivityLogProps {
  items: readonly {
    id: string;
    text: string;
    at: string;
    status: "done" | "undone" | "failed";
    onRetry?: () => void;
  }[];
  title?: string;
}
export function ActivityLog({ items, title = "Activity" }: ActivityLogProps) {
  return (
    <section className="tk-pile">
      <b>{title}</b>
      {items.map((i) => (
        <LogRow
          key={i.id}
          title={i.text}
          at={i.at}
          state={i.status}
          onRetry={i.onRetry}
        />
      ))}
    </section>
  );
}

export interface DailyBriefingProps {
  text: string;
  figures?: readonly { label: string; value: string }[];
  isWriting?: boolean;
  onListen?: () => void;
}
export function DailyBriefing({
  text,
  figures,
  isWriting = false,
  onListen,
}: DailyBriefingProps) {
  return (
    <div className="tk-slab">
      {isWriting ? (
        <LoadingState label="Preparing summary…" />
      ) : (
        <>
          {text}
          {figures?.map((i) => (
            <div className="tk-between" key={i.label}>
              <span className="tk-subtext">{i.label}</span>
              {i.value || "—"}
            </div>
          ))}
          {onListen && (
            <Button icon="play" onClick={onListen}>
              Listen
            </Button>
          )}
        </>
      )}
    </div>
  );
}

export interface AssistantMessageProps {
  role: "assistant" | "user";
  children: ReactNode;
  actions?: ReactNode;
}
export function AssistantMessage({
  role,
  children,
  actions,
}: AssistantMessageProps) {
  return (
    <div
      className="tk-pile"
      style={{ alignItems: role === "user" ? "end" : "start" }}
    >
      <div className={role === "user" ? "tk-inset tk-screen" : "tk-pile"}>
        {children}
      </div>
      {actions}
    </div>
  );
}

export interface AssistantActivityProps {
  steps: readonly string[];
  running?: boolean;
}
export function AssistantActivity({
  steps,
  running = false,
}: AssistantActivityProps) {
  return (
    <details>
      <summary>
        {running ? (
          <ShimmerText text={steps.at(-1) ?? "Working…"} />
        ) : (
          steps.length + " steps"
        )}
      </summary>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
    </details>
  );
}

export interface ProposedChangeStackProps {
  items: readonly (ProposedChangeProps & { id: string })[];
  title?: string;
}
export function ProposedChangeStack({
  items,
  title = "Proposed changes",
}: ProposedChangeStackProps) {
  return (
    <section className="tk-pile">
      <b>{title}</b>
      {items.map((i) => (
        <ProposedChange key={i.id} {...i} />
      ))}
    </section>
  );
}

export interface AssistantQuestionProps {
  question: string;
  options: readonly { value: string; label: string }[];
  onAnswer: (values: string[]) => void;
  multiple?: boolean;
}
export function AssistantQuestion({
  question,
  options,
  onAnswer,
  multiple = false,
}: AssistantQuestionProps) {
  const [selected, set] = useState<string[]>([]);
  return (
    <div className="tk-slab">
      <strong>{question}</strong>
      {multiple ? (
        <>
          <CheckboxGroup
            aria-label={question}
            options={options}
            value={selected}
            onChange={set}
          />
          <Button
            disabled={!selected.length}
            onClick={() => onAnswer(selected)}
          >
            Continue
          </Button>
        </>
      ) : (
        options.map((o) => (
          <Button key={o.value} onClick={() => onAnswer([o.value])}>
            {o.label}
          </Button>
        ))
      )}
    </div>
  );
}

export interface AssistantComposerProps {
  onSend: MessageComposerProps["onSend"];
  running?: boolean;
  onStop?: () => void;
  placeholder?: string;
  onVoice?: () => void;
}
export function AssistantComposer({
  onSend,
  running = false,
  onStop,
  placeholder = "Ask a question",
  onVoice,
}: AssistantComposerProps) {
  return (
    <div className="tk-pile">
      <MessageComposer
        onSend={onSend}
        disabled={running}
        placeholder={placeholder}
      >
        {onVoice && (
          <IconButton icon="microphone" label="Voice" onClick={onVoice} />
        )}
      </MessageComposer>
      {running && (
        <div className="tk-between">
          <AgentStatus state="working" />
          {onStop && <Button onClick={onStop}>Stop</Button>}
        </div>
      )}
    </div>
  );
}

export interface AssistantBarProps {
  onOpen: () => void;
  onVoice?: () => void;
  label?: string;
  disabled?: boolean;
}
export function AssistantBar({
  onOpen,
  onVoice,
  label = "Ask assistant",
  disabled = false,
}: AssistantBarProps) {
  return (
    <div className="tk-lineup tk-inset">
      <AskButton onClick={onOpen} label={label} disabled={disabled} />
      {onVoice && (
        <IconButton
          disabled={disabled}
          icon="waveform"
          label="Voice"
          onClick={onVoice}
        />
      )}
    </div>
  );
}

export interface VoiceLevelProps {
  value: number;
  label?: string;
}
export function VoiceLevel({ value, label = "Voice level" }: VoiceLevelProps) {
  const n = Math.min(1, Math.max(0, value));
  return (
    <div
      className="tk-lineup tk-center"
      style={{ height: 40, gap: 3 }}
      role="meter"
      aria-label={label}
      aria-valuenow={n}
      aria-valuemin={0}
      aria-valuemax={1}
    >
      {[8, 14, 24, 16, 34, 22, 12, 16, 8].map((h, i) => (
        <span
          key={i}
          style={{
            width: 4,
            height: 4 + n * h,
            borderRadius: 4,
            background: "var(--tk-accent)",
          }}
        />
      ))}
    </div>
  );
}

export interface VoiceSessionProps {
  state: "listening" | "thinking" | "speaking";
  value: number;
  onEnd: () => void;
  transcript?: string;
}
export function VoiceSession({
  state,
  value,
  onEnd,
  transcript,
}: VoiceSessionProps) {
  return (
    <div className="tk-slab tk-center">
      <Orbit animated={state === "thinking"}>
        <VoiceLevel value={value} />
      </Orbit>
      <span role="status">{state}</span>
      {transcript}
      <Button variant="danger" onClick={onEnd}>
        End session
      </Button>
    </div>
  );
}

export interface PromptSuggestionsProps {
  items: readonly { label: string; prompt?: string; description?: string }[];
  onSelect: (prompt: string) => void;
  layout?: "cards" | "chips";
}
export function PromptSuggestions({
  items,
  onSelect,
  layout = "cards",
}: PromptSuggestionsProps) {
  return (
    <div className={layout === "cards" ? "tk-matrix" : "tk-lineup"}>
      {items.map((i) => (
        <button
          type="button"
          className={
            layout === "cards" ? "tk-slab tk-suggestion" : "tk-row-button"
          }
          key={i.label}
          onClick={() => onSelect(i.prompt ?? i.label)}
        >
          {i.label}
          {layout === "cards" && <small>{i.description}</small>}
        </button>
      ))}
    </div>
  );
}
