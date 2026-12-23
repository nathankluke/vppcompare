// =============================================================================
// Bolt Logo
// =============================================================================
// The orange bolt. The same shape is in public/favicon.svg (browser tab), so
// change both together, then rebuild favicon.ico and apple-touch-icon.png.
// =============================================================================

export const BOLT_PATH =
  'M755 122C772 104 804 112 796 138L678 506H1055C1079 507 1085 530 1072 546L538 1082C524 1096 506 1088 513 1070L683 698H298C279 698 274 678 285 664Z'
export const BOLT_VIEWBOX = '178 101 1000 1000'
export const BOLT_COLOR = '#e05a00'

export default function BoltLogo({ className }: { className?: string }) {
  return (
    <svg viewBox={BOLT_VIEWBOX} className={className} aria-hidden="true">
      <path d={BOLT_PATH} fill={BOLT_COLOR} />
    </svg>
  )
}
