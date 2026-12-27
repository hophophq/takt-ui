import { Button } from "./Button.js";
import { Tag } from "./Tag.js";

interface LogRowProps {
  title: string;
  at: string;
  state: "done" | "undone" | "failed" | "succeeded" | "pending" | "retrying";
  onRetry?: () => void;
}

export function LogRow({ title, at, state, onRetry }: LogRowProps) {
  return (
    <div className="tk-between">
      <div>
        {title}
        <small className="tk-subtext">{at}</small>
      </div>
      <Tag
        hue={
          state === "failed" ? "red" : state === "succeeded" ? "green" : "gray"
        }
      >
        {state === "succeeded" ? "OK" : state}
      </Tag>
      {state === "failed" && onRetry && (
        <Button onClick={onRetry}>Retry</Button>
      )}
    </div>
  );
}
