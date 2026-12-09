import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AdminPagination, AdminTableToolbar, useAdminTable } from '@/Components/AdminTableControls';
import { useMemo } from 'react';

export default function AdminOrdersIndex({ orders, stats }: any) {
    const orderFilters = useMemo(
        () => [
            {
                key: 'status',
                label: 'Statuses',
                options: [
                    { label: 'Completed', value: 'completed' },
                    { label: 'Pending', value: 'pending' },
                    { label: 'Failed', value: 'failed' },
                    { label: 'Refunded', value: 'refunded' },
                ],
                match: (o: any, val: string) => o.status === val,
            },
        ],
        []
    );

    const table = useAdminTable({
        items: orders,
        defaultPerPage: 5,
        searchText: (o: any) =>
            [o.order_number, o.user_name, o.user_email, o.status, o.total_amount, o.created_at].join(' '),
        filters: orderFilters,
    });

    const exportColumns = [
        { header: 'Order ID', accessor: (o: any) => `#${o.order_number}` },
        { header: 'Customer', accessor: (o: any) => o.user_name || '' },
        { header: 'Email', accessor: (o: any) => o.user_email || '' },
        { header: 'Amount ($)', accessor: (o: any) => o.total_amount ?? 0 },
        { header: 'Commission ($)', accessor: (o: any) => o.total_commission ?? 0 },
        { header: 'Status', accessor: (o: any) => (o.status || '').toUpperCase() },
        { header: 'Date', accessor: (o: any) => o.created_at || '' },
    ];

    return (
        <AuthenticatedLayout header="Marketplace Orders">
            <Head title="Marketplace Orders" />

            <div className="max-w-7xl mx-auto space-y-6">
                {/* Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <p className="text-sm font-medium text-gray-600 mb-1">Total Sales Revenue</p>
                        <h3 className="text-3xl font-bold text-gray-900">${stats.total_revenue}</h3>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <p className="text-sm font-medium text-gray-600 mb-1">Total Platform Commission</p>
                        <h3 className="text-3xl font-bold text-green-600">${stats.total_commission}</h3>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <p className="text-sm font-medium text-gray-600 mb-1">Total Orders</p>
                        <h3 className="text-3xl font-bold text-primary-600">{stats.total_orders}</h3>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden p-6">
                    <div className="mb-4 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-900">All Transactions</h2>
                    </div>

                    <AdminTableToolbar
                        search={table.search}
                        onSearchChange={table.setSearch}
                        searchPlaceholder="Search order #, customer name, email..."
                        filters={orderFilters}
                        filterValues={table.filterValues}
                        onFilterChange={table.setFilter}
                        hasActiveFilters={table.hasActiveFilters}
                        onResetFilters={table.resetFilters}
                        totalCount={table.rawItems.length}
                        filteredCount={table.totalItems}
                        exportFilename="lsa-orders"
                        exportTitle="Marketplace Orders"
                        exportColumns={exportColumns}
                        exportItems={table.filteredItems}
                    />

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">Order ID</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">Customer</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">Amount</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">Commission</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">Status</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">Date</th>
                                    <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {table.paginatedItems.length > 0 ? table.paginatedItems.map((order: any) => (
                                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-mono font-bold text-gray-900">#{order.order_number}</td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-bold text-gray-900">{order.user_name}</p>
                                            <p className="text-[10px] text-gray-500">{order.user_email}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900">${order.total_amount}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-green-600">${order.total_commission}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{order.created_at}</td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                href={route('admin.orders.show', order.id)}
                                                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors inline-block"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </Link>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-16 text-center text-gray-500">No orders match your search or filter.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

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
            </div>
        </AuthenticatedLayout>
    );
}
