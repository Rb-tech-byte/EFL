import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Liberty Study Abroad';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const basePath = (((props.initialPage?.props as any)?.basePath as string) || '').replace(/\/+$/, '');

        if (basePath) {
            router.on('before', (event) => {
                const visitUrl = event.detail.visit.url;
                if (
                    visitUrl.origin === window.location.origin &&
                    visitUrl.pathname !== basePath &&
                    !visitUrl.pathname.startsWith(`${basePath}/`)
                ) {
                    visitUrl.pathname = `${basePath}${visitUrl.pathname.startsWith('/') ? '' : '/'}${visitUrl.pathname}`;
                }
            });
        }

        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#e09800',
    },
});
