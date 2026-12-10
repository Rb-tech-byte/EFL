import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import DangerButton from '@/Components/DangerButton';
import { AdminPagination, AdminTableToolbar, useAdminTable } from '@/Components/AdminTableControls';
import { Editor } from '@tinymce/tinymce-react';

import 'tinymce/tinymce';
import 'tinymce/models/dom';
import 'tinymce/themes/silver';
import 'tinymce/icons/default';

// Plugin imports
import 'tinymce/plugins/advlist';
import 'tinymce/plugins/autolink';
import 'tinymce/plugins/lists';
import 'tinymce/plugins/link';
import 'tinymce/plugins/image';
import 'tinymce/plugins/charmap';
import 'tinymce/plugins/preview';
import 'tinymce/plugins/anchor';
import 'tinymce/plugins/searchreplace';
import 'tinymce/plugins/visualblocks';
import 'tinymce/plugins/code';
import 'tinymce/plugins/fullscreen';
import 'tinymce/plugins/insertdatetime';
import 'tinymce/plugins/media';
import 'tinymce/plugins/table';
import 'tinymce/plugins/help';
import 'tinymce/plugins/wordcount';

// Skin and Content CSS
import 'tinymce/skins/ui/oxide/skin.min.css';
import contentUiCss from 'tinymce/skins/ui/oxide/content.min.css?inline';
import contentCss from 'tinymce/skins/content/default/content.min.css?inline';

const STUDY_LEVEL_OPTIONS = [
    'Pre-University / Foundation',
    'Diploma',
    'Undergraduate',
    'Postgraduate',
    'Masters',
    'PhD',
    'Vocational',
    'Short Courses',
];

function parseStudyLevels(scholarship: any): string[] {
    if (Array.isArray(scholarship?.study_levels) && scholarship.study_levels.length > 0) {
        return scholarship.study_levels;
    }
    const raw = String(scholarship?.study_level || '').trim();
    if (!raw) return [];
    return Array.from(
        new Set(
            raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
        )
    );
}

function getInstitutionLabel(scholarship: any): string {
    return (
        scholarship?.institution_display ||
        scholarship?.university?.name ||
        scholarship?.institution_name ||
        'N/A'
    );
}

