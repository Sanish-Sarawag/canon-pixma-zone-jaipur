// Instant visibility — zero scroll-in delay or opacity fade lag on any device.
export default function Reveal({ children, className = '' }) {
  return <div className={`reveal in ${className}`}>{children}</div>
}
