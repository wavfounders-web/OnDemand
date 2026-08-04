export function DecorativeBlobs({ variant = "light" }: { variant?: "light" | "dark" }) {
  const blue = variant === "light" ? "bg-brand-blue-400/20" : "bg-brand-blue-400/25";
  const green = variant === "light" ? "bg-brand-green-400/20" : "bg-brand-green-400/20";

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className={`absolute -left-24 -top-24 h-80 w-80 rounded-full ${blue} blur-3xl`} />
      <div className={`absolute -right-32 top-1/3 h-96 w-96 rounded-full ${green} blur-3xl`} />
    </div>
  );
}