export default function Scholarships({ scholarships, universities }: { scholarships: any[]; universities: any[] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [editingScholarship, setEditingScholarship] = useState<any>(null);
    const [scholarshipToDelete, setScholarshipToDelete] = useState<any>(null);

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm({
        title: '',
        university_id: '' as string | number,
        institution_name: '',
        study_levels: [] as string[],
        funding_type: '',
        deadline: '',
        description: '',
    });

    const isCustomInstitution = data.university_id === '__other__';

    const openCreateModal = () => {
        setEditingScholarship(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (scholarship: any) => {
        setEditingScholarship(scholarship);
        const hasUniversity = Boolean(scholarship.university_id);
        setData({
            title: scholarship.title || '',
            university_id: hasUniversity
                ? scholarship.university_id
                : scholarship.institution_name
                  ? '__other__'
                  : '',
            institution_name: hasUniversity ? '' : scholarship.institution_name || '',
            study_levels: parseStudyLevels(scholarship),
            funding_type: scholarship.funding_type || '',
            deadline: scholarship.deadline ? String(scholarship.deadline).slice(0, 10) : '',
            description: scholarship.description || '',
        });
        setIsModalOpen(true);
    };

    const openDeleteModal = (scholarship: any) => {
        setScholarshipToDelete(scholarship);
        setIsDeleteModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setScholarshipToDelete(null);
    };

    const toggleStudyLevel = (level: string) => {
        const exists = data.study_levels.includes(level);
        const updated = exists
            ? data.study_levels.filter((item) => item !== level)
            : [...data.study_levels, level];
        setData('study_levels', updated);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingScholarship) {
            put(route('admin.scholarships.update', editingScholarship.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('admin.scholarships.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteScholarship = () => {
        if (scholarshipToDelete) {
            destroy(route('admin.scholarships.destroy', scholarshipToDelete.id), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    const handleEditorChange = (content: string) => {
        setData('description', content);
    };

    const scholarshipFilters = useMemo(() => {
        const levels = Array.from(
            new Set(scholarships.flatMap((s) => parseStudyLevels(s)))
        ).sort();
        const institutions = Array.from(
            new Set(scholarships.map((s) => getInstitutionLabel(s)).filter((v) => v && v !== 'N/A'))
        ).sort();
        return [
            {
                key: 'level',
                label: 'Study Levels',
                options: levels.map((l) => ({ label: l, value: l })),
                match: (s: any, val: string) => parseStudyLevels(s).includes(val),
            },
            {
                key: 'institution',
                label: 'Institutions',
                options: institutions.map((u) => ({ label: u, value: u })),
                match: (s: any, val: string) => getInstitutionLabel(s) === val,
            },
        ];
    }, [scholarships]);

    const table = useAdminTable({
        items: scholarships,
        defaultPerPage: 5,
        searchText: (s: any) =>
            [s.title, getInstitutionLabel(s), s.study_level, s.funding_type, s.deadline].join(' '),
        filters: scholarshipFilters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (s: any) => s.id },
        { header: 'Title', accessor: (s: any) => s.title },
        { header: 'Institution / Sponsor', accessor: (s: any) => getInstitutionLabel(s) },
        { header: 'Study Levels', accessor: (s: any) => s.study_level || '' },
        { header: 'Funding Type', accessor: (s: any) => s.funding_type || '' },
        { header: 'Deadline', accessor: (s: any) => (s.deadline ? String(s.deadline).slice(0, 10) : '') },
    ];

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Manage Scholarships</h2>}>
            <Head title="Manage Scholarships" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold">All Scholarships</h3>
                                <PrimaryButton onClick={openCreateModal}>Add Scholarship</PrimaryButton>
                            </div>

                            <AdminTableToolbar
                                search={table.search}
                                onSearchChange={table.setSearch}
                                searchPlaceholder="Search scholarship title, institution/sponsor, level, funding..."
                                filters={scholarshipFilters}
                                filterValues={table.filterValues}
                                onFilterChange={table.setFilter}
                                hasActiveFilters={table.hasActiveFilters}
                                onResetFilters={table.resetFilters}
                                totalCount={table.rawItems.length}
                                filteredCount={table.totalItems}
                                exportFilename="lsa-scholarships"
                                exportTitle="Scholarships & Grants"
                                exportColumns={exportColumns}
                                exportItems={table.filteredItems}
                            />

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Institution / Sponsor</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Study Levels</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {table.paginatedItems.length > 0 ? (
                                            table.paginatedItems.map((scholarship) => {
                                                const levels = parseStudyLevels(scholarship);
                                                return (
                                                    <tr key={scholarship.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            {scholarship.title}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-600">
                                                            <div className="font-medium text-gray-800">
                                                                {getInstitutionLabel(scholarship)}
                                                            </div>
                                                            {!scholarship.university_id && scholarship.institution_name && (
                                                                <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-100 text-amber-800">
                                                                    Organization / Sponsor
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-500">
                                                            <div className="flex flex-wrap gap-1 max-w-xs">
                                                                {levels.length > 0 ? (
                                                                    levels.map((lvl) => (
                                                                        <span
                                                                            key={lvl}
                                                                            className="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary-50 text-primary-800 border border-primary-200"
                                                                        >
                                                                            {lvl}
                                                                        </span>
                                                                    ))
                                                                ) : (
                                                                    <span className="text-gray-400">All Levels</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {scholarship.deadline ? String(scholarship.deadline).slice(0, 10) : 'Rolling'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            <button onClick={() => openEditModal(scholarship)} className="text-primary-600 hover:text-primary-900 mr-4 cursor-pointer">
                                                                Edit
                                                            </button>
                                                            <button onClick={() => openDeleteModal(scholarship)} className="text-red-600 hover:text-red-900 cursor-pointer">
                                                                Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                                                    No scholarships match your search or filter.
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
                </div>
            </div>

            {/* Create/Edit Modal */}
            <Modal show={isModalOpen} onClose={closeModal} maxWidth="2xl">
                <form onSubmit={submit} className="p-6 max-h-[88vh] overflow-y-auto">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">
                        {editingScholarship ? 'Edit Scholarship' : 'Add New Scholarship'}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="title" value="Scholarship Title *" />
                            <TextInput
                                id="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="e.g. Chevening UK Government Scholarship"
                                isFocused
                            />
                            <InputError message={errors.title} className="mt-1" />
                        </div>

                        {/* Institution / Sponsor Selector with Manual Entry Option */}
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="university_id" value="Institution / Sponsor *" />
                            <select
                                id="university_id"
                                value={data.university_id}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setData((prev) => ({
                                        ...prev,
                                        university_id: val,
                                        institution_name: val === '__other__' ? prev.institution_name : '',
                                    }));
                                }}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">Select Partner University or Choose Manual Entry</option>
                                {universities.map((uni) => (
                                    <option key={uni.id} value={uni.id}>
                                        {uni.name}
                                    </option>
                                ))}
                                <option value="__other__">
                                    Other — Type Organization, Government Body, or Non-University Sponsor
                                </option>
                            </select>
                            <InputError message={errors.university_id} className="mt-1" />

                            {isCustomInstitution && (
                                <div className="mt-3 p-3.5 rounded-lg bg-amber-50/70 border border-amber-300">
                                    <InputLabel
                                        htmlFor="institution_name"
                                        value="Organization / Government / Sponsor Name *"
                                    />
                                    <TextInput
                                        id="institution_name"
                                        value={data.institution_name}
                                        onChange={(e) => setData('institution_name', e.target.value)}
                                        className="mt-1 block w-full bg-white"
                                        placeholder="e.g. Ministry of Education, Chevening, DAAD, Mastercard Foundation"
                                        required
                                    />
                                    <p className="mt-1 text-xs text-amber-800">
                                        Use this when the scholarship is offered by a government body, foundation, embassy, or non-university organization.
                                    </p>
                                    <InputError message={errors.institution_name} className="mt-1" />
                                </div>
                            )}
                        </div>

                        {/* Multiple Study Levels Selection */}
                        <div className="sm:col-span-2">
                            <div className="flex items-center justify-between mb-1.5">
                                <InputLabel value="Study Levels (Select one or more)" />
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="text-gray-500 font-medium">
                                        {data.study_levels.length} selected
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData(
                                                'study_levels',
                                                data.study_levels.length === STUDY_LEVEL_OPTIONS.length
                                                    ? []
                                                    : [...STUDY_LEVEL_OPTIONS]
                                            )
                                        }
                                        className="text-primary-700 hover:underline font-semibold cursor-pointer"
                                    >
                                        {data.study_levels.length === STUDY_LEVEL_OPTIONS.length
                                            ? 'Clear All'
                                            : 'Select All'}
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-lg border border-gray-200 bg-gray-50/70">
                                {STUDY_LEVEL_OPTIONS.map((level) => {
                                    const checked = data.study_levels.includes(level);
                                    return (
                                        <label
                                            key={level}
                                            className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                                                checked
                                                    ? 'bg-primary-50 border-primary-500 text-primary-900 shadow-xs'
                                                    : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleStudyLevel(level)}
                                                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                            />
                                            <span className="leading-tight">{level}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            <InputError message={(errors as any).study_levels || (errors as any).study_level} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="funding_type" value="Funding Type" />
                            <select
                                id="funding_type"
                                value={data.funding_type}
                                onChange={(e) => setData('funding_type', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">Select Funding</option>
                                <option value="Full Funded">Full Funded</option>
                                <option value="Partial">Partial Funding</option>
                                <option value="Self Funded">Self Funded</option>
                            </select>
                            <InputError message={errors.funding_type} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="deadline" value="Deadline" />
                            <TextInput
                                id="deadline"
                                type="date"
                                value={data.deadline}
                                onChange={(e) => setData('deadline', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={errors.deadline} className="mt-1" />
                        </div>

                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="description" value="Description (Cover What is Covered, Eligibility, etc.)" />
                            <div className="mt-1">
                                <Editor
                                    licenseKey="gpl"
                                    value={data.description}
                                    init={{
                                        height: 260,
                                        menubar: false,
                                        plugins: [
                                            'advlist autolink lists link image charmap preview anchor',
                                            'searchreplace visualblocks code fullscreen',
                                            'insertdatetime media table code help wordcount',
                                        ],
                                        toolbar:
                                            'undo redo | formatselect | bold italic backcolor | \
                                            alignleft aligncenter alignright alignjustify | \
                                            bullist numlist outdent indent | removeformat | help',
                                        skin: false,
                                        content_css: false,
                                        content_style: `${contentUiCss}\n${contentCss}`,
                                    }}
                                    onEditorChange={handleEditorChange}
                                />
                            </div>
                            <InputError message={errors.description} className="mt-1" />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 mt-6">
                        <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {editingScholarship ? 'Update Scholarship' : 'Create Scholarship'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={isDeleteModalOpen} onClose={closeDeleteModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">Confirm Deletion</h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Are you sure you want to delete this scholarship?
                    </p>
                    <div className="mt-6 flex justify-end gap-4">
                        <SecondaryButton onClick={closeDeleteModal}>Cancel</SecondaryButton>
                        <DangerButton onClick={deleteScholarship} disabled={processing}>
                            Delete Scholarship
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
