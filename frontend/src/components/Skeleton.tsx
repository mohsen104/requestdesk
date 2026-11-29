type SkeletonProps = { className?: string }

export default function Skeleton({ className = '' }: SkeletonProps) {
  return <span aria-hidden="true" className={`block rounded-md bg-slate-100 ${className}`} />
}
