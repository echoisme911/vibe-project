// Shared ambient background for non-home routes.
// Same warm-orange + indigo language as the home hero, but quieter.
// Rendered inside the content column (absolute inset-0, z-0).
export function PageBackground() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundColor: "var(--background)",
          backgroundImage:
            "radial-gradient(900px circle at 100% -5%, color-mix(in oklab, var(--accent-orange) 22%, transparent), transparent 55%), radial-gradient(800px circle at -5% 100%, color-mix(in oklab, #6366f1 18%, transparent), transparent 60%), radial-gradient(700px circle at 50% 50%, color-mix(in oklab, var(--accent-orange) 6%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.32]"
        style={{
          backgroundImage:
            "radial-gradient(var(--dot-color) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse 100% 80% at 50% 30%, black 30%, transparent 90%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 100% 80% at 50% 30%, black 30%, transparent 90%)",
        }}
      />
    </>
  );
}
