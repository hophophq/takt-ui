"use client";
import { type ReactNode, useRef, useEffect } from "react";
import { Avatar } from "./Avatar.js";
import { Button } from "./Button.js";
import { Icon, type IconProps } from "./Icon.js";
import { IconButton, type IconButtonProps } from "./IconButton.js";
import { StatusDot } from "./Indicators.js";

export interface VideoTileProps {
  name: string;
  stream?: MediaStream;
  muted?: boolean;
  cameraOff?: boolean;
  raisedHand?: boolean;
  local?: boolean;
}
export function VideoTile({
  name,
  stream,
  muted = true,
  cameraOff = false,
  raisedHand = false,
  local = false,
}: VideoTileProps) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    return () => {
      video.srcObject = null;
    };
  }, [stream]);
  return (
    <div className="tk-screen tk-video">
      {stream ? (
        <video
          ref={ref}
          muted={local || muted}
          autoPlay
          playsInline
          hidden={cameraOff}
        />
      ) : null}
      {(!stream || cameraOff) && <Avatar name={name} size={48} colorful />}
      <span>
        {muted && <Icon name="microphone-off" label="Muted" />} {name}{" "}
        {raisedHand && <Icon name="hand" label="Hand raised" />}
      </span>
    </div>
  );
}

export interface VideoGridProps {
  children: ReactNode;
  label?: string;
}
export function VideoGrid({
  children,
  label = "Participants",
}: VideoGridProps) {
  return (
    <div className="tk-matrix" role="group" aria-label={label}>
      {children}
    </div>
  );
}

/** Large IconButton with optional pressed and end-call states. */
export interface CallControlProps extends Pick<IconButtonProps, "label"> {
  icon: IconProps["name"];
  onClick: () => void;
  pressed?: boolean;
  danger?: boolean;
  disabled?: boolean;
}
export function CallControl({
  label,
  icon,
  onClick,
  pressed,
  danger = false,
  disabled = false,
}: CallControlProps) {
  return (
    <IconButton
      variant={danger ? "danger" : "secondary"}
      size="lg"
      label={label}
      icon={icon}
      onClick={onClick}
      aria-pressed={pressed}
      disabled={disabled}
    />
  );
}

export interface CallControlsProps {
  muted: boolean;
  onMute: (muted: boolean) => void;
  cameraOff: boolean;
  onCamera: (off: boolean) => void;
  onEnd: () => void;
  disabled?: boolean;
}
export function CallControls({
  muted,
  onMute,
  cameraOff,
  onCamera,
  onEnd,
  disabled = false,
}: CallControlsProps) {
  return (
    <div
      role="group"
      aria-label="Call controls"
      className="tk-lineup tk-center"
    >
      <CallControl
        icon={muted ? "microphone-off" : "microphone"}
        label="Mute microphone"
        pressed={muted}
        disabled={disabled}
        onClick={() => onMute(!muted)}
      />
      <CallControl
        icon="video-camera"
        label="Turn camera off"
        pressed={cameraOff}
        disabled={disabled}
        onClick={() => onCamera(!cameraOff)}
      />
      <CallControl label="End call" danger icon="phone-off" onClick={onEnd} />
    </div>
  );
}

export interface CallStatusProps {
  state: "connecting" | "live" | "reconnecting" | "ended";
  time?: string;
}
export function CallStatus({ state, time }: CallStatusProps) {
  return (
    <div role="status" className="tk-lineup">
      <StatusDot
        hue={state === "live" ? "green" : state === "ended" ? "gray" : "amber"}
      />
      {state} {time}
    </div>
  );
}

export interface CallNoticeProps {
  message: string;
  action?: ReactNode;
  tone?: "warning" | "neutral";
}
export function CallNotice({
  message,
  action,
  tone = "neutral",
}: CallNoticeProps) {
  return (
    <div className="tk-lineup tk-inset" role="status">
      <Icon name={tone === "warning" ? "warning" : "info"} />
      {message}
      {action}
    </div>
  );
}

export interface CallLayoutProps {
  children: ReactNode;
  controls: ReactNode;
  aside?: ReactNode;
  title?: string;
}
export function CallLayout({
  children,
  controls,
  aside,
  title = "Call",
}: CallLayoutProps) {
  return (
    <section className="tk-slab">
      <b>{title}</b>
      <div className="tk-matrix">
        {children}
        {aside}
      </div>
      {controls}
    </section>
  );
}

export interface CallScreenProps {
  participants: readonly VideoTileProps[];
  controls: CallControlsProps;
  title?: string;
  aside?: ReactNode;
}
export function CallScreen({
  participants,
  controls,
  title = "Video call",
  aside,
}: CallScreenProps) {
  return (
    <CallLayout
      title={title}
      aside={aside}
      controls={<CallControls {...controls} />}
    >
      <VideoGrid>
        {participants.map((p, i) => (
          <VideoTile key={i} {...p} />
        ))}
      </VideoGrid>
    </CallLayout>
  );
}

export interface CallJoinPanelProps {
  title: string;
  name: string;
  stream?: MediaStream;
  onJoin: () => void;
  busy?: boolean;
}
export function CallJoinPanel({
  title,
  name,
  stream,
  onJoin,
  busy = false,
}: CallJoinPanelProps) {
  return (
    <div className="tk-slab">
      <b>{title}</b>
      <VideoTile local name={name} stream={stream} />
      <Button loading={busy} variant="primary" onClick={onJoin}>
        Join call
      </Button>
    </div>
  );
}

export interface CallJoinRequestProps {
  name: string;
  onChange: (accepted: boolean) => void;
  disabled?: boolean;
}
export function CallJoinRequest({
  name,
  onChange,
  disabled = false,
}: CallJoinRequestProps) {
  return (
    <div className="tk-slab">
      <strong>{name} wants to join</strong>
      <div className="tk-lineup">
        <Button disabled={disabled} onClick={() => onChange(false)}>
          Decline
        </Button>
        <Button
          disabled={disabled}
          variant="primary"
          onClick={() => onChange(true)}
        >
          Admit
        </Button>
      </div>
    </div>
  );
}

export interface CallEndedProps {
  title?: string;
  onJoin?: () => void;
  children?: ReactNode;
}
export function CallEnded({
  title = "Call ended",
  onJoin,
  children,
}: CallEndedProps) {
  return (
    <section className="tk-pile tk-center">
      <Icon name="phone-off" size={32} />
      <strong>{title}</strong>
      {children}
      {onJoin && <Button onClick={onJoin}>Rejoin</Button>}
    </section>
  );
}

export interface CallRatingProps {
  value: number;
  onChange: (rating: number) => void;
  label?: string;
}
export function CallRating({
  value,
  onChange,
  label = "Call quality",
}: CallRatingProps) {
  return (
    <div className="tk-lineup" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <IconButton
          label={i + " out of 5"}
          key={i}
          icon={value >= i ? "star-solid" : "star"}
          aria-pressed={i === value}
          onClick={() => onChange(i)}
        />
      ))}
    </div>
  );
}
