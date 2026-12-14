/**
 * Capa decorativa de fondo (estrellas + rejilla + viñeta).
 * Server component: solo CSS, sin listeners ni repaint por cursor.
 */
export function SciFiBackdrop() {
  return (
    <div className="scifi-backdrop" aria-hidden="true">
      <div className="scifi-stars scifi-stars-a" />
      <div className="scifi-stars scifi-stars-b" />
      <div className="scifi-grid" />
      <div className="scifi-vignette" />
    </div>
  );
}
