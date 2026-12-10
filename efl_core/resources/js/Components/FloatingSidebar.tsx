import React, { useState, useEffect } from 'react';
import { useForm, usePage, Link } from '@inertiajs/react';

export default function FloatingSidebar() {
    const pageProps = usePage().props as any;
    const auth = pageProps.auth;
    const user = auth?.user;

    // Only show floating sidebar for guests (not logged in users)
    if (user) {
        return null;
    }

    const [enquireOpen, setEnquireOpen] = useState(false);
    const [applyOpen, setApplyOpen] = useState(false);

    // Captcha state for Enquiry Form
    const [enquireCaptcha, setEnquireCaptcha] = useState('');
    const [enquireCaptchaInput, setEnquireCaptchaInput] = useState('');
    const [enquireCaptchaError, setEnquireCaptchaError] = useState(false);

    // Captcha state for Apply Form
    const [applyCaptcha, setApplyCaptcha] = useState('');
    const [applyCaptchaInput, setApplyCaptchaInput] = useState('');
    const [applyCaptchaError, setApplyCaptchaError] = useState(false);

    // Form for Enquiry
    const enquireForm = useForm({
        full_name: user?.name || '',
        nationality: '',
        country_of_residence: '',
        email: user?.email || '',
        dial_code: '+255',
        phone: '',
        entry_level: '',
        course: '',
        custom_course: '',
        intake_date: '',
        source: '',
        consent: false,
    });

    // Form for Apply
    const applyForm = useForm({
        full_name: user?.name || '',
        nationality: '',
        country_of_residence: '',
        gender: '',
        email: user?.email || '',
        dial_code: '+255',
        phone: '',
        entry_level: '',
        course: '',
        custom_course: '',
        intake_date: '',
        source: '',
        consent: false,
    });

    // Prepopulate user data if logged in
    useEffect(() => {
        if (user) {
            enquireForm.setData((prev) => ({
                ...prev,
                full_name: user.name || prev.full_name,
                email: user.email || prev.email,
            }));
            applyForm.setData((prev) => ({
                ...prev,
                full_name: user.name || prev.full_name,
                email: user.email || prev.email,
            }));
        }
    }, [user]);

    // Generate random captcha string
    const generateCaptcha = () => {
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    useEffect(() => {
        setEnquireCaptcha(generateCaptcha());
        setApplyCaptcha(generateCaptcha());
    }, []);

    const handleRefreshEnquireCaptcha = () => {
        setEnquireCaptcha(generateCaptcha());
        setEnquireCaptchaInput('');
        setEnquireCaptchaError(false);
    };

    const handleRefreshApplyCaptcha = () => {
        setApplyCaptcha(generateCaptcha());
        setApplyCaptchaInput('');
        setApplyCaptchaError(false);
    };

    const submitEnquire = (e: React.FormEvent) => {
        e.preventDefault();
        if (enquireCaptchaInput.trim().toLowerCase() !== enquireCaptcha.toLowerCase()) {
            setEnquireCaptchaError(true);
            return;
        }
        setEnquireCaptchaError(false);
        enquireForm.post(route('public.enquire'), {
            onSuccess: () => {
                setEnquireOpen(false);
                enquireForm.reset();
                handleRefreshEnquireCaptcha();
            },
        });
    };

    const submitApply = (e: React.FormEvent) => {
        e.preventDefault();
        if (applyCaptchaInput.trim().toLowerCase() !== applyCaptcha.toLowerCase()) {
            setApplyCaptchaError(true);
            return;
        }
        setApplyCaptchaError(false);
        applyForm.post(route('public.quick-apply'), {
            onSuccess: () => {
                setApplyOpen(false);
                applyForm.reset();
                handleRefreshApplyCaptcha();
            },
        });
    };

    return (
        <>
            {/* Floating Sidebar Buttons - Fixed to Right Edge */}
            <div className="fixed right-0 top-1/2 -translate-y-1/2 z-[60] flex flex-col gap-1.5 shadow-2xl select-none">
                {/* Apply Now! Button */}
                <button
                    onClick={() => {
                        setApplyOpen(true);
                        setEnquireOpen(false);
                    }}
                    className="group flex items-center justify-center bg-secondary-400 hover:bg-secondary-300 text-navy-950 font-black text-xs uppercase tracking-widest px-3 py-5 rounded-l-xl shadow-2xl transition-all duration-300 transform hover:-translate-x-1.5 border-y border-l border-secondary-300/40 cursor-pointer"
                    style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}
                >
                    <span className="flex items-center gap-2">
                        <span>Apply Now!</span>
                        <svg className="w-3.5 h-3.5 rotate-90 transform group-hover:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </span>
                </button>

                {/* Enquire Now! Button */}
                <button
                    onClick={() => {
                        setEnquireOpen(true);
                        setApplyOpen(false);
                    }}
                    className="group flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white font-black text-xs uppercase tracking-widest px-3 py-5 rounded-l-xl shadow-2xl transition-all duration-300 transform hover:-translate-x-1.5 border-y border-l border-white/20 cursor-pointer"
                    style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}
                >
                    <span className="flex items-center gap-2">
                        <span>Enquire Now!</span>
                        <svg className="w-3.5 h-3.5 rotate-90 transform group-hover:scale-125 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </span>
                </button>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* ENQUIRY FORM MODAL (Sample Image #2)                         */}
            {/* ------------------------------------------------------------- */}
            {enquireOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto animate-fade-in">
                    <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 my-8">
                        {/* Modal Header */}
                        <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                            <div>
                                <h3 className="text-xl font-bold text-primary-600 dark:text-secondary-400 tracking-tight">
                                    Enquiry Form
                                </h3>
                                {user && (
                                    <p className="text-xs text-gray-500 mt-0.5">Logged in as <span className="font-semibold text-gray-800 dark:text-gray-200">{user.name}</span> ({user.email})</p>
                                )}
                            </div>
                            <button
                                onClick={() => setEnquireOpen(false)}
                                className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-200 transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={submitEnquire} className="p-6 sm:p-8 space-y-4 max-h-[80vh] overflow-y-auto">
                            {/* Full Name */}
                            <div>
                                <input
                                    type="text"
                                    required
                                    placeholder="Full Name as per IC / Passport *"
                                    value={enquireForm.data.full_name}
                                    onChange={(e) => enquireForm.setData('full_name', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>

                            {/* Nationality & Country of Residence */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <select
                                    required
                                    value={enquireForm.data.nationality}
                                    onChange={(e) => enquireForm.setData('nationality', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Select Nationality *</option>
                                    <option value="Tanzanian">Tanzanian</option>
                                    <option value="Malaysian">Malaysian</option>
                                    <option value="Turkish">Turkish</option>
                                    <option value="Kenyan">Kenyan</option>
                                    <option value="Ugandan">Ugandan</option>
                                    <option value="Indian">Indian</option>
                                    <option value="Nigerian">Nigerian</option>
                                    <option value="International">Other International</option>
                                </select>

                                <select
                                    required
                                    value={enquireForm.data.country_of_residence}
                                    onChange={(e) => enquireForm.setData('country_of_residence', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Country of Residence *</option>
                                    <option value="Tanzania">Tanzania</option>
                                    <option value="Malaysia">Malaysia</option>
                                    <option value="Turkey">Turkey</option>
                                    <option value="Kenya">Kenya</option>
                                    <option value="Uganda">Uganda</option>
                                    <option value="United States">United States</option>
                                    <option value="United Kingdom">United Kingdom</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Email */}
                            <div>
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter Email Address *"
                                    value={enquireForm.data.email}
                                    onChange={(e) => enquireForm.setData('email', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>

                            {/* Phone with Dial Code */}
                            <div className="flex gap-2">
                                <select
                                    value={enquireForm.data.dial_code}
                                    onChange={(e) => enquireForm.setData('dial_code', e.target.value)}
                                    className="w-28 px-3 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="+255">+255 (TZ)</option>
                                    <option value="+60">+60 (MY)</option>
                                    <option value="+90">+90 (TR)</option>
                                    <option value="+254">+254 (KE)</option>
                                    <option value="+256">+256 (UG)</option>
                                    <option value="+1">+1 (US/CA)</option>
                                    <option value="+44">+44 (UK)</option>
                                </select>
                                <input
                                    type="tel"
                                    required
                                    placeholder="Whatsapp Number/Mobile Number *"
                                    value={enquireForm.data.phone}
                                    onChange={(e) => enquireForm.setData('phone', e.target.value)}
                                    className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>

                            {/* Entry Level & Course */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <select
                                    required
                                    value={enquireForm.data.entry_level}
                                    onChange={(e) => enquireForm.setData('entry_level', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Select Entry Level *</option>
                                    <option value="Pre-University / Foundation">Pre-University / Foundation</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Undergraduate / Bachelor">Undergraduate / Bachelor</option>
                                    <option value="Postgraduate / Master">Postgraduate / Master</option>
                                    <option value="PhD / Doctorate">PhD / Doctorate</option>
                                    <option value="Short Courses">Short Courses</option>
                                </select>

                                <select
                                    required
                                    value={enquireForm.data.course}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        enquireForm.setData((prev) => ({
                                            ...prev,
                                            course: val,
                                            custom_course: val === 'Other' ? prev.custom_course : '',
                                        }));
                                    }}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Select Course *</option>
                                    <option value="Computer Science & IT">Computer Science & IT</option>
                                    <option value="Business & Management">Business & Management</option>
                                    <option value="Engineering">Engineering</option>
                                    <option value="Health & Medicine">Health & Medicine</option>
                                    <option value="Law & Legal Studies">Law & Legal Studies</option>
                                    <option value="English Preparatory Program">English Preparatory Program</option>
                                    <option value="Other">Other (Type custom course)</option>
                                </select>
                            </div>

                            {/* Custom Course Input when Other is selected */}
                            {enquireForm.data.course === 'Other' && (
                                <div>
                                    <label className="block text-xs font-semibold text-primary-700 dark:text-secondary-400 mb-1.5">
                                        Specify Your Preferred Course *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        autoFocus
                                        placeholder="Type your preferred course / program (e.g. Architecture, Nursing, Data Science) *"
                                        value={enquireForm.data.custom_course}
                                        onChange={(e) => enquireForm.setData('custom_course', e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border-2 border-primary-500/60 dark:border-primary-500 bg-primary-50/40 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                    />
                                    {enquireForm.errors.custom_course && (
                                        <p className="text-xs text-red-600 mt-1 font-medium">{enquireForm.errors.custom_course}</p>
                                    )}
                                </div>
                            )}

                            {/* Intake Date & Source */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <select
                                    required
                                    value={enquireForm.data.intake_date}
                                    onChange={(e) => enquireForm.setData('intake_date', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Select Intake Date *</option>
                                    <option value="September 2026">September 2026</option>
                                    <option value="November 2026">November 2026</option>
                                    <option value="January 2027">January 2027</option>
                                    <option value="March 2027">March 2027</option>
                                    <option value="June 2027">June 2027</option>
                                </select>

                                <select
                                    value={enquireForm.data.source}
                                    onChange={(e) => enquireForm.setData('source', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Where did you hear about LSA? *</option>
                                    <option value="Google Search">Google Search</option>
                                    <option value="Social Media (Facebook / IG / TikTok)">Social Media</option>
                                    <option value="Friend / Alumni Recommendation">Friend / Alumni</option>
                                    <option value="Education Exhibition / Fair">Education Fair</option>
                                    <option value="School Counselor">School Counselor</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Captcha System */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                                <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-2 rounded-xl border border-gray-300 dark:border-gray-700">
                                    <span className="font-mono text-xl font-bold tracking-widest text-primary-700 dark:text-primary-400 bg-white dark:bg-gray-900 px-4 py-1.5 rounded-lg select-none line-through decoration-red-500 decoration-2">
                                        {enquireCaptcha}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleRefreshEnquireCaptcha}
                                        className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                                        title="Refresh Captcha"
                                    >
                                        Refresh
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter Captcha *"
                                    value={enquireCaptchaInput}
                                    onChange={(e) => {
                                        setEnquireCaptchaInput(e.target.value);
                                        setEnquireCaptchaError(false);
                                    }}
                                    className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>
                            {enquireCaptchaError && (
                                <p className="text-xs text-red-600 font-semibold">Captcha code does not match. Please try again.</p>
                            )}

                            {/* Consent Checkbox */}
                            <div className="flex items-start gap-3 pt-2">
                                <input
                                    type="checkbox"
                                    id="enquireConsent"
                                    required
                                    checked={enquireForm.data.consent}
                                    onChange={(e) => enquireForm.setData('consent', e.target.checked)}
                                    className="mt-1 w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                                />
                                <label htmlFor="enquireConsent" className="text-xs text-gray-600 dark:text-gray-300 leading-normal">
                                    I agree to receive information regarding my submitted enquiry *
                                </label>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={enquireForm.processing}
                                    className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm uppercase tracking-widest rounded-xl shadow-lg shadow-primary-600/25 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                    {enquireForm.processing ? 'SUBMITTING...' : 'SUBMIT ENQUIRY'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* APPLY FORM MODAL (Sample Image #3)                            */}
            {/* ------------------------------------------------------------- */}
            {applyOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto animate-fade-in">
                    <div className="relative w-full max-w-xl bg-[#04170c] text-white rounded-3xl shadow-2xl overflow-hidden border border-primary-500/30 my-8">
                        {/* If User is Logged In: Show Clean Header without Register/Login tabs */}
                        {user ? (
                            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-[#072614]">
                                <div>
                                    <h3 className="text-xl font-bold text-white tracking-tight">Quick Application</h3>
                                    <p className="text-xs text-primary-200 mt-0.5">Applying as <span className="font-semibold text-white">{user.name}</span> ({user.email})</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setApplyOpen(false)}
                                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>
                        ) : (
                            /* If Guest: Show Register | Login Header Tabs */
                            <>
                                <button
                                    type="button"
                                    onClick={() => setApplyOpen(false)}
                                    className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10 cursor-pointer"
                                >
                                    ✕
                                </button>
                                <div className="flex border-b border-white/10 bg-[#072614]">
                                    <button
                                        type="button"
                                        className="flex-1 py-4 text-center font-bold text-sm uppercase tracking-widest text-secondary-400 border-b-2 border-secondary-400 bg-white/5"
                                    >
                                        Apply / Register
                                    </button>
                                    <Link
                                        href={route('login')}
                                        className="flex-1 py-4 text-center font-bold text-sm uppercase tracking-widest text-gray-300 hover:text-white transition-colors"
                                    >
                                        Login
                                    </Link>
                                </div>
                            </>
                        )}

                        {/* Modal Body */}
                        <form onSubmit={submitApply} className="p-6 sm:p-8 space-y-4 max-h-[80vh] overflow-y-auto">
                            {/* Full Name */}
                            <div>
                                <input
                                    type="text"
                                    required
                                    placeholder="Full Name as per IC/Passport *"
                                    value={applyForm.data.full_name}
                                    onChange={(e) => applyForm.setData('full_name', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>

                            {/* Nationality */}
                            <div>
                                <select
                                    required
                                    value={applyForm.data.nationality}
                                    onChange={(e) => applyForm.setData('nationality', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Select Nationality *</option>
                                    <option value="Tanzanian">Tanzanian</option>
                                    <option value="Malaysian">Malaysian</option>
                                    <option value="Turkish">Turkish</option>
                                    <option value="Kenyan">Kenyan</option>
                                    <option value="Ugandan">Ugandan</option>
                                    <option value="Indian">Indian</option>
                                    <option value="Nigerian">Nigerian</option>
                                    <option value="International">Other International</option>
                                </select>
                            </div>

                            {/* Residence & Gender */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <select
                                    required
                                    value={applyForm.data.country_of_residence}
                                    onChange={(e) => applyForm.setData('country_of_residence', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Country of Residence *</option>
                                    <option value="Tanzania">Tanzania</option>
                                    <option value="Malaysia">Malaysia</option>
                                    <option value="Turkey">Turkey</option>
                                    <option value="Kenya">Kenya</option>
                                    <option value="Uganda">Uganda</option>
                                    <option value="United States">United States</option>
                                    <option value="United Kingdom">United Kingdom</option>
                                    <option value="Other">Other</option>
                                </select>

                                <select
                                    value={applyForm.data.gender}
                                    onChange={(e) => applyForm.setData('gender', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Prefer not to say</option>
                                </select>
                            </div>

                            {/* Email */}
                            <div>
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter Email Address *"
                                    value={applyForm.data.email}
                                    onChange={(e) => applyForm.setData('email', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>

                            {/* Dial Code + Phone */}
                            <div className="flex gap-2">
                                <select
                                    value={applyForm.data.dial_code}
                                    onChange={(e) => applyForm.setData('dial_code', e.target.value)}
                                    className="w-28 px-3 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="+255">+255 (TZ)</option>
                                    <option value="+60">+60 (MY)</option>
                                    <option value="+90">+90 (TR)</option>
                                    <option value="+254">+254 (KE)</option>
                                    <option value="+256">+256 (UG)</option>
                                    <option value="+1">+1 (US/CA)</option>
                                    <option value="+44">+44 (UK)</option>
                                </select>
                                <input
                                    type="tel"
                                    required
                                    placeholder="Whatsapp Number/Mobile Number *"
                                    value={applyForm.data.phone}
                                    onChange={(e) => applyForm.setData('phone', e.target.value)}
                                    className="flex-1 px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>

                            {/* Entry Level & Course */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <select
                                    required
                                    value={applyForm.data.entry_level}
                                    onChange={(e) => applyForm.setData('entry_level', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Entry Level *</option>
                                    <option value="Pre-University / Foundation">Pre-University / Foundation</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Undergraduate / Bachelor">Undergraduate / Bachelor</option>
                                    <option value="Postgraduate / Master">Postgraduate / Master</option>
                                    <option value="PhD / Doctorate">PhD / Doctorate</option>
                                    <option value="Short Courses">Short Courses</option>
                                </select>

                                <select
                                    required
                                    value={applyForm.data.course}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        applyForm.setData((prev) => ({
                                            ...prev,
                                            course: val,
                                            custom_course: val === 'Other' ? prev.custom_course : '',
                                        }));
                                    }}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-secondary-400 focus:border-secondary-400 transition-all"
                                >
                                    <option value="">Course *</option>
                                    <option value="Computer Science & IT">Computer Science & IT</option>
                                    <option value="Business & Management">Business & Management</option>
                                    <option value="Engineering">Engineering</option>
                                    <option value="Health & Medicine">Health & Medicine</option>
                                    <option value="Law & Legal Studies">Law & Legal Studies</option>
                                    <option value="English Preparatory Program">English Preparatory Program</option>
                                    <option value="Other">Other (Type custom course)</option>
                                </select>
                            </div>

                            {/* Custom Course Input when Other is selected */}
                            {applyForm.data.course === 'Other' && (
                                <div>
                                    <label className="block text-xs font-semibold text-secondary-400 mb-1.5">
                                        Specify Your Preferred Course *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        autoFocus
                                        placeholder="Type your preferred course / program *"
                                        value={applyForm.data.custom_course}
                                        onChange={(e) => applyForm.setData('custom_course', e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border-2 border-secondary-400/70 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-secondary-400 focus:border-secondary-400 transition-all placeholder-gray-400"
                                    />
                                    {applyForm.errors.custom_course && (
                                        <p className="text-xs text-red-400 mt-1 font-medium">{applyForm.errors.custom_course}</p>
                                    )}
                                </div>
                            )}

                            {/* Intake Date */}
                            <div>
                                <select
                                    required
                                    value={applyForm.data.intake_date}
                                    onChange={(e) => applyForm.setData('intake_date', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Select Intake Date *</option>
                                    <option value="September 2026">September 2026</option>
                                    <option value="November 2026">November 2026</option>
                                    <option value="January 2027">January 2027</option>
                                    <option value="March 2027">March 2027</option>
                                    <option value="June 2027">June 2027</option>
                                </select>
                            </div>

                            {/* Source */}
                            <div>
                                <select
                                    value={applyForm.data.source}
                                    onChange={(e) => applyForm.setData('source', e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                >
                                    <option value="">Where did you hear about LSA? *</option>
                                    <option value="Google Search">Google Search</option>
                                    <option value="Social Media (Facebook / IG / TikTok)">Social Media</option>
                                    <option value="Friend / Alumni Recommendation">Friend / Alumni</option>
                                    <option value="Education Exhibition / Fair">Education Fair</option>
                                    <option value="School Counselor">School Counselor</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Captcha */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                                <div className="flex items-center gap-2 bg-[#04170c] p-2 rounded-lg border border-white/10">
                                    <span className="font-mono text-xl font-bold tracking-widest text-primary-400 bg-[#072614] px-4 py-1.5 rounded select-none line-through decoration-red-500 decoration-2">
                                        {applyCaptcha}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleRefreshApplyCaptcha}
                                        className="p-2 text-gray-400 hover:text-white transition-colors"
                                        title="Refresh Captcha"
                                    >
                                        Refresh
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter Captcha *"
                                    value={applyCaptchaInput}
                                    onChange={(e) => {
                                        setApplyCaptchaInput(e.target.value);
                                        setApplyCaptchaError(false);
                                    }}
                                    className="flex-1 px-4 py-3 rounded-lg border border-white/20 bg-[#072614] text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-gray-400"
                                />
                            </div>
                            {applyCaptchaError && (
                                <p className="text-xs text-red-400 font-semibold">Captcha code does not match. Please try again.</p>
                            )}

                            {/* Consent Checkbox */}
                            <div className="flex items-start gap-3 pt-2">
                                <input
                                    type="checkbox"
                                    id="applyConsent"
                                    required
                                    checked={applyForm.data.consent}
                                    onChange={(e) => applyForm.setData('consent', e.target.checked)}
                                    className="mt-1 w-4 h-4 text-red-600 border-white/30 rounded focus:ring-red-500"
                                />
                                <label htmlFor="applyConsent" className="text-xs text-gray-300 leading-normal">
                                    I consent to receive information by signing up with Liberty Study Abroad *
                                </label>
                            </div>

                            {/* Red Submit/Register Button */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={applyForm.processing}
                                    className="w-full py-3.5 bg-secondary-400 hover:bg-secondary-300 text-navy-950 font-black text-sm uppercase tracking-widest rounded-lg shadow-lg shadow-secondary-500/30 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                    {applyForm.processing ? 'SUBMITTING...' : (user ? 'SUBMIT APPLICATION' : 'REGISTER')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
