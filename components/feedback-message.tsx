import { AlertCircle, CheckCircle2 } from "lucide-react";

type FeedbackMessageProps = {
  kind: "error" | "success";
  message: string;
  theme?: "light" | "dark";
};

export default function FeedbackMessage({ kind, message, theme = "light" }: FeedbackMessageProps) {
  const isError = kind === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;
  const title = isError ? "Une erreur est survenue" : "Action effectuée";
  const colors = theme === "dark"
    ? isError
      ? "border-rose-300/15 bg-rose-950/35 text-rose-100"
      : "border-emerald-300/15 bg-emerald-950/25 text-emerald-100"
    : isError
      ? "border-rose-200 bg-rose-50 text-rose-900"
      : "border-emerald-200 bg-emerald-50 text-emerald-900";
  const iconColors = theme === "dark"
    ? isError ? "text-rose-300" : "text-emerald-300"
    : isError ? "text-rose-700" : "text-emerald-700";

  return (
    <div role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"} className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${colors}`}>
      <Icon aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${iconColors}`} />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 break-words text-sm leading-6 opacity-90">{message}</p>
      </div>
    </div>
  );
}
