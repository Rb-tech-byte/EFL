@php
    $siteName = config('app.name', 'Liberty Study Abroad');
    $siteDescription = 'Discover world-class universities, scholarships, simplified direct admissions, and expert student visa guidance with Liberty Study Abroad.';
    $customFavicon = null;
    try {
        if (\Illuminate\Support\Facades\Schema::hasTable('settings')) {
            $sysSettings = \App\Models\Setting::where('category', 'system')->pluck('value', 'key');
            $siteName = $sysSettings['site_name'] ?? $siteName;
            $siteDescription = $sysSettings['site_description'] ?? $siteDescription;
            $customFavicon = $sysSettings['site_favicon'] ?? null;
        }
    } catch (\Throwable $e) {
        // Fallback safely when DB is unavailable
    }
    $ogImage = url('/icons/og-image.png');
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#003da5">
    <meta name="application-name" content="{{ $siteName }}">
    <meta name="author" content="{{ $siteName }}">
    <meta name="robots" content="index, follow">
    <meta inertia head-key="description" name="description" content="{{ $siteDescription }}">
    <meta name="keywords" content="study abroad, international universities, university admissions, scholarships, student visa, degree programs, Liberty Study Abroad, LSA">
    <link rel="canonical" href="{{ url()->current() }}">

    <title inertia>{{ $siteName }}</title>

    <!-- Favicons & App Icons -->
    @if($customFavicon && $customFavicon !== '/favicon.svg')
        <link rel="icon" href="{{ $customFavicon }}">
    @endif
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">

    <!-- Open Graph / Social Sharing -->
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="{{ $siteName }}">
    <meta property="og:locale" content="en_US">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta inertia head-key="og:title" property="og:title" content="{{ $siteName }} — Global University Admissions &amp; Scholarships">
    <meta inertia head-key="og:description" property="og:description" content="{{ $siteDescription }}">
    <meta property="og:image" content="{{ $ogImage }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{{ $siteName }} — Study Abroad Platform">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta inertia head-key="twitter:title" name="twitter:title" content="{{ $siteName }} — Global University Admissions &amp; Scholarships">
    <meta inertia head-key="twitter:description" name="twitter:description" content="{{ $siteDescription }}">
    <meta name="twitter:image" content="{{ $ogImage }}">

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

    <!-- Scripts -->
    @routes
    @viteReactRefresh
    @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])

    @inertiaHead
</head>

<body class="font-sans antialiased">
    @inertia
</body>

</html>
