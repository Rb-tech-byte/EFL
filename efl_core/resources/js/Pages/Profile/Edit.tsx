import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import UpdateSignatureForm from './Partials/UpdateSignatureForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const pageProps = usePage<PageProps>().props as any;
    const auth = pageProps.auth;
    const flashSuccess = pageProps.flash?.success;
    const canProcessApplications = auth.user?.role === 'admin' || auth.user?.role === 'staff';

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    {canProcessApplications ? 'Profile & Officer Signature' : 'Profile'}
                </h2>
            }
        >
            <Head title={canProcessApplications ? 'Profile & Signature' : 'Profile'} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {flashSuccess && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-semibold text-emerald-900 shadow-sm">
                            {flashSuccess}
                        </div>
                    )}

                    {canProcessApplications && (
                        <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8 border-t-4 border-t-primary-600">
                            <UpdateSignatureForm className="max-w-3xl" />
                        </div>
                    )}

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8 dark:bg-gray-800">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8 dark:bg-gray-800">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    {auth.user?.role === 'admin' && (
                        <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8 dark:bg-gray-800">
                            <DeleteUserForm className="max-w-xl" />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
