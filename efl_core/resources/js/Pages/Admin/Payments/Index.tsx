import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/Card';
import Table from '@/Components/Table';
import Badge from '@/Components/Badge';
import { AdminPagination, AdminTableToolbar, useAdminTable } from '@/Components/AdminTableControls';
import { useMemo } from 'react';
import {
    CurrencyDollarIcon,
    ClockIcon,
    CheckCircleIcon,
    ArrowPathIcon,
} from '@heroicons/react/24/outline';

interface Stats {
    total_revenue: number;
    pending_amount: number;
    successful_count: number;
    pending_count: number;
}

export default function PaymentIndex({ payments, stats }: { payments: any; stats: Stats }) {
    const paymentList: any[] = Array.isArray(payments) ? payments : (payments?.data || []);

    const paymentFilters = useMemo(() => {
        const methods = Array.from(new Set(paymentList.map((p: any) => p.method).filter(Boolean))).sort();
        return [
            {
                key: 'status',
                label: 'Statuses',
                options: [
                    { label: 'Paid', value: 'paid' },
                    { label: 'Pending', value: 'pending' },
                    { label: 'Failed', value: 'failed' },
                ],
                match: (row: any, val: string) => row.status === val,
            },
            {
                key: 'method',
                label: 'Methods',
                options: methods.map((m) => ({ label: String(m).toUpperCase(), value: String(m) })),
                match: (row: any, val: string) => String(row.method || '') === val,
            },
        ];
    }, [paymentList]);

    const table = useAdminTable({
        items: paymentList,
        defaultPerPage: 5,
        searchText: (row: any) =>
            [
                row.user?.name,
                row.user?.email,
                row.transaction_id,
                row.method,
                row.currency,
                row.amount,
                row.status,
            ].join(' '),
        filters: paymentFilters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (r: any) => r.id },
        { header: 'Student', accessor: (r: any) => r.user?.name || 'Unknown User' },
        { header: 'Email', accessor: (r: any) => r.user?.email || '' },
        { header: 'Currency', accessor: (r: any) => r.currency || 'USD' },
        { header: 'Amount', accessor: (r: any) => r.amount ?? 0 },
        { header: 'Method', accessor: (r: any) => r.method || '' },
        { header: 'Transaction ID', accessor: (r: any) => r.transaction_id || 'INTERNAL-TRX' },
        { header: 'Status', accessor: (r: any) => (r.status || '').toUpperCase() },
        { header: 'Date', accessor: (r: any) => (r.created_at ? new Date(r.created_at).toLocaleString() : '') },
    ];

    const columns = [
        {
            header: 'Student',
            accessor: 'user.name',
            render: (row: any) => (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                        {row.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{row.user?.name || 'Unknown User'}</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest">{row.user?.email}</span>
                    </div>
                </div>
            ),
        },
        {
            header: 'Amount',
            render: (row: any) => (
                <div className="flex flex-col">
                    <span className="font-black text-slate-900">
                        {row.currency} {Number(row.amount).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest">{row.method}</span>
                </div>
            ),
        },
        {
            header: 'Transaction ID',
            accessor: 'transaction_id',
            render: (row: any) => (
                <span className="font-mono text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded">
                    {row.transaction_id || 'INTERNAL-TRX'}
                </span>
            ),
        },
        {
            header: 'Date',
            accessor: 'created_at',
            render: (row: any) => (
                <div className="flex flex-col">
                    <span className="text-sm text-slate-700 font-medium">
                        {row.created_at ? new Date(row.created_at).toLocaleDateString() : '-'}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                        {row.created_at
                            ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : ''}
                    </span>
                </div>
            ),
        },
        {
            header: 'Status',
            render: (row: any) => {
                let variant: any = 'gray';
                let icon = null;
                if (row.status === 'paid') {
                    variant = 'green';
                    icon = <CheckCircleIcon className="w-3 h-3 mr-1" />;
                }
                if (row.status === 'failed') {
                    variant = 'red';
                }
                if (row.status === 'pending') {
                    variant = 'yellow';
                    icon = <ClockIcon className="w-3 h-3 mr-1" />;
                }
                return (
                    <Badge variant={variant} className="uppercase tracking-widest text-[9px] font-black px-3 py-1">
                        <div className="flex items-center">
                            {icon}
                            {row.status}
                        </div>
                    </Badge>
                );
            },
        },
    ];

    const statCards = [
        {
            name: 'Total Revenue',
            value: `USD ${Number(stats.total_revenue).toLocaleString()}`,
            icon: <CurrencyDollarIcon className="w-6 h-6 text-emerald-600" />,
            bgColor: 'bg-emerald-50',
            label: 'Collected payments',
        },
        {
            name: 'Pending Funds',
            value: `USD ${Number(stats.pending_amount).toLocaleString()}`,
            icon: <ClockIcon className="w-6 h-6 text-amber-600" />,
            bgColor: 'bg-amber-50',
            label: 'Unprocessed total',
        },
        {
            name: 'Transactions',
            value: stats.successful_count,
            icon: <CheckCircleIcon className="w-6 h-6 text-primary-600" />,
            bgColor: 'bg-primary-50',
            label: 'Successful payments',
        },
        {
            name: 'Waiting',
            value: stats.pending_count,
            icon: <ArrowPathIcon className="w-6 h-6 text-secondary-600" />,
            bgColor: 'bg-secondary-50',
            label: 'Pending approval',
        },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Finance Management" />

            <div className="p-6 md:p-8 space-y-8 bg-slate-50 min-h-screen">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <span className="text-primary-600 font-black tracking-[0.2em] uppercase text-[10px] mb-2 block">
                            Financial Overview
                        </span>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                            Payments &amp; <span className="text-primary-600">Transactions</span>
                        </h2>
                    </div>
                    <div className="flex gap-3">
                        <Link
                            href={route('admin.orders.index')}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
                        >
                            View All Orders
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((stat, idx) => (
                        <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`${stat.bgColor} p-3 rounded-2xl group-hover:scale-110 transition-transform`}>
                                        {stat.icon}
                                    </div>
                                    <Badge variant="gray" className="text-[9px] font-black uppercase tracking-tighter bg-white/50">
                                        Live
                                    </Badge>
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">{stat.name}</h3>
                                    <p className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                                    <p className="text-[10px] text-slate-400 font-medium italic">{stat.label}</p>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Payments Table Section */}
                <Card className="border-none shadow-sm overflow-hidden">
                    <div className="p-6">
                        <AdminTableToolbar
                            search={table.search}
                            onSearchChange={table.setSearch}
                            searchPlaceholder="Search student, email, TRX ID, payment method..."
                            filters={paymentFilters}
                            filterValues={table.filterValues}
                            onFilterChange={table.setFilter}
                            hasActiveFilters={table.hasActiveFilters}
                            onResetFilters={table.resetFilters}
                            totalCount={table.rawItems.length}
                            filteredCount={table.totalItems}
                            exportFilename="lsa-payments"
                            exportTitle="Payments & Transactions"
                            exportColumns={exportColumns}
                            exportItems={table.filteredItems}
                        />

                        <Table columns={columns} data={table.paginatedItems} />

                        <AdminPagination
                            currentPage={table.currentPage}
                            totalPages={table.totalPages}
                            totalItems={table.totalItems}
                            startIndex={table.startIndex}
                            endIndex={table.endIndex}
                            perPage={table.perPage}
                            onPageChange={table.setPage}
                            onPerPageChange={table.setPerPage}
                        />
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
