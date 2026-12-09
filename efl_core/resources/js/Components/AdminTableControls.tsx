import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    MagnifyingGlassIcon,
    ArrowDownTrayIcon,
    FunnelIcon,
    XMarkIcon,
    PrinterIcon,
    DocumentTextIcon,
    TableCellsIcon,
    CodeBracketIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from '@heroicons/react/24/outline';

export interface AdminTableFilterConfig<T> {
    key: string;
    label: string;
    options: { label: string; value: string }[];
    match: (item: T, value: string) => boolean;
}

export interface ExportColumn<T> {
    header: string;
    accessor: (item: T) => string | number | boolean | null | undefined;
}

interface UseAdminTableOptions<T> {
    items: T[] | { data?: T[] } | null | undefined;
    defaultPerPage?: number;
    searchText: (item: T) => string;
    filters?: AdminTableFilterConfig<T>[];
}

export function useAdminTable<T>({
    items,
    defaultPerPage = 5,
    searchText,
    filters = [],
}: UseAdminTableOptions<T>) {
    const rawItems: T[] = useMemo(() => {
        if (Array.isArray(items)) return items;
        if (items && typeof items === 'object' && Array.isArray((items as any).data)) {
            return (items as any).data;
        }
        return [];
    }, [items]);

    const [search, setSearchState] = useState('');
    const [filterValues, setFilterValues] = useState<Record<string, string>>({});
    const [perPage, setPerPageState] = useState<number>(defaultPerPage);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const setSearch = (value: string) => {
        setSearchState(value);
        setCurrentPage(1);
    };

    const setFilter = (key: string, value: string) => {
        setFilterValues((prev) => ({ ...prev, [key]: value }));
        setCurrentPage(1);
    };

    const setPerPage = (value: number) => {
        setPerPageState(value);
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setSearchState('');
        setFilterValues({});
        setCurrentPage(1);
    };

    const hasActiveFilters = useMemo(() => {
        if (search.trim() !== '') return true;
        return Object.values(filterValues).some((v) => v !== '' && v !== 'all');
    }, [search, filterValues]);

    const filteredItems = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return rawItems.filter((item) => {
            if (needle !== '') {
                const haystack = (searchText(item) || '').toLowerCase();
                if (!haystack.includes(needle)) {
                    return false;
                }
            }

            for (const filter of filters) {
                const selected = filterValues[filter.key];
                if (selected && selected !== 'all') {
                    if (!filter.match(item, selected)) {
                        return false;
                    }
                }
            }

            return true;
        });
    }, [rawItems, search, filterValues, filters, searchText]);

    const totalItems = filteredItems.length;
    const effectivePerPage = perPage <= 0 ? Math.max(1, totalItems) : perPage;
    const totalPages = Math.max(1, Math.ceil(totalItems / effectivePerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const startIndex = totalItems === 0 ? 0 : (safePage - 1) * effectivePerPage;
    const endIndex = Math.min(startIndex + effectivePerPage, totalItems);
    const paginatedItems = useMemo(
        () => filteredItems.slice(startIndex, endIndex),
        [filteredItems, startIndex, endIndex]
    );

    return {
        rawItems,
        filteredItems,
        paginatedItems,
        totalItems,
        startIndex: totalItems === 0 ? 0 : startIndex + 1,
        endIndex,
        currentPage: safePage,
        totalPages,
        perPage,
        search,
        filterValues,
        hasActiveFilters,
        setSearch,
        setFilter,
        setPerPage,
        setPage: setCurrentPage,
        resetFilters,
    };
}

function escapeCsvCell(value: unknown): string {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function escapeHtml(value: unknown): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface AdminTableToolbarProps<T> {
    search: string;
    onSearchChange: (val: string) => void;
    searchPlaceholder?: string;
    filters?: AdminTableFilterConfig<T>[];
    filterValues: Record<string, string>;
    onFilterChange: (key: string, val: string) => void;
    hasActiveFilters: boolean;
    onResetFilters: () => void;
    totalCount: number;
    filteredCount: number;
    exportFilename: string;
    exportTitle: string;
    exportColumns: ExportColumn<T>[];
    exportItems: T[];
}

export function AdminTableToolbar<T>({
    search,
    onSearchChange,
    searchPlaceholder = 'Search records...',
    filters = [],
    filterValues,
    onFilterChange,
    hasActiveFilters,
    onResetFilters,
    totalCount,
    filteredCount,
    exportFilename,
    exportTitle,
    exportColumns,
    exportItems,
}: AdminTableToolbarProps<T>) {
    const [exportOpen, setExportOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setExportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const dateStamp = new Date().toISOString().slice(0, 10);

    const exportCsv = () => {
        const headerRow = exportColumns.map((c) => escapeCsvCell(c.header)).join(',');
        const bodyRows = exportItems.map((row) =>
            exportColumns.map((c) => escapeCsvCell(c.accessor(row))).join(',')
        );
        const csvContent = '\uFEFF' + [headerRow, ...bodyRows].join('\r\n');
        triggerDownload(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), `${exportFilename}-${dateStamp}.csv`);
        setExportOpen(false);
    };

    const exportExcel = () => {
        const thead = `<tr>${exportColumns
            .map((c) => `<th style="background:#006828;color:#ffffff;font-weight:bold;padding:8px;border:1px solid #cbd5e1;">${escapeHtml(c.header)}</th>`)
            .join('')}</tr>`;
        const tbody = exportItems
            .map(
                (row, i) =>
                    `<tr style="background:${i % 2 === 0 ? '#ffffff' : '#f8fafc'};">${exportColumns
                        .map((c) => `<td style="padding:6px 8px;border:1px solid #e2e8f0;">${escapeHtml(c.accessor(row))}</td>`)
                        .join('')}</tr>`
            )
            .join('');

        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${escapeHtml(exportTitle)}</title></head><body><h2>${escapeHtml(exportTitle)}</h2><p>Exported: ${new Date().toLocaleString()} (${exportItems.length} records)</p><table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:12px;"><thead>${thead}</thead><tbody>${tbody}</tbody></table></body></html>`;
        triggerDownload(
            new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' }),
            `${exportFilename}-${dateStamp}.xls`
        );
        setExportOpen(false);
    };

    const exportJson = () => {
        const rows = exportItems.map((row) => {
            const obj: Record<string, unknown> = {};
            for (const col of exportColumns) {
                obj[col.header] = col.accessor(row) ?? '';
            }
            return obj;
        });
        triggerDownload(
            new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json;charset=utf-8;' }),
            `${exportFilename}-${dateStamp}.json`
        );
        setExportOpen(false);
    };

    const printReport = () => {
        setExportOpen(false);
        const win = window.open('', '_blank', 'width=1024,height=760');
        if (!win) {
            window.print();
            return;
        }
        const thead = `<tr>${exportColumns.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr>`;
        const tbody = exportItems
            .map(
                (row) =>
                    `<tr>${exportColumns.map((c) => `<td>${escapeHtml(c.accessor(row))}</td>`).join('')}</tr>`
            )
            .join('');
        win.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(exportTitle)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 24px; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #006828; padding-bottom: 12px; margin-bottom: 18px; }
  .head h1 { margin: 0; font-size: 20px; color: #006828; }
  .head p { margin: 4px 0 0; font-size: 12px; color: #475569; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { background: #006828; color: #fff; text-align: left; padding: 8px 10px; }
  td { border-bottom: 1px solid #e2e8f0; padding: 8px 10px; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <h1>Liberty Study Abroad Consultancy — ${escapeHtml(exportTitle)}</h1>
      <p>P.O. Box 20833, Dar-es-salaam, Tanzania &bull; info@libertystudyabroad.com</p>
    </div>
    <div style="text-align:right;font-size:11px;color:#64748b;">
      <div>Generated: ${new Date().toLocaleString()}</div>
      <div>Records: ${exportItems.length}</div>
    </div>
  </div>
  <table><thead>${thead}</thead><tbody>${tbody}</tbody></table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
        win.document.close();
    };

    return (
        <div className="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-gray-50/80 border border-gray-200 rounded-xl p-3.5">
            {/* Search & Filters */}
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                    <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                            title="Clear search"
                        >
                            <XMarkIcon className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {filters.map((filter) => (
                    <div key={filter.key} className="relative flex items-center">
                        <FunnelIcon className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 pointer-events-none" />
                        <select
                            value={filterValues[filter.key] || 'all'}
                            onChange={(e) => onFilterChange(filter.key, e.target.value)}
                            aria-label={filter.label}
                            className="pl-8 pr-7 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition"
                        >
                            <option value="all">All {filter.label}</option>
                            {filter.options.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                ))}

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onResetFilters}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition cursor-pointer"
                    >
                        <XMarkIcon className="w-3.5 h-3.5" />
                        Reset
                    </button>
                )}
            </div>

            {/* Count & Export Menu */}
            <div className="flex items-center justify-between lg:justify-end gap-3 flex-shrink-0">
                <span className="text-xs font-semibold text-gray-500">
                    {filteredCount === totalCount
                        ? `${totalCount} total`
                        : `${filteredCount} of ${totalCount} matched`}
                </span>

                <div className="relative" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setExportOpen((o) => !o)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-gray-300 hover:border-primary-500 hover:text-primary-700 text-gray-700 text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
                    >
                        <ArrowDownTrayIcon className="w-4 h-4" />
                        <span>Export</span>
                    </button>

                    {exportOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-40">
                            <button
                                type="button"
                                onClick={exportCsv}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700 flex items-center gap-2 cursor-pointer"
                            >
                                <DocumentTextIcon className="w-4 h-4" />
                                Export CSV (.csv)
                            </button>
                            <button
                                type="button"
                                onClick={exportExcel}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700 flex items-center gap-2 cursor-pointer"
                            >
                                <TableCellsIcon className="w-4 h-4" />
                                Export Excel (.xls)
                            </button>
                            <button
                                type="button"
                                onClick={exportJson}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700 flex items-center gap-2 cursor-pointer"
                            >
                                <CodeBracketIcon className="w-4 h-4" />
                                Export JSON (.json)
                            </button>
                            <div className="my-1 border-t border-gray-100" />
                            <button
                                type="button"
                                onClick={printReport}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-700 flex items-center gap-2 cursor-pointer"
                            >
                                <PrinterIcon className="w-4 h-4" />
                                Print / Save PDF
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

interface AdminPaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    startIndex: number;
    endIndex: number;
    perPage: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
}

export function AdminPagination({
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    perPage,
    onPageChange,
    onPerPageChange,
}: AdminPaginationProps) {
    const pageNumbers = useMemo(() => {
        const pages: (number | 'ellipsis')[] = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
            return pages;
        }

        pages.push(1);
        if (currentPage > 3) pages.push('ellipsis');

        const start = Math.max(2, currentPage - 1);
        const end = Math.min(totalPages - 1, currentPage + 1);
        for (let i = start; i <= end; i++) pages.push(i);

        if (currentPage < totalPages - 2) pages.push('ellipsis');
        pages.push(totalPages);
        return pages;
    }, [currentPage, totalPages]);

    return (
        <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-3 text-xs text-gray-600">
                <span>
                    Showing <span className="font-bold text-gray-900">{startIndex}</span> to{' '}
                    <span className="font-bold text-gray-900">{endIndex}</span> of{' '}
                    <span className="font-bold text-gray-900">{totalItems}</span> entries
                </span>

                <label className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                    <span>Per page:</span>
                    <select
                        value={perPage}
                        onChange={(e) => onPerPageChange(Number(e.target.value))}
                        className="py-1 pl-2 pr-6 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-md focus:border-primary-500 focus:ring-primary-500"
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={0}>All</option>
                    </select>
                </label>
            </div>

            <div className="flex items-center gap-1">
                <button
                    type="button"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                >
                    <ChevronLeftIcon className="w-3.5 h-3.5" />
                    Prev
                </button>

                {pageNumbers.map((item, idx) =>
                    item === 'ellipsis' ? (
                        <span key={`e-${idx}`} className="px-2 text-xs text-gray-400">
                            &hellip;
                        </span>
                    ) : (
                        <button
                            key={item}
                            type="button"
                            onClick={() => onPageChange(item)}
                            className={`min-w-[30px] px-2.5 py-1.5 text-xs font-bold rounded-lg border transition cursor-pointer ${
                                item === currentPage
                                    ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {item}
                        </button>
                    )
                )}

                <button
                    type="button"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                >
                    Next
                    <ChevronRightIcon className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}

