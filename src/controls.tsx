import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
  type InputHTMLAttributes,
} from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, X } from "lucide-react";

export function Busy({ children }: { children: ReactNode }) {
  return (
    <span className="busy" role="status">
      <LoaderCircle className="spin" size={19} aria-hidden />
      {children}
    </span>
  );
}
export function Action({
  children,
  loading,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: string }) {
  return (
    <button
      type="button"
      {...props}
      disabled={!!loading || props.disabled}
      className={"primary launch " + (props.className ?? "")}
    >
      {loading ? <Busy>{loading}</Busy> : children}
    </button>
  );
}
export function Card({ children }: { children: ReactNode }) {
  return <section className="glass">{children}</section>;
}
export function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  const Icon = error ? AlertCircle : CheckCircle2;
  return (
    <div
      className={"notice " + (error ? "issue" : "")}
      role={error ? "alert" : "status"}
    >
      <Icon size={18} aria-hidden />
      {children}
    </div>
  );
}
export function Field({
  caption,
  icon,
  end,
  problem,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  caption: string;
  icon: ReactNode;
  end?: ReactNode;
  problem?: string;
}) {
  return (
    <div className="field">
      <label htmlFor={props.name}>{caption}</label>
      <div className="entry">
        {icon}
        <input
          id={props.name}
          {...props}
          aria-invalid={!!problem}
          aria-describedby={problem ? props.name + "-hint" : undefined}
        />
        {end}
      </div>
      {problem && (
        <span id={props.name + "-hint"} role="alert">
          {problem}
        </span>
      )}
    </div>
  );
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="modal-heading" onCancel={close}>
      <div className="row">
        <h2 id="modal-heading">{title}</h2>
        <button type="button" aria-label="Cerrar" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Avatar({ index = 0 }: { index?: number }) {
  return (
    <img
      alt=""
      width="44"
      className="rounded-full"
      style={{ filter: "hue-rotate(" + index * 72 + "deg)" }}
      src="/player.svg"
    />
  );
}
export function Avatars({
  index,
  pick,
}: {
  index: number;
  pick: (i: number) => void;
}) {
  return (
    <fieldset>
      <legend>Tu avatar</legend>
      <div className="avatars">
        {["Violeta", "Rosa", "Ámbar", "Verde", "Azul"].map((name, i) => (
          <button
            type="button"
            key={i}
            aria-label={"Avatar " + name}
            aria-pressed={index === i}
            onClick={() => pick(i)}
          >
            <Avatar index={i} />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
