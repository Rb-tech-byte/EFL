import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import SafeImage from '@/Components/SafeImage';
import {
    AdminPagination,
    AdminTableToolbar,
    useAdminTable,
} from '@/Components/AdminTableControls';

export default function StaffUniversities({ universities }: { universities: any[] }) {
    const pageProps = usePage().props as any;
    const flashSuccess = pageProps?.flash?.success;
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<{
        name: string;
        country: string;
        ranking: string;
        student_count: string;
        website: string;
        university_type: string;
        description: string;
        logo: string;
        logo_file: File | null;
        hero_image: string;
        hero_image_file: File | null;
        video_url: string;
    }>({
        name: '',
        country: '',
        ranking: '',
        student_count: '',
        website: '',
        university_type: 'Public University',
        description: '',
        logo: '',
        logo_file: null,
        hero_image: '',
        hero_image_file: null,
        video_url: '',
    });

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('staff.universities.store'), {
            forceFormData: true,
            onSuccess: () => closeModal(),
        });
    };

    const filters = useMemo(() => {
        const countries = Array.from(new Set(universities.map((u) => u.country).filter(Boolean))).sort();
        return [
            {
                key: 'country',
                label: 'Countries',
                options: countries.map((c) => ({ label: c, value: c })),
                match: (u: any, val: string) => u.country === val,
            },
        ];
    }, [universities]);

    const table = useAdminTable({
        items: universities,
        defaultPerPage: 5,
        searchText: (u: any) => [u.name, u.country, u.ranking, u.university_type].filter(Boolean).join(' '),
        filters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (u: any) => u.id },
        { header: 'University Name', accessor: (u: any) => u.name },
        { header: 'Country', accessor: (u: any) => u.country },
        { header: 'Ranking', accessor: (u: any) => u.ranking || '' },
        { header: 'Type', accessor: (u: any) => u.university_type || '' },
    ];

    return (
        <AuthenticatedLayout header="Partner Universities">
            <Head title="Partner Universities — Counsellor" />

            <div className="max-w-7xl mx-auto space-y-6">
                {flashSuccess && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
                        {flashSuccess}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Partner Universities Directory</h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Browse existing partner institutions and add new universities to the Liberty Study Abroad directory.
                            </p>
                        </div>
                        <PrimaryButton onClick={() => setIsModalOpen(true)}>+ Add University</PrimaryButton>
                    </div>

                    <AdminTableToolbar
                        search={table.search}
                        onSearchChange={table.setSearch}
                        searchPlaceholder="Search university name, country, ranking..."
                        filters={filters}
                        filterValues={table.filterValues}
                        onFilterChange={table.setFilter}
                        hasActiveFilters={table.hasActiveFilters}
                        onResetFilters={table.resetFilters}
                        totalCount={table.rawItems.length}
                        filteredCount={table.totalItems}
                        exportFilename="partner-universities"
                        exportTitle="Partner Universities"
                        exportColumns={exportColumns}
                        exportItems={table.filteredItems}
                    />

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">University</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Country</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Ranking</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Type</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {table.paginatedItems.length > 0 ? (
                                    table.paginatedItems.map((uni) => (
                                        <tr key={uni.id} className="hover:bg-gray-50/70">
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <SafeImage
                                                        src={uni.logo}
                                                        alt={uni.name}
                                                        label={uni.name}
                                                        variant="university-logo"
                                                        className="w-10 h-10 rounded-lg object-contain border border-gray-200 bg-white p-1"
                                                    />
                                                    <div>
                                                        <div className="font-bold text-gray-900">{uni.name}</div>
                                                        {uni.website && (
                                                            <div className="text-xs text-gray-500">{uni.website}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-gray-700 font-medium">{uni.country}</td>
                                            <td className="px-4 py-3.5 text-gray-600">{uni.ranking || '—'}</td>
                                            <td className="px-4 py-3.5 text-gray-600">{uni.university_type || 'University'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-10 text-center text-gray-500">
                                            No partner universities found.
                                        </td>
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

            {/* Add New University Modal */}
            <Modal show={isModalOpen} onClose={closeModal} maxWidth="2xl">
                <form onSubmit={submit} className="p-6 max-h-[88vh] overflow-y-auto space-y-4">
                    <h2 className="text-lg font-bold text-gray-900">Add New Partner University</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="name" value="University Name *" />
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1 block w-full"
                                required
                                isFocused
                            />
                            <InputError message={errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="country" value="Country *" />
                            <TextInput
                                id="country"
                                value={data.country}
                                onChange={(e) => setData('country', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="e.g. Malaysia, UK, Turkey"
                                required
                            />
                            <InputError message={errors.country} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="ranking" value="Ranking" />
                            <TextInput
                                id="ranking"
                                value={data.ranking}
                                onChange={(e) => setData('ranking', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="e.g. #150 QS World / Top 5%"
                            />
                            <InputError message={errors.ranking} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="university_type" value="Institution Type" />
                            <TextInput
                                id="university_type"
                                value={data.university_type}
                                onChange={(e) => setData('university_type', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="website" value="Official Website" />
                            <TextInput
                                id="website"
                                value={data.website}
                                onChange={(e) => setData('website', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="https://..."
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="logo_file" value="University Logo (Upload)" />
                            <input
                                id="logo_file"
                                type="file"
                                accept="image/*"
                                onChange={(e) => setData('logo_file', e.target.files?.[0] || null)}
                                className="mt-1 block w-full text-xs text-gray-700"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="video_url" value="Campus Video URL (YouTube / MP4)" />
                            <TextInput
                                id="video_url"
                                value={data.video_url}
                                onChange={(e) => setData('video_url', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="https://www.youtube.com/watch?v=..."
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="description" value="Description / Overview" />
                            <textarea
                                id="description"
                                rows={4}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="mt-1 block w-full text-sm border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Saving...' : 'Add University'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}

