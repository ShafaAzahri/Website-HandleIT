'use client'

/**
 * DataTable — generic sortable/filterable table with row actions.
 *
 * Requirements 22.3, 22.4 — used across all admin list pages.
 *
 * Features:
 * - Generic over row type T (must have at least an `id: string` field)
 * - Client-side text filter across all string column values
 * - Client-side sort by clicking column headers (asc/desc toggle)
 * - Row actions: Edit button and Delete button
 * - Delete triggers ConfirmDialog before calling onDelete
 */

import { useState, useMemo } from 'react'
import ConfirmDialog from './ConfirmDialog'

/** Describes a single column in the table. */
export interface Column<T> {
  /** Unique key — must match a key of T or be a custom accessor key. */
  key: string
  /** Column header label. */
  header: string
  /** Render function for the cell. Defaults to String(row[key]). */
  render?: (row: T) => React.ReactNode
  /** Whether this column is sortable. Defaults to true. */
  sortable?: boolean
}

interface DataTableProps<T extends { id: string }> {
  /** Column definitions. */
  columns: Column<T>[]
  /** Row data. */
  data: T[]
  /** Called with the row when the Edit button is clicked. */
  onEdit?: (row: T) => void
  /** Called with the row id when deletion is confirmed. */
  onDelete?: (id: string) => void
  /** Placeholder shown when no rows match the filter. */
  emptyMessage?: string
}

type SortDir = 'asc' | 'desc'

export default function DataTable<T extends { id: string }>({
  columns,
  data,
  onEdit,
  onDelete,
  emptyMessage = 'No records found.',
}: DataTableProps<T>) {
  const [filter, setFilter] = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null)

  // ── Filtering ──────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!filter.trim()) return data
    const q = filter.toLowerCase()
    return data.filter((row) =>
      columns.some((col) => {
        const val = (row as Record<string, unknown>)[col.key]
        return typeof val === 'string' && val.toLowerCase().includes(q)
      })
    )
  }, [data, filter, columns])

  // ── Sorting ────────────────────────────────────────────────────────────────
  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    return [...filtered].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortKey]
      const bv = (b as Record<string, unknown>)[sortKey]
      const aStr = av == null ? '' : String(av)
      const bStr = bv == null ? '' : String(bv)
      const cmp = aStr.localeCompare(bStr, undefined, { numeric: true })
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filtered, sortKey, sortDir])

  // ── Sort toggle ────────────────────────────────────────────────────────────
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  // ── Delete flow ────────────────────────────────────────────────────────────
  const handleDeleteClick = (row: T) => setDeleteTarget(row)
  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      onDelete?.(deleteTarget.id)
      setDeleteTarget(null)
    }
  }
  const handleDeleteCancel = () => setDeleteTarget(null)

  const hasActions = onEdit || onDelete

  return (
    <>
      {/* Filter input */}
      <div className="mb-4">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter…"
          aria-label="Filter table rows"
          className="w-full max-w-xs rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-color)',
          }}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
        <table className="w-full text-sm" style={{ color: 'var(--text-color)' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}>
              {columns.map((col) => {
                const isSortable = col.sortable !== false
                const isActive = sortKey === col.key
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className="px-4 py-3 text-left font-medium"
                    style={{ color: 'var(--muted)' }}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
                        aria-sort={
                          isActive
                            ? sortDir === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : 'none'
                        }
                      >
                        {col.header}
                        <SortIcon active={isActive} dir={sortDir} />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
              {hasActions && (
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-medium"
                  style={{ color: 'var(--muted)' }}
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (hasActions ? 1 : 0)}
                  className="px-4 py-8 text-center"
                  style={{ color: 'var(--muted)' }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sorted.map((row, idx) => (
                <tr
                  key={row.id}
                  style={{
                    borderTop: idx === 0 ? undefined : '1px solid var(--border-color)',
                  }}
                  className="transition-colors hover:bg-white/5"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[col.key] ?? '')}
                    </td>
                  ))}
                  {hasActions && (
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(row)}
                            className="rounded-md border px-3 py-1 text-xs font-medium transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
                            style={{
                              borderColor: 'var(--border-color)',
                              color: 'var(--text-color)',
                              backgroundColor: 'transparent',
                            }}
                          >
                            Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(row)}
                            className="rounded-md border border-red-800 px-3 py-1 text-xs font-medium text-red-500 transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Confirm delete dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete record"
        description="This action cannot be undone. Are you sure you want to delete this record?"
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </>
  )
}

// ── Sort icon ──────────────────────────────────────────────────────────────────

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  return (
    <span
      aria-hidden="true"
      className="text-xs"
      style={{ color: active ? 'var(--text-color)' : 'var(--muted)', opacity: active ? 1 : 0.4 }}
    >
      {active && dir === 'desc' ? '↓' : '↑'}
    </span>
  )
}
