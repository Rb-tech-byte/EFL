@php
    $seo = \App\Support\SeoMeta::forRequest(request());
    $basePath = $seo['basePath'];
    $assetUrl = function (string $path) use ($basePath): string {
        $norm = '/' . ltrim($path, '/');
        return ($basePath !== '' && !str_starts_with($norm, $basePath . '/')) ? $basePath . $norm : $norm;
    };
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#006828">
    <meta name="application-name" content="{{ $seo['siteName'] }}">
    <meta name="apple-mobile-web-app-title" content="{{ $seo['siteName'] }}">
    <meta name="author" content="Liberty Study Abroad Consultancy">
    <meta name="publisher" content="Liberty Study Abroad Consultancy">
    <meta name="robots" content="{{ $seo['robots'] }}">
    <meta name="googlebot" content="{{ $seo['robots'] }}">
    <meta name="bingbot" content="{{ $seo['robots'] }}">
    <meta name="language" content="English">
    <meta name="distribution" content="global">
    <meta inertia head-key="description" name="description" content="{{ $seo['description'] }}">
    <meta inertia head-key="keywords" name="keywords" content="{{ $seo['keywords'] }}">
    <link rel="canonical" href="{{ $seo['canonical'] }}">

    <!-- LLM & Search Discovery Links -->
    <link rel="sitemap" type="application/xml" title="Sitemap" href="{{ $assetUrl('/sitemap.xml') }}">
    <link rel="alternate" type="text/markdown" title="LLM Context" href="{{ $assetUrl('/llms.txt') }}">

    <title inertia>{{ $seo['title'] }}</title>

    <!-- Favicons & App Icons (Base-Path Safe for Root & Subdirectory Hosting) -->
    @if(!empty($seo['customFavicon']) && !in_array($seo['customFavicon'], ['/favicon.svg', '/favicon.ico']))
        <link rel="icon" href="{{ $assetUrl($seo['customFavicon']) }}">
    @endif
    <link rel="icon" type="image/svg+xml" href="{{ $assetUrl('/favicon.svg') }}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{ $assetUrl('/icons/favicon-32x32.png') }}">
    <link rel="icon" href="{{ $assetUrl('/favicon.ico') }}" sizes="any">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ $assetUrl('/apple-touch-icon.png') }}">
    <link rel="manifest" href="{{ $assetUrl('/site.webmanifest') }}">

    <!-- Open Graph / Social Sharing -->
    <meta property="og:type" content="{{ $seo['ogType'] }}">
    <meta property="og:site_name" content="{{ $seo['siteName'] }}">
    <meta property="og:locale" content="en_US">
    <meta property="og:url" content="{{ $seo['canonical'] }}">
    <meta inertia head-key="og:title" property="og:title" content="{{ $seo['title'] }}">
    <meta inertia head-key="og:description" property="og:description" content="{{ $seo['description'] }}">
    <meta property="og:image" content="{{ $seo['ogImage'] }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{{ $seo['siteName'] }} — Dream, Plan, Study, Achieve">

    <!-- Twitter / X Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta inertia head-key="twitter:title" name="twitter:title" content="{{ $seo['title'] }}">
    <meta inertia head-key="twitter:description" name="twitter:description" content="{{ $seo['description'] }}">
    <meta name="twitter:image" content="{{ $seo['ogImage'] }}">

    <!-- Schema.org JSON-LD Structured Data (Google, Bing & LLM Search Engines) -->
    @foreach($seo['schemas'] as $schema)
        <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
    @endforeach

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
