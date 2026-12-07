#!/usr/bin/env bash
set -e

export COMPOSER_ALLOW_SUPERUSER=1

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
EF_CORE="${PROJECT_ROOT}/efl_core"

echo "🚀 Starting Production Deployment..."

# --------------------------------------------------------------
# 1. Pull latest code (if using git repository)
if [ -d "${PROJECT_ROOT}/.git" ]; then
    echo "📦 Pulling latest git updates..."
    cd "${PROJECT_ROOT}"
    git fetch --all
    git reset --hard origin/main
fi

# --------------------------------------------------------------
# 2. Ensure Root Front Controller & .htaccess exist
echo "📄 Verifying root index.php and .htaccess routing..."
cat << 'EOF' > "${PROJECT_ROOT}/index.php"
<?php
require __DIR__ . '/efl_core/public/index.php';
EOF

cat << 'EOF' > "${PROJECT_ROOT}/.htaccess"
<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes +FollowSymLinks
    </IfModule>

    RewriteEngine On

    # Block direct access to internal Laravel core, dotfiles (except .well-known), and sensitive files
    RewriteRule ^efl_core(/|$) - [F,L,NC]
    RewriteRule ^\.(?!well-known/) - [F,L]
    RewriteRule (^|/)(\.env|\.git|deploy\.sh|error_log|composer\.(json|lock)|package(-lock)?\.json)$ - [F,L,NC]
    RewriteRule \.(sql|sh|md|log|bak|old|ini)$ - [F,L,NC]

    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_URI} (.+)/$
    RewriteRule ^ %1 [L,R=301]

    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>
EOF

# --------------------------------------------------------------
# 3. PHP & Composer Optimization
echo "⚙️ Installing & optimizing Composer dependencies..."
cd "$EF_CORE"
composer install --no-dev --optimize-autoloader --no-interaction

# --------------------------------------------------------------
# 4. Compile Production JS & CSS Assets with Vite
echo "⚡ Building production JS, CSS, and React assets..."
cd "$EF_CORE"
npm install --no-audit --prefer-offline || npm install
npm run build

# Mirror build assets to project root for shared hosting / Apache setups
echo "🔄 Synchronizing assets to public build directories..."
mkdir -p "${PROJECT_ROOT}/build"
mkdir -p "${PROJECT_ROOT}/public/build"
cp -r "${EF_CORE}/public/build/"* "${PROJECT_ROOT}/build/" 2>/dev/null || true
cp -r "${EF_CORE}/public/build/"* "${PROJECT_ROOT}/public/build/" 2>/dev/null || true

# --------------------------------------------------------------
# 5. Database Migrations & Caching
echo "🗄️ Running migrations and caching configurations..."
cd "$EF_CORE"
php artisan migrate --force
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache

# --------------------------------------------------------------
# 6. Storage Symlinks & File Permissions
echo "🔗 Setting up storage symlinks and permissions..."
mkdir -p "${EF_CORE}/storage/app/public/applications"
mkdir -p "${EF_CORE}/storage/framework/cache"
mkdir -p "${EF_CORE}/storage/framework/sessions"
mkdir -p "${EF_CORE}/storage/framework/views"
mkdir -p "${EF_CORE}/storage/logs"
mkdir -p "${EF_CORE}/bootstrap/cache"

# Link storage in project root (public_html/storage -> efl_core/storage/app/public)
if [ -L "${PROJECT_ROOT}/storage" ]; then
    rm -f "${PROJECT_ROOT}/storage"
elif [ -d "${PROJECT_ROOT}/storage" ]; then
    cp -rn "${PROJECT_ROOT}/storage/"* "${EF_CORE}/storage/app/public/" 2>/dev/null || true
    rm -rf "${PROJECT_ROOT}/storage"
fi
ln -sfn "${EF_CORE}/storage/app/public" "${PROJECT_ROOT}/storage"

# Link storage in efl_core/public/storage
rm -rf "${EF_CORE}/public/storage" 2>/dev/null || true
ln -sfn "${EF_CORE}/storage/app/public" "${EF_CORE}/public/storage"

# Ensure proper permissions (775) so web server (php-fpm/LiteSpeed) can write compiled views and uploads safely
chmod -R 775 "${EF_CORE}/storage" "${EF_CORE}/bootstrap/cache" 2>/dev/null || true

# If running as root, restore ownership to parent directory owner
OWNER_GROUP=$(stat -c '%U:%G' "${PROJECT_ROOT}" 2>/dev/null || echo "")
if [ -n "$OWNER_GROUP" ] && [ "$EUID" -eq 0 ]; then
    chown -R "$OWNER_GROUP" "${PROJECT_ROOT}" 2>/dev/null || true
fi

echo "✅ Production Deployment Completed Successfully!"
