<?php

namespace App\Support;

use App\Models\Program;
use App\Models\Scholarship;
use App\Models\Setting;
use App\Models\University;
use Illuminate\Support\Facades\Schema;

class PublicPagesCms
{
    public const CATEGORY = 'pages';

    /**
     * Ordered groups and metadata matching the LSA navigation architecture.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function catalog(): array
    {
        return [
            // Who We Are
            'about-mission' => [
                'group' => 'Who We Are',
                'label' => 'Our Mission',
                'path' => '/about/mission',
                'pageTitle' => 'Our Mission — Liberty Study Abroad',
                'badge' => 'About Liberty Study Abroad',
                'heading' => 'Empowering Students Through',
                'accentHeading' => 'Global Education Access',
                'subtitle' => 'Liberty Study Abroad connects ambitious students worldwide with accredited universities, transparent admissions, scholarship pathways, and trusted visa guidance from first inquiry to graduation.',
                'highlights' => [
                    ['title' => 'Direct & Transparent Admissions', 'description' => 'We streamline international university applications with clear eligibility checks, verified documentation, and direct institutional channels.'],
                    ['title' => 'Global Opportunity Without Borders', 'description' => 'Students across Africa, Asia, Europe, and the Americas rely on our advisors to unlock accredited programs and merit-based funding.'],
                    ['title' => 'Student-First Counseling', 'description' => 'Every recommendation is tailored to academic goals, career trajectory, and family budget—never one-size-fits-all placements.'],
                ],
                'sections' => [
                    [
                        'heading' => 'Our Vision',
                        'body' => 'To be the most trusted international admissions partner, making world-class higher education accessible, affordable, and stress-free for every qualified learner.',
                        'bullets' => [
                            'Verified partnerships with accredited universities worldwide',
                            'End-to-end document preparation, scholarship coaching, and visa readiness',
                            'Dedicated pre-departure and post-arrival student support',
                        ],
                    ],
                    [
                        'heading' => 'Our Core Values',
                        'body' => 'Integrity, academic rigor, and lifelong mentorship guide every interaction between our counsellors, students, parents, and university partners.',
                        'bullets' => [
                            'Honest guidance on tuition, living costs, and admission timelines',
                            'Zero hidden surprises during offer issuance or visa processing',
                            'Continuous support from campus arrival through career launch',
                        ],
                    ],
                ],
                'ctaTitle' => 'Ready to Shape Your Global Future?',
                'ctaSubtitle' => 'Speak directly with our senior admissions counsellors for personalized university, scholarship, and visa guidance.',
                'ctaButtonLabel' => 'Book Free Consultation',
                'ctaButtonHref' => '/appointments',
            ],
            'about-leadership' => [
                'group' => 'Who We Are',
                'label' => 'Leadership',
                'path' => '/about/leadership',
                'pageTitle' => 'Leadership — Liberty Study Abroad',
                'badge' => 'Governance & Expertise',
                'heading' => 'Meet Our Global',
                'accentHeading' => 'Admissions Leadership',
                'subtitle' => 'Our leadership team brings together international educators, enrollment specialists, and visa compliance advisors dedicated to student success.',
                'highlights' => [
                    ['title' => 'Academic Advisory Office', 'description' => 'Guides curriculum matching, credit transfer assessments, and degree pathway selection for undergraduate, master’s, and PhD applicants.'],
                    ['title' => 'Visa & Compliance Directorate', 'description' => 'Maintains up-to-date embassy requirements, financial proof standards, and pre-interview coaching across major study destinations.'],
                    ['title' => 'University Partnerships Team', 'description' => 'Builds direct institutional relationships, secures exclusive tuition scholarships, and oversees fast-track offer turnarounds.'],
                ],
                'sections' => [
                    [
                        'heading' => 'Ethical Recruitment Standards',
                        'body' => 'Liberty Study Abroad operates under strict international student recruitment principles to protect applicant welfare and academic quality.',
                        'bullets' => [
                            'Clear written guidance on program entry requirements and fees',
                            'Direct verification of transcripts, English scores, and offer letters',
                            'Accountable case officers assigned to every active application',
                        ],
                    ],
                    [
                        'heading' => 'Connect With Our Counsellors',
                        'body' => 'Whether you are a prospective student, parent, or university representative, our senior team is available for 1-on-1 consultations.',
                        'bullets' => [
                            'Virtual video consultations via Live Meet & Zoom',
                            'Direct WhatsApp & Student Portal messaging support',
                            'Dedicated institutional partnership onboarding',
                        ],
                    ],
                ],
                'ctaTitle' => 'Speak With Our Leadership & Counsellors',
                'ctaSubtitle' => 'Schedule a 1-on-1 session to discuss your academic pathway or institutional partnership.',
                'ctaButtonLabel' => 'Schedule Meeting',
                'ctaButtonHref' => '/appointments',
            ],
            'about-careers' => [
                'group' => 'Who We Are',
                'label' => 'Careers',
                'path' => '/about/careers',
                'pageTitle' => 'Careers — Liberty Study Abroad',
                'badge' => 'Join Our Mission',
                'heading' => 'Build Your Career in',
                'accentHeading' => 'International Education',
                'subtitle' => 'Help students transform their futures. We are always excited to meet passionate admissions counsellors, visa specialists, and regional partnership managers.',
                'highlights' => [
                    ['title' => 'Admissions Counsellors', 'description' => 'Guide applicants from initial university shortlisting through offer acceptance and scholarship applications.'],
                    ['title' => 'Student Success Coaches', 'description' => 'Support accepted students with pre-departure briefings, housing coordination, and first-semester transition.'],
                    ['title' => 'University Relations Specialists', 'description' => 'Expand our global partner network and coordinate joint recruitment fairs, webinars, and institutional events.'],
                ],
                'sections' => [
                    [
                        'heading' => 'Why Work With Liberty Study Abroad',
                        'body' => 'We combine modern digital admissions tools with human mentorship in a collaborative, impact-driven environment.',
                        'bullets' => [
                            'Direct impact on thousands of international student journeys',
                            'Flexible hybrid and remote regional collaboration',
                            'Ongoing training on global higher-education and visa policies',
                        ],
                    ],
                    [
                        'heading' => 'How to Apply',
                        'body' => 'Send your CV and a short note about the role you are interested in via our Contact page or email info@libertystudyabroad.com.',
                        'bullets' => [
                            'Include your relevant education or counseling background',
                            'Highlight regional markets or languages you support',
                            'Our talent team responds to qualified candidates promptly',
                        ],
                    ],
                ],
                'ctaTitle' => 'Ready to Join Our Team?',
                'ctaSubtitle' => 'Submit your CV or reach out to our admissions leadership team today.',
                'ctaButtonLabel' => 'Send Your Application',
                'ctaButtonHref' => '/contact',
            ],

            // Connect
            'contact' => [
                'group' => 'Connect',
                'label' => 'Contact Us',
                'path' => '/contact',
                'pageTitle' => 'Contact Us — Global Admissions & Student Support',
                'badge' => 'Get in Touch',
                'heading' => 'Contact',
                'accentHeading' => 'Liberty Study Abroad',
                'subtitle' => 'Have questions about admissions, partner universities, or application deadlines? Our team is here to help.',
                'highlights' => [],
                'sections' => [],
                'ctaTitle' => 'Send us a Message',
                'ctaSubtitle' => 'Our admissions counsellors respond promptly via email and WhatsApp.',
                'ctaButtonLabel' => 'Send Message',
                'ctaButtonHref' => '/contact',
            ],
            'partners' => [
                'group' => 'Connect',
                'label' => 'For Universities',
                'path' => '/partners',
                'pageTitle' => 'For Universities & Partners — Liberty Study Abroad',
                'badge' => 'Institutional Partnerships',
                'heading' => 'Partner With Us to Reach',
                'accentHeading' => 'Qualified Global Students',
                'subtitle' => 'Liberty Study Abroad connects accredited universities and colleges with pre-screened, document-verified international applicants ready to enroll.',
                'highlights' => [
                    ['title' => 'Pre-Verified Applications', 'description' => 'Every student file is checked for passport validity, academic transcripts, and English proficiency before submission.'],
                    ['title' => 'Targeted Program Visibility', 'description' => 'Showcase your institution, flagship degrees, tuition scholarships, and upcoming webinars directly to high-intent students.'],
                    ['title' => 'High Visa & Enrollment Conversion', 'description' => 'Our dedicated visa prep and pre-departure orientation help maximize offer-to-enrollment yields each intake.'],
                ],
                'sections' => [],
                'ctaTitle' => 'Become a Partner Institution',
                'ctaSubtitle' => 'Connect with our University Partnerships directorate to onboard your programs.',
                'ctaButtonLabel' => 'Partner With Us',
                'ctaButtonHref' => '/contact',
            ],
            'news' => [
                'group' => 'Connect',
                'label' => 'Newsroom',
                'path' => '/news',
                'pageTitle' => 'Newsroom & Updates — Liberty Study Abroad',
                'badge' => 'Newsroom & Press',
                'heading' => 'Latest News &',
                'accentHeading' => 'Global Education Updates',
                'subtitle' => 'Read institutional announcements, new university partnerships, scholarship launches, and international student visa policy updates.',
                'highlights' => [],
                'sections' => [],
                'ctaTitle' => 'Need Admissions Guidance?',
                'ctaSubtitle' => 'Book a free advising session with our senior counsellors.',
                'ctaButtonLabel' => 'Book Free Consultation',
                'ctaButtonHref' => '/appointments',
            ],

            // Community
            'stories' => [
                'group' => 'Community',
                'label' => 'Student Stories',
                'path' => '/stories',
                'pageTitle' => 'Student Stories & Insights — Liberty Study Abroad',
                'badge' => 'Student Voices',
                'heading' => 'Inspiring International',
                'accentHeading' => 'Student Stories',
                'subtitle' => 'Discover real admission journeys, campus experiences, and scholarship wins from Liberty Study Abroad students across the globe.',
                'highlights' => [],
                'sections' => [],
                'ctaTitle' => 'Start Your Own Story',
                'ctaSubtitle' => 'Explore partner universities or book a consultation with a senior counsellor.',
                'ctaButtonLabel' => 'Book Free Consultation',
                'ctaButtonHref' => '/appointments',
            ],
            'ambassadors' => [
                'group' => 'Community',
                'label' => 'Ambassadors',
                'path' => '/ambassadors',
                'pageTitle' => 'Student Ambassadors — Liberty Study Abroad',
                'badge' => 'Global Student Community',
                'heading' => 'Connect With Our',
                'accentHeading' => 'Student Ambassadors',
                'subtitle' => 'Hear firsthand from international students already studying at our partner universities about campus life, academics, housing, and adapting abroad.',
                'highlights' => [
                    ['title' => 'Peer-to-Peer Insights', 'description' => 'Get honest advice about courses, professors, student clubs, and settling into a new city from students who made the move.'],
                    ['title' => 'Arrival & Orientation Buddies', 'description' => 'New arrivals connect with experienced ambassadors for airport tips, local transport, banking, and campus tours.'],
                    ['title' => 'Become an LSA Ambassador', 'description' => 'Current students can represent Liberty Study Abroad on campus, mentor incoming applicants, and earn leadership recognition.'],
                ],
                'sections' => [],
                'ctaTitle' => 'Want to Represent Liberty Study Abroad?',
                'ctaSubtitle' => 'Apply to join our international campus ambassador program.',
                'ctaButtonLabel' => 'Apply as Ambassador',
                'ctaButtonHref' => '/contact',
            ],
            'alumni' => [
                'group' => 'Community',
                'label' => 'Alumni Network',
                'path' => '/alumni',
                'pageTitle' => 'Alumni Network — Liberty Study Abroad',
                'badge' => 'Lifelong Global Network',
                'heading' => 'Liberty Study Abroad',
                'accentHeading' => 'Global Alumni Network',
                'subtitle' => 'Our support continues beyond graduation. Join a growing international community of graduates working across engineering, healthcare, business, and technology.',
                'highlights' => [
                    ['title' => 'Career & Mentorship', 'description' => 'Connect with graduates across global hubs for industry advice, portfolio reviews, and post-study work visa experiences.'],
                    ['title' => 'Global Meetups & Webinars', 'description' => 'Participate in virtual career panels, regional alumni gatherings, and university networking events throughout the year.'],
                    ['title' => 'Graduate School Pathways', 'description' => 'Returning alumni receive priority advising for Master’s, MBA, PhD, and research fellowship applications.'],
                ],
                'sections' => [],
                'ctaTitle' => 'Stay Connected With LSA Alumni',
                'ctaSubtitle' => 'Attend upcoming career webinars or explore postgraduate progression pathways.',
                'ctaButtonLabel' => 'Explore Events',
                'ctaButtonHref' => '/events',
            ],

            // Living
            'housing' => [
                'group' => 'Living',
                'label' => 'Accommodations',
                'path' => '/housing',
                'pageTitle' => 'Student Accommodations — Liberty Study Abroad',
                'badge' => 'Living Abroad',
                'heading' => 'Safe & Comfortable',
                'accentHeading' => 'Student Accommodations',
                'subtitle' => 'Securing reliable housing before you board your flight gives you and your family complete peace of mind from day one.',
                'highlights' => [
                    ['title' => 'On-Campus University Dorms', 'description' => 'Direct assistance reserving official university residence halls with meal plans, high-speed internet, and 24/7 campus security.'],
                    ['title' => 'Verified Student Residences', 'description' => 'Private studios and shared apartments vetted for proximity to campus, transparent lease terms, and student-friendly amenities.'],
                    ['title' => 'Airport Pickup & Check-In', 'description' => 'Pre-departure checklists and arrival coordination so your move-in is smooth even if you land late at night.'],
                ],
                'sections' => [],
                'ctaTitle' => 'Need Student Housing Assistance?',
                'ctaSubtitle' => 'Let our student settlement desk arrange verified campus or off-campus accommodation.',
                'ctaButtonLabel' => 'Request Housing Support',
                'ctaButtonHref' => '/appointments',
            ],
            'cost-of-living' => [
                'group' => 'Living',
                'label' => 'Cost of Living',
                'path' => '/cost-of-living',
                'pageTitle' => 'Cost of Living Guide — Liberty Study Abroad',
                'badge' => 'Financial Planning',
                'heading' => 'Transparent Student',
                'accentHeading' => 'Cost of Living Guide',
                'subtitle' => 'Plan your study abroad budget with confidence. Understand typical monthly housing, food, transport, and health insurance expenses across top destinations.',
                'highlights' => [
                    ['title' => 'Accommodation (40–50%)', 'description' => 'On-campus dormitories and shared student apartments generally offer the most predictable monthly utility-inclusive rates.'],
                    ['title' => 'Food, Transit & Books (30–40%)', 'description' => 'Student transit passes, campus cafeterias, and digital textbooks help keep day-to-day living costs highly manageable.'],
                    ['title' => 'Scholarships & Part-Time Work', 'description' => 'Combine merit tuition grants with permitted student part-time work hours to offset living expenses responsibly.'],
                ],
                'sections' => [],
                'ctaTitle' => 'Build Your Personalized Study Budget',
                'ctaSubtitle' => 'Speak with a counsellor to compare total annual expenses across destinations.',
                'ctaButtonLabel' => 'Browse Scholarships',
                'ctaButtonHref' => '/scholarships',
            ],
            'safety' => [
                'group' => 'Living',
                'label' => 'Safety & Wellness',
                'path' => '/safety',
                'pageTitle' => 'Student Safety & Wellness — Liberty Study Abroad',
                'badge' => 'Care & Protection',
                'heading' => 'Your Safety, Health &',
                'accentHeading' => 'Campus Wellness First',
                'subtitle' => 'Studying in a new country should feel exciting and secure. We prepare students and families with health coverage, emergency contacts, and campus support resources.',
                'highlights' => [
                    ['title' => '24/7 Campus Security & Orientation', 'description' => 'Every partner university provides emergency hotlines, safe-walk services, and mandatory international safety briefings.'],
                    ['title' => 'Student Health Insurance', 'description' => 'Guidance on mandatory student health plans, campus clinics, and registration with local medical providers upon arrival.'],
                    ['title' => 'Mental Health & Cultural Adaptation', 'description' => 'Access confidential university counseling, peer support groups, and advisor check-ins throughout your adjustment period.'],
                ],
                'sections' => [],
                'ctaTitle' => 'Questions About Student Welfare Abroad?',
                'ctaSubtitle' => 'Connect with our counsellors for destination-specific safety and health coverage briefings.',
                'ctaButtonLabel' => 'Talk to a Counsellor',
                'ctaButtonHref' => '/appointments',
            ],

            // Application
            'how-to-apply' => [
                'group' => 'Application',
                'label' => 'How to Apply',
                'path' => '/process/how-to-apply',
                'pageTitle' => 'How to Apply — Admissions Process & Roadmap',
                'badge' => 'Step-by-Step Admissions Roadmap',
                'heading' => 'How to Apply for',
                'accentHeading' => 'Your Degree',
                'subtitle' => 'Follow our streamlined 4-step application procedure to secure your international university admission and scholarship funding.',
                'highlights' => [
                    ['title' => 'Choose Your Degree & University', 'description' => 'Explore accredited partner universities, degree levels (Undergraduate, Postgraduate, PhD), and specialized faculties across global destinations.', 'link' => '/universities', 'linkText' => 'Explore Universities →'],
                    ['title' => 'Submit Online Application', 'description' => 'Complete the standardized online application form, upload your academic transcripts, identification (passport), and statement of purpose.', 'link' => '/programs', 'linkText' => 'Browse Degree Programs →'],
                    ['title' => 'Receive Official Offer Letter', 'description' => 'Admissions committees review your dossier. Successful candidates receive conditional and unconditional admission offer letters within 48–72 hours.', 'link' => '/appointments', 'linkText' => 'Talk to an Admissions Counsellor →'],
                    ['title' => 'Visa & Enrollment Confirmation', 'description' => 'Get full visa guidance (CAS / I-20 documentation, proof of funds, embassy interview prep) and complete your course registration.', 'link' => '/success-center', 'linkText' => 'Visa & Success Center →'],
                ],
                'sections' => [],
                'ctaBadge' => 'Personalized Support',
                'ctaTitle' => 'Need guidance with your documents?',
                'ctaSubtitle' => 'Our experienced education counsellors review your transcripts and guide you through program matching and scholarship essays at zero cost.',
                'ctaButtonLabel' => 'Book Free Advising Session →',
                'ctaButtonHref' => '/appointments',
            ],
            'requirements' => [
                'group' => 'Application',
                'label' => 'Requirements',
                'path' => '/process/requirements',
                'pageTitle' => 'Admission Requirements — Academic & Language Criteria',
                'badge' => 'Admission Standards',
                'heading' => 'Admission',
                'accentHeading' => 'Requirements',
                'subtitle' => 'Clear academic criteria and documentation checklists for undergraduate, postgraduate, doctoral, and language proficiency admissions.',
                'highlights' => [],
                'sections' => [
                    [
                        'heading' => 'Undergraduate Degrees (Bachelors)',
                        'badge' => 'BSc / BA / BEng',
                        'body' => 'Standard academic and identity requirements for direct undergraduate admission.',
                        'bullets' => [
                            'High School Diploma, A-Levels, IB Diploma, WAEC, KCSE, NECTA, or equivalent high school certification.',
                            'Minimum Grade / GPA equivalent to 2.5–3.0 / 4.0 or Division II / Grade B.',
                            'Official High School Academic Transcripts (Certified copies).',
                            'Valid International Passport (Minimum 6 months validity).',
                            'Statement of Purpose (1-page explaining academic interest).',
                        ],
                    ],
                    [
                        'heading' => 'Postgraduate Programs (Masters)',
                        'badge' => 'MSc / MBA / MA / MEng',
                        'body' => 'Standard entry criteria for taught Master’s and MBA programs.',
                        'bullets' => [
                            "Recognized Bachelor's Degree (Honours or equivalent) in a relevant discipline.",
                            'Minimum GPA of 2.75 / 4.0 or Second Class Honours (Upper/Lower Division).',
                            'Complete University Academic Transcripts & Degree Certificate.',
                            'Two Academic or Professional Reference Letters.',
                            'Curriculum Vitae (CV) / Resume showcasing relevant work or research experience.',
                        ],
                    ],
                    [
                        'heading' => 'Doctoral Degrees (PhDs & Research)',
                        'badge' => 'PhD / DPhil / Doctorate',
                        'body' => 'Research proposal and supervision criteria for doctoral candidates.',
                        'bullets' => [
                            "Master's Degree with Merit or Distinction from an accredited institution.",
                            'Comprehensive Research Proposal (3,000–5,000 words outlining methodology & scope).',
                            'Academic Publications or Master’s Thesis Summary.',
                            'Faculty Advisor / Supervisor Alignment & Recommendation Letters.',
                            'Interview with Departmental Admissions Board.',
                        ],
                    ],
                    [
                        'heading' => 'English Language Proficiency Tests',
                        'badge' => 'IELTS / TOEFL / Duolingo / MOI',
                        'body' => 'Accepted English proficiency proofs and exemption pathways.',
                        'bullets' => [
                            'IELTS Academic: Overall 6.0–6.5 (No sub-band below 5.5).',
                            'TOEFL iBT: 80–90 minimum score.',
                            'Duolingo English Test: 105–120 score accepted by most partner universities.',
                            'Medium of Instruction (MOI) English exemption letter available for students who completed previous studies in English.',
                        ],
                    ],
                ],
                'ctaTitle' => 'Unsure If You Meet Entry Requirements?',
                'ctaSubtitle' => 'Book a free eligibility evaluation with our senior admissions counsellors.',
                'ctaButtonLabel' => 'Check My Eligibility →',
                'ctaButtonHref' => '/appointments',
            ],
            'deadlines' => [
                'group' => 'Application',
                'label' => 'Deadlines',
                'path' => '/process/deadlines',
                'pageTitle' => 'Admission Deadlines & Intake Calendar',
                'badge' => 'Academic Calendar',
                'heading' => 'Admission Deadlines',
                'accentHeading' => '& Intake Dates',
                'subtitle' => 'Stay ahead of institutional cutoff dates, priority scholarship deadlines, and visa processing timelines.',
                'highlights' => [],
                'sections' => [
                    [
                        'heading' => 'Fall Intake (September / October)',
                        'badge' => 'Primary Academic Intake',
                        'body' => 'Main annual intake across UK, Europe, North America, Asia, and Malaysia.',
                        'bullets' => [
                            'Scholarship & Early Bird Priority: April 30',
                            'General Application Deadline: July 15',
                            'Late Enrollment & Visa Clearance: August 15',
                            'Orientation & Classes Begin: Mid September',
                        ],
                    ],
                    [
                        'heading' => 'Spring Intake (January / February)',
                        'badge' => 'Secondary Intake',
                        'body' => 'Popular mid-year entry across partner universities worldwide.',
                        'bullets' => [
                            'Early Application & Grants: October 15',
                            'Final Application Submission: November 30',
                            'CAS / Visa Processing Cutoff: December 20',
                            'Semester Classes Begin: Late January / February',
                        ],
                    ],
                    [
                        'heading' => 'Summer & Short Courses Intake (May / June)',
                        'badge' => 'Accelerated / Rolling',
                        'body' => 'Flexible accelerated, foundation, and short-course intakes.',
                        'bullets' => [
                            'Application Submission: March 15',
                            'Document & Visa Submission: April 15',
                            'Program Commencement: Late May / June',
                            'Continuous Rolling Admissions: All Year Round',
                        ],
                    ],
                ],
                'ctaTitle' => 'Apply Ahead of Priority Deadlines',
                'ctaSubtitle' => 'Early applicants enjoy higher scholarship allocation and smoother visa timelines.',
                'ctaButtonLabel' => 'Explore Programs →',
                'ctaButtonHref' => '/programs',
            ],

            // Support
            'visa' => [
                'group' => 'Support',
                'label' => 'Visa & Immigration',
                'path' => '/process/visa',
                'pageTitle' => 'Visa & Immigration — Student Visa Guidance',
                'badge' => 'Immigration & Travel Assistance',
                'heading' => 'Student Visa &',
                'accentHeading' => 'Immigration Support',
                'subtitle' => 'Complete visa application roadmaps, proof of funds guidance, and embassy interview coaching with high success rates.',
                'highlights' => [
                    ['title' => '1. Receive CAS or I-20 Confirmation', 'description' => 'Upon accepting your university offer, your institution issues the official Confirmation of Acceptance for Studies (CAS - UK) or Form I-20 (US/Canada).'],
                    ['title' => '2. Financial Proof & Bank Statements', 'description' => 'Prepare authenticated bank statements showing tuition plus 9–12 months of living expenses held for the mandatory holding period.'],
                    ['title' => '3. Online Visa Application & Biometrics', 'description' => 'Complete the government student visa portal (e.g. UKVI, Malaysia EMGS, Canada IRCC, US DS-160), pay required health fees, and schedule biometrics.'],
                    ['title' => '4. Embassy Interview Preparation', 'description' => 'Our visa counsellors conduct mock interviews covering academic intent, post-graduation plans, and credibility questions.'],
                ],
                'sections' => [],
                'ctaBadge' => 'Visa Compliance Desk',
                'ctaTitle' => 'Book 1-on-1 Visa Coaching',
                'ctaSubtitle' => 'Have our certified immigration counsellors review your financial sponsor documents before submission.',
                'ctaButtonLabel' => 'Schedule Visa Session →',
                'ctaButtonHref' => '/appointments',
            ],
            'financing' => [
                'group' => 'Support',
                'label' => 'Tuition & Financing',
                'path' => '/process/financing',
                'pageTitle' => 'Tuition & Financing — Payment Plans & Student Funding',
                'badge' => 'Financial Guidance & Funding',
                'heading' => 'Tuition &',
                'accentHeading' => 'Financing Options',
                'subtitle' => 'Flexible payment schedules, scholarship opportunities, and funding pathways designed to make international education affordable.',
                'highlights' => [
                    ['title' => 'Flexible Tuition Installments', 'description' => 'Pay your tuition in 2 to 4 manageable semester installments rather than lump sums, easing financial planning for international students.'],
                    ['title' => 'Scholarships & Merit Grants', 'description' => 'Up to 50%–100% tuition reduction awards available based on academic excellence, leadership, and regional eligibility.'],
                    ['title' => 'International Student Loans', 'description' => 'Access education financing guidance through recognized partner institutions and sponsors with flexible repayment terms.'],
                    ['title' => 'Part-Time Work & Study', 'description' => 'Work up to 20 hours per week during term time and full-time during vacations under standard international student visa permissions.'],
                ],
                'sections' => [],
                'ctaBadge' => 'Tuition Grants',
                'ctaTitle' => 'Explore Scholarship Grants',
                'ctaSubtitle' => 'Check active scholarship funds and fee reduction criteria across our partner directory and government sponsors.',
                'ctaButtonLabel' => 'Browse Scholarships →',
                'ctaButtonHref' => '/scholarships',
            ],
            'scholarships' => [
                'group' => 'Support',
                'label' => 'Scholarships Page Banner',
                'path' => '/scholarships',
                'pageTitle' => 'Scholarships & Grants — Liberty Study Abroad',
                'badge' => 'Merit & Full-Funding Opportunities',
                'heading' => 'Scholarships & Grants for',
                'accentHeading' => 'Global Degrees',
                'subtitle' => 'Explore university merit awards, government scholarships, and international funding opportunities tailored to your study level.',
                'highlights' => [],
                'sections' => [],
                'ctaTitle' => 'Need Scholarship Essay Coaching?',
                'ctaSubtitle' => 'Our senior counsellors help polish your statement of purpose and scholarship documents.',
                'ctaButtonLabel' => 'Book Free Consultation →',
                'ctaButtonHref' => '/appointments',
            ],

            // Header MegaMenu Promo Card
            'expert-advice' => [
                'group' => 'Header MegaMenu',
                'label' => 'Expert Advice Card',
                'path' => '/appointments',
                'pageTitle' => 'Expert Advice Card',
                'badge' => 'Expert Advice',
                'heading' => 'Academic Excellence awaits.',
                'accentHeading' => '',
                'subtitle' => 'Book a free consultation session with our senior counsellors.',
                'highlights' => [],
                'sections' => [],
                'ctaTitle' => 'Academic Excellence awaits.',
                'ctaSubtitle' => 'Book a free consultation session with our senior counsellors.',
                'ctaButtonLabel' => 'Book Now',
                'ctaButtonHref' => '/appointments',
            ],
        ];
    }

    /**
     * Get merged CMS data (defaults + DB override) for a single page slug.
     *
     * @return array<string, mixed>
     */
    public static function get(string $slug): array
    {
        $catalog = self::catalog();
        $default = $catalog[$slug] ?? reset($catalog);

        try {
            if (Schema::hasTable('settings')) {
                $raw = Setting::where('category', self::CATEGORY)
                    ->where('key', "page_{$slug}")
                    ->value('value');

                if (is_string($raw) && $raw !== '') {
                    $decoded = json_decode($raw, true);
                    if (is_array($decoded)) {
                        return array_merge($default, $decoded);
                    }
                }
            }
        } catch (\Throwable) {
            // Fall back to default safely
        }

        return $default;
    }

