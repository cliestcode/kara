// src/components/Loading.jsx
export default function Loading({ className = "h-48" }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="flex gap-1.5">
        <span className="loading-box" />
        <span className="loading-box [animation-delay:0.15s]" />
        <span className="loading-box [animation-delay:0.3s]" />
      </div>
    </div>
  );
}

function Bone({ className = "" }) {
  return <div className={`skeleton ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Table skeleton */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <Bone className="h-5 w-32" />
            <Bone className="h-4 w-16" />
          </div>
          <div className="flex gap-3 mb-4">
            {[1, 2, 3, 4].map((i) => (
              <Bone key={i} className="h-7 w-16 rounded-lg" />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone className="h-8 w-8 rounded-full shrink-0" />
                <Bone className="h-4 flex-1" />
                <Bone className="h-4 w-20" />
                <Bone className="h-4 w-12" />
                <Bone className="h-4 w-14" />
              </div>
            ))}
          </div>
        </div>
        {/* Stat cards skeleton */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <Bone className="h-3 w-24" />
                  <Bone className="h-7 w-16" />
                </div>
                <Bone className="h-10 w-10 rounded-xl shrink-0" />
              </div>
              <Bone className="h-4 w-20 mt-3" />
            </div>
          ))}
        </div>
      </div>
      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <Bone className="h-5 w-28" />
              <Bone className="h-4 w-16" />
            </div>
            <Bone className="h-48 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ cols = 4, rows = 6 }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <Bone className="h-6 w-32" />
        <div className="flex gap-2">
          <Bone className="h-8 w-40 rounded-lg" />
          <Bone className="h-8 w-20 rounded-lg" />
        </div>
      </div>
      {/* Table head */}
      <div className="px-4 py-3 bg-gray-50 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <Bone key={i} className="h-3 flex-1" />
        ))}
      </div>
      {/* Table rows */}
      <div className="divide-y divide-gray-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5 flex gap-4 items-center">
            {Array.from({ length: cols }).map((_, j) => (
              <Bone
                key={j}
                className={`h-4 flex-1 ${j === 0 ? "max-w-32" : ""}`}
              />
            ))}
            <Bone className="h-7 w-16 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <Bone className="h-5 w-36" />
        <Bone className="h-4 w-16" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-1">
            <Bone className="h-3 w-20" />
            <Bone className="h-6 w-14" />
          </div>
        ))}
      </div>
      <Bone className="h-56 w-full rounded-xl" />
    </div>
  );
}
