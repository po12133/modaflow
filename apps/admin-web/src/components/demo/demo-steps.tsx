const STEPS = [
  "Registra en la web una cuenta solo para la demo (por ejemplo demo@tu-dominio) y crea su tienda.",
  "Abre esa tienda en Negocios y pulsa «Convertir en demo»: queda con el plan Demo, sin vencimiento y sin límites diarios mientras la preparas.",
  "Entra con esa cuenta y carga productos, fotos, ventas y el catálogo como quieras que lo vean los visitantes.",
  "Vuelve aquí, pulsa «Guardar como base» y luego «Publicar».",
];

export function DemoSteps() {
  return (
    <section aria-labelledby="demo-steps" className="rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="demo-steps" className="font-extrabold">
        Cómo preparar la demo
      </h2>
      <ol className="mt-2 grid list-decimal gap-1.5 pl-5 text-sm text-ink-2">
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted-foreground">
        Publicada, cualquiera entra sin contraseña con «Panel demo» y ve la tienda con «Catálogo demo». Puede crear hasta 20 productos y 10 análisis con IA por
        día; no puede cambiar la contraseña ni comprar planes. Cada noche a las 03:00 (La Paz) la tienda vuelve a su base.
      </p>
    </section>
  );
}
