<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $basePath = rtrim($request->getBasePath(), '/');
        $systemSettings = \App\Models\Setting::where('category', 'system')->pluck('value', 'key');

        foreach (['site_logo', 'site_favicon'] as $assetKey) {
            if (!empty($systemSettings[$assetKey]) && str_starts_with($systemSettings[$assetKey], '/') && $basePath !== '' && !str_starts_with($systemSettings[$assetKey], $basePath . '/')) {
                $systemSettings[$assetKey] = $basePath . $systemSettings[$assetKey];
            }
        }

        return [
            ...parent::share($request),
            'basePath' => $basePath,
            'auth' => [
                'user' => $request->user(),
                'unreadCount' => $request->user() ? \App\Models\Message::where('recipient_id', $request->user()->id)->where('is_read', false)->count() : 0,
                'cartCount' => count(session()->get('cart', [])),
            ],
            'menuItems' => \App\Models\MenuItem::with(['columns.links'])
                ->where('is_active', true)
                ->orderBy('order')
                ->get(),
            'settings' => [
                'system' => $systemSettings,
            ],
            'footer' => \App\Support\FooterCms::all(),
            'documentBranding' => \App\Support\DocumentBranding::all(),
            'expertAdvice' => \App\Support\PublicPagesCms::expertAdvice(),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