    /**
     * Get all pages merged with any DB customizations (for Admin Settings -> Public Pages CMS).
     *
     * @return array<string, array<string, mixed>>
     */
    public static function all(): array
    {
        $catalog = self::catalog();
        $saved = [];

        try {
            if (Schema::hasTable('settings')) {
                $rows = Setting::where('category', self::CATEGORY)->pluck('value', 'key')->toArray();
                foreach ($rows as $key => $val) {
                    if (str_starts_with($key, 'page_') && is_string($val)) {
                        $decoded = json_decode($val, true);
                        if (is_array($decoded)) {
                            $saved[substr($key, 5)] = $decoded;
                        }
                    }
                }
            }
        } catch (\Throwable) {
            // Fall back to defaults
        }

        $result = [];
        foreach ($catalog as $slug => $defaults) {
            $merged = isset($saved[$slug]) ? array_merge($defaults, $saved[$slug]) : $defaults;
            $merged['slug'] = $slug;
            $merged['is_customized'] = isset($saved[$slug]);
            $result[$slug] = $merged;
        }

        return $result;
    }

    /**
     * Save customized content for a page slug.
     *
     * @param  array<string, mixed>  $data
     */
    public static function save(string $slug, array $data): void
    {
        $catalog = self::catalog();
        if (! isset($catalog[$slug])) {
            abort(404, 'Unknown CMS page slug.');
        }

        $clean = [
            'pageTitle' => trim((string) ($data['pageTitle'] ?? $catalog[$slug]['pageTitle'])),
            'badge' => trim((string) ($data['badge'] ?? $catalog[$slug]['badge'])),
            'heading' => trim((string) ($data['heading'] ?? $catalog[$slug]['heading'])),
            'accentHeading' => trim((string) ($data['accentHeading'] ?? $catalog[$slug]['accentHeading'])),
            'subtitle' => trim((string) ($data['subtitle'] ?? $catalog[$slug]['subtitle'])),
            'ctaBadge' => trim((string) ($data['ctaBadge'] ?? ($catalog[$slug]['ctaBadge'] ?? 'Personalized Support'))),
            'ctaTitle' => trim((string) ($data['ctaTitle'] ?? ($catalog[$slug]['ctaTitle'] ?? ''))),
            'ctaSubtitle' => trim((string) ($data['ctaSubtitle'] ?? ($catalog[$slug]['ctaSubtitle'] ?? ''))),
            'ctaButtonLabel' => trim((string) ($data['ctaButtonLabel'] ?? ($catalog[$slug]['ctaButtonLabel'] ?? 'Book Consultation'))),
            'ctaButtonHref' => FooterCms::sanitizeHref((string) ($data['ctaButtonHref'] ?? ($catalog[$slug]['ctaButtonHref'] ?? '/appointments'))),
            'highlights' => [],
            'sections' => [],
        ];

        if (isset($data['highlights']) && is_array($data['highlights'])) {
            foreach ($data['highlights'] as $item) {
                $title = trim((string) ($item['title'] ?? ''));
                $desc = trim((string) ($item['description'] ?? ''));
                if ($title !== '' || $desc !== '') {
                    $entry = [
                        'title' => $title,
                        'description' => $desc,
                    ];
                    if (! empty($item['link'])) {
                        $entry['link'] = FooterCms::sanitizeHref((string) $item['link']);
                    }
                    if (! empty($item['linkText'])) {
                        $entry['linkText'] = trim((string) $item['linkText']);
                    }
                    $clean['highlights'][] = $entry;
                }
            }
        }

        if (isset($data['sections']) && is_array($data['sections'])) {
            foreach ($data['sections'] as $sec) {
                $heading = trim((string) ($sec['heading'] ?? ''));
                $body = trim((string) ($sec['body'] ?? ''));
                $bulletsRaw = $sec['bullets'] ?? [];
                if (is_string($bulletsRaw)) {
                    $bulletsRaw = preg_split('/\r\n|\r|\n/', $bulletsRaw) ?: [];
                }
                $bullets = array_values(array_filter(
                    array_map(fn ($b) => trim((string) $b), is_array($bulletsRaw) ? $bulletsRaw : []),
                    fn (string $b) => $b !== ''
                ));

                if ($heading !== '' || $body !== '' || count($bullets) > 0) {
                    $entry = [
                        'heading' => $heading,
                        'body' => $body,
                        'bullets' => $bullets,
                    ];
                    if (! empty($sec['badge'])) {
                        $entry['badge'] = trim((string) $sec['badge']);
                    }
                    $clean['sections'][] = $entry;
                }
            }
        }

        Setting::set(
            "page_{$slug}",
            json_encode($clean, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            self::CATEGORY,
            'json'
        );
    }

    /**
     * Reset a page slug back to its built-in defaults.
     */
    public static function reset(string $slug): void
    {
        if (Schema::hasTable('settings')) {
            Setting::where('category', self::CATEGORY)
                ->where('key', "page_{$slug}")
                ->delete();
        }
    }

    /**
     * Return live Expert Advice promo card payload for MegaMenu.
     *
     * @return array<string, string>
     */
    public static function expertAdvice(): array
    {
        $card = self::get('expert-advice');

        return [
            'badge' => (string) ($card['badge'] ?: 'Expert Advice'),
            'title' => (string) ($card['heading'] ?: ($card['ctaTitle'] ?: 'Academic Excellence awaits.')),
            'subtitle' => (string) ($card['subtitle'] ?: ($card['ctaSubtitle'] ?: 'Book a free consultation session with our senior counsellors.')),
            'button_label' => (string) ($card['ctaButtonLabel'] ?: 'Book Now'),
            'button_href' => (string) ($card['ctaButtonHref'] ?: '/appointments'),
        ];
    }

    /**
     * Build dynamic institutional stats for pages like Our Mission and For Universities.
     *
     * @return array<int, array{value: string, label: string}>
     */
    public static function liveStats(string $slug): array
    {
        $univCount = Schema::hasTable('universities') ? University::count() : 0;
        $countryCount = Schema::hasTable('universities') ? University::distinct('country')->count() : 0;
        $programCount = Schema::hasTable('programs') ? Program::count() : 0;
        $scholarshipCount = Schema::hasTable('scholarships') ? Scholarship::count() : 0;

        if ($slug === 'about-mission') {
            return [
                ['value' => ($univCount > 0 ? $univCount : 50) . '+', 'label' => 'Partner Universities'],
                ['value' => ($countryCount > 0 ? $countryCount : 15) . '+', 'label' => 'Study Destinations'],
                ['value' => ($programCount > 0 ? $programCount : 200) . '+', 'label' => 'Degree Programs'],
                ['value' => ($scholarshipCount > 0 ? $scholarshipCount : 25) . '+', 'label' => 'Scholarship Pathways'],
            ];
        }

        if ($slug === 'partners') {
            return [
                ['value' => ($univCount > 0 ? $univCount : 50) . '+', 'label' => 'Active Partners'],
                ['value' => '100%', 'label' => 'Document Pre-Screening'],
                ['value' => '24/7', 'label' => 'Portal Tracking'],
                ['value' => 'Global', 'label' => 'Applicant Reach'],
            ];
        }

        return [];
    }
}

