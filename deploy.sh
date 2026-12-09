#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Liberty Study Abroad (LSA) - Automated Production Deployment Script
# ==============================================================================
# Fetches latest codebase from Git, configures efl_core/.env, installs Composer
# packages, syncs/builds frontend assets + icons, runs DB migrations + full
# catalog seeding (or optional SQL dump import), links storage, hardens
# .htaccess & permissions, and caches Laravel for production.
#
# Usage examples:
#   1) One-command full deploy with credentials via environment variables:
#      DB_DATABASE="lsa_db" DB_USERNAME="lsa_kb" DB_PASSWORD="<password>" bash deploy.sh
#
#   2) Using a server-local .deploy.env file (gitignored, chmod 600):
#      bash deploy.sh
#
#   3) Passing options via flags:
#      bash deploy.sh --db-name=lsa_db --db-user=lsa_kb --db-pass='<password>' --build --yes
#
#   4) Importing an existing full SQL dump before running migrations:
#      bash deploy.sh --import-sql=/path/to/eductionforliber_efl.sql
#
#   5) Fresh database wipe + migrate + seed (non-interactive):
#      bash deploy.sh --fresh --yes
#
#   6) Bootstrap directly into an empty directory on a fresh server:
#      curl -fsSL https://raw.githubusercontent.com/Rb-tech-byte/EFL/main/deploy.sh -o deploy.sh
#      DB_DATABASE="lsa_db" DB_USERNAME="lsa_kb" DB_PASSWORD="<password>" bash deploy.sh
# ==============================================================================

export COMPOSER_ALLOW_SUPERUSER=1

ORIG_PWD="$(pwd)"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EF_CORE="${PROJECT_ROOT}/efl_core"

# Load optional local .deploy.env if present (never tracked in git)
if [ -f "${PROJECT_ROOT}/.deploy.env" ]; then
    set -a
    # shellcheck disable=SC1091
    source "${PROJECT_ROOT}/.deploy.env"
    set +a
fi

# Defaults (override via .deploy.env, env vars, or CLI flags)
REPO_URL="${REPO_URL:-https://github.com/Rb-tech-byte/EFL.git}"
BRANCH="${BRANCH:-main}"
APP_NAME="${APP_NAME:-Liberty Study Abroad}"
APP_URL="${APP_URL:-https://libertystudyabroad.com}"
APP_ENV="${APP_ENV:-production}"
APP_DEBUG="${APP_DEBUG:-false}"
SESSION_DOMAIN="${SESSION_DOMAIN:-.libertystudyabroad.com}"
SESSION_SECURE_COOKIE="${SESSION_SECURE_COOKIE:-true}"

DB_CONNECTION="${DB_CONNECTION:-mysql}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_DATABASE="${DB_DATABASE:-}"
DB_USERNAME="${DB_USERNAME:-}"
DB_PASSWORD="${DB_PASSWORD:-}"

RUN_NPM_BUILD="false"
RUN_FRESH_MIGRATE="false"
RUN_SEED="true"
SKIP_GIT="false"
AUTO_YES="false"
IMPORT_SQL_FILE="${IMPORT_SQL_FILE:-}"

usage() {
    cat << 'USAGE'
Liberty Study Abroad - Automated Deployment Script

Options:
  --repo=URL              Git repository URL (default: https://github.com/Rb-tech-byte/EFL.git)
  --branch=NAME           Git branch to deploy (default: main)
  --app-url=URL           Production APP_URL (default: https://libertystudyabroad.com)
  --db-host=HOST          MySQL host (default: 127.0.0.1)
  --db-port=PORT          MySQL port (default: 3306)
  --db-name=NAME          MySQL database name
  --db-user=USER          MySQL username
  --db-pass=PASS          MySQL password
  --import-sql=PATH       Import a full .sql dump into the target DB before running migrations
  --fresh                 Run migrate:fresh --force before seeding (DESTRUCTIVE)
  --no-seed               Skip php artisan db:seed --force
  --build                 Run npm install + npm run build on the server (default uses pre-built Vite assets)
  --skip-git              Skip git clone/fetch/reset step
  --yes, -y               Non-interactive mode (auto-confirm prompts)
  --help, -h              Show this help message
USAGE
}

for arg in "$@"; do
    case "$arg" in
        --repo=*)        REPO_URL="${arg#*=}" ;;
        --branch=*)      BRANCH="${arg#*=}" ;;
        --app-url=*)     APP_URL="${arg#*=}" ;;
        --db-host=*)     DB_HOST="${arg#*=}" ;;
        --db-port=*)     DB_PORT="${arg#*=}" ;;
        --db-name=*)     DB_DATABASE="${arg#*=}" ;;
        --db-user=*)     DB_USERNAME="${arg#*=}" ;;
        --db-pass=*)     DB_PASSWORD="${arg#*=}" ;;
        --import-sql=*)  IMPORT_SQL_FILE="${arg#*=}" ;;
        --fresh)         RUN_FRESH_MIGRATE="true" ;;
        --no-seed)       RUN_SEED="false" ;;
        --build)         RUN_NPM_BUILD="true" ;;
        --skip-git)      SKIP_GIT="true" ;;
        --yes|-y)        AUTO_YES="true" ;;
        --help|-h)       usage; exit 0 ;;
        *)               echo "Unknown option: $arg"; usage; exit 1 ;;
    esac
done

log() {
    printf "\n==> %s\n" "$1"
}

fail() {
    printf "\n[ERROR] %s\n" "$1" >&2
    exit 1
}

# Resolve --import-sql relative to caller's directory or project root BEFORE any cd
if [ -n "$IMPORT_SQL_FILE" ] && [[ "$IMPORT_SQL_FILE" != /* ]]; then
    if [ -f "${ORIG_PWD}/${IMPORT_SQL_FILE}" ]; then
        IMPORT_SQL_FILE="${ORIG_PWD}/${IMPORT_SQL_FILE}"
    elif [ -f "${PROJECT_ROOT}/${IMPORT_SQL_FILE}" ]; then
        IMPORT_SQL_FILE="${PROJECT_ROOT}/${IMPORT_SQL_FILE}"
    fi
fi

# Detect PHP 8.3+ binary (cPanel EA-PHP, Plesk, or standard Linux paths)
detect_php() {
    local candidates=(
        "${PHP_BIN:-}"
        "/opt/cpanel/ea-php84/root/usr/bin/php"
        "/opt/cpanel/ea-php83/root/usr/bin/php"
        "/usr/local/bin/ea-php84"
        "/usr/local/bin/ea-php83"
        "$(command -v php8.4 2>/dev/null || true)"
        "$(command -v php8.3 2>/dev/null || true)"
        "$(command -v php 2>/dev/null || true)"
    )
    for bin in "${candidates[@]}"; do
        if [ -n "$bin" ] && [ -x "$bin" ]; then
            if "$bin" -r 'exit(version_compare(PHP_VERSION, "8.3.0", ">=") ? 0 : 1);' 2>/dev/null; then
                echo "$bin"
                return 0
            fi
        fi
    done
    return 1
}

PHP_BIN="$(detect_php || true)"
[ -n "$PHP_BIN" ] || fail "PHP 8.3+ is required by Laravel 13, but no compatible PHP binary was found. Set PHP_BIN=/path/to/php8.3 and re-run."
echo "Using PHP: $($PHP_BIN -v | head -n 1)"

# Detect or bootstrap Composer
detect_composer() {
    for bin in "${COMPOSER_BIN:-}" "$(command -v composer2 2>/dev/null || true)" "$(command -v composer 2>/dev/null || true)" "/opt/cpanel/composer/bin/composer" "/usr/local/bin/composer"; do
        if [ -n "$bin" ] && [ -x "$bin" ]; then
            echo "$bin"
            return 0
        fi
    done
    return 1
}

COMPOSER_BIN="$(detect_composer || true)"
if [ -z "$COMPOSER_BIN" ]; then
    log "Composer not found in PATH - downloading composer.phar locally"
    curl -fsSL https://getcomposer.org/installer -o "${PROJECT_ROOT}/composer-setup.php"
    "$PHP_BIN" "${PROJECT_ROOT}/composer-setup.php" --install-dir="${PROJECT_ROOT}" --filename=composer.phar --quiet
    rm -f "${PROJECT_ROOT}/composer-setup.php"
    COMPOSER_BIN="${PROJECT_ROOT}/composer.phar"
fi

run_composer() {
    if [[ "$COMPOSER_BIN" == *.phar ]]; then
        "$PHP_BIN" "$COMPOSER_BIN" "$@"
    else
        "$PHP_BIN" "$COMPOSER_BIN" "$@"
    fi
}

# Safely update or append KEY=VALUE in efl_core/.env without shell-interpolation bugs
upsert_env() {
    local env_file="$1"
    local key="$2"
    local val="$3"
    local quoted="$4" # "quote" or "raw"

    "$PHP_BIN" -r '
        [$script, $file, $key, $val, $mode] = $argv;
        $content = file_exists($file) ? file_get_contents($file) : "";
        $formatted = ($mode === "quote")
            ? "\"" . str_replace(["\\", "\""], ["\\\\", "\\\""], $val) . "\""
            : $val;
        $line = $key . "=" . $formatted;
        if (preg_match("/^" . preg_quote($key, "/") . "=.*/m", $content)) {
            $content = preg_replace("/^" . preg_quote($key, "/") . "=.*/m", addcslashes($line, "\\$"), $content, 1);
        } else {
            $content = rtrim($content, "\r\n") . "\n" . $line . "\n";
        }
        file_put_contents($file, $content);
    ' "$env_file" "$key" "$val" "$quoted"
}

# ------------------------------------------------------------------------------
# 1. Fetch or Clone Latest Codebase from Git
# ------------------------------------------------------------------------------
if [ "$SKIP_GIT" != "true" ]; then
    log "Syncing codebase from Git (${REPO_URL} @ ${BRANCH})"
    if [ -d "${PROJECT_ROOT}/.git" ]; then
        cd "${PROJECT_ROOT}"
        git config core.fileMode false 2>/dev/null || true
        git remote set-url origin "${REPO_URL}" 2>/dev/null || true
        git fetch --all --prune
        git checkout -B "${BRANCH}" "origin/${BRANCH}"
        git reset --hard "origin/${BRANCH}"
    else
        TMP_CLONE="$(mktemp -d)"
        git clone --depth=1 --branch "${BRANCH}" "${REPO_URL}" "${TMP_CLONE}"
        cp -a "${TMP_CLONE}/." "${PROJECT_ROOT}/"
        rm -rf "${TMP_CLONE}"
        cd "${PROJECT_ROOT}"
        git config core.fileMode false 2>/dev/null || true
    fi
fi

[ -d "${EF_CORE}" ] || fail "Expected Laravel core directory not found at ${EF_CORE}"

# ------------------------------------------------------------------------------
# 2. Collect Database Credentials (Env / Flags / .deploy.env / Existing .env / Prompt)
# ------------------------------------------------------------------------------
ENV_FILE="${EF_CORE}/.env"

if [ ! -f "${ENV_FILE}" ] && [ -f "${EF_CORE}/.env.example" ]; then
    cp "${EF_CORE}/.env.example" "${ENV_FILE}"
fi

# Fallback to existing .env values if not provided on CLI / env
read_existing_env() {
    local key="$1"
    "$PHP_BIN" -r '
        [$s, $file, $key] = $argv;
        if (!file_exists($file)) exit(0);
        foreach (file($file, FILE_IGNORE_NEW_LINES) as $line) {
            if (preg_match("/^" . preg_quote($key, "/") . "=(.*)$/", $line, $m)) {
                $v = trim($m[1]);
                if (strlen($v) >= 2 && (($v[0] === "\"" && substr($v, -1) === "\"") || ($v[0] === "\x27" && substr($v, -1) === "\x27"))) {
                    $v = stripslashes(substr($v, 1, -1));
                }
                echo $v;
                exit(0);
            }
        }
    ' "$ENV_FILE" "$key"
}

[ -n "$DB_DATABASE" ] || DB_DATABASE="$(read_existing_env DB_DATABASE)"
[ -n "$DB_USERNAME" ] || DB_USERNAME="$(read_existing_env DB_USERNAME)"
[ -n "$DB_PASSWORD" ] || DB_PASSWORD="$(read_existing_env DB_PASSWORD)"

if [ "$AUTO_YES" != "true" ] && [ -t 0 ]; then
    if [ -z "$DB_DATABASE" ]; then
        read -rp "Enter MySQL Database Name [lsa_db]: " DB_DATABASE
        DB_DATABASE="${DB_DATABASE:-lsa_db}"
    fi
    if [ -z "$DB_USERNAME" ]; then
        read -rp "Enter MySQL Username [lsa_kb]: " DB_USERNAME
        DB_USERNAME="${DB_USERNAME:-lsa_kb}"
    fi
    if [ -z "$DB_PASSWORD" ]; then
        read -rsp "Enter MySQL Password: " DB_PASSWORD
        echo ""
    fi
fi

[ -n "$DB_DATABASE" ] || fail "DB_DATABASE is required. Pass --db-name=... or set DB_DATABASE env var."
[ -n "$DB_USERNAME" ] || fail "DB_USERNAME is required. Pass --db-user=... or set DB_USERNAME env var."

log "Configuring ${ENV_FILE}"
upsert_env "$ENV_FILE" "APP_NAME" "$APP_NAME" "quote"
upsert_env "$ENV_FILE" "APP_ENV" "$APP_ENV" "raw"
upsert_env "$ENV_FILE" "APP_DEBUG" "$APP_DEBUG" "raw"
upsert_env "$ENV_FILE" "APP_URL" "$APP_URL" "raw"
upsert_env "$ENV_FILE" "ASSET_URL" "" "raw"
upsert_env "$ENV_FILE" "DB_CONNECTION" "$DB_CONNECTION" "raw"
upsert_env "$ENV_FILE" "DB_HOST" "$DB_HOST" "raw"
upsert_env "$ENV_FILE" "DB_PORT" "$DB_PORT" "raw"
upsert_env "$ENV_FILE" "DB_DATABASE" "$DB_DATABASE" "raw"
upsert_env "$ENV_FILE" "DB_USERNAME" "$DB_USERNAME" "raw"
upsert_env "$ENV_FILE" "DB_PASSWORD" "$DB_PASSWORD" "quote"
upsert_env "$ENV_FILE" "SESSION_DRIVER" "database" "raw"
upsert_env "$ENV_FILE" "SESSION_DOMAIN" "$SESSION_DOMAIN" "raw"
upsert_env "$ENV_FILE" "SESSION_SECURE_COOKIE" "$SESSION_SECURE_COOKIE" "raw"
upsert_env "$ENV_FILE" "CACHE_STORE" "database" "raw"
upsert_env "$ENV_FILE" "QUEUE_CONNECTION" "database" "raw"
chmod 600 "$ENV_FILE" 2>/dev/null || true

# ------------------------------------------------------------------------------
# 3. Ensure Root Front Controller & Hardened .htaccess
# ------------------------------------------------------------------------------
log "Verifying root index.php and hardened .htaccess"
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
    RewriteRule (^|/)(\.env|\.deploy\.env|\.git|deploy\.sh|error_log|composer\.(json|lock)|package(-lock)?\.json)$ - [F,L,NC]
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

# ------------------------------------------------------------------------------
# 4. Install PHP Dependencies & Generate APP_KEY if Missing
# ------------------------------------------------------------------------------
log "Installing production Composer dependencies"
cd "${EF_CORE}"
run_composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist

CURRENT_KEY="$(read_existing_env APP_KEY)"
if [ -z "$CURRENT_KEY" ]; then
    log "Generating new Laravel APP_KEY"
    "$PHP_BIN" artisan key:generate --force
fi

# ------------------------------------------------------------------------------
# 5. Frontend Assets (Use Pre-Built Vite Bundle or Rebuild with --build)
# ------------------------------------------------------------------------------
if [ "$RUN_NPM_BUILD" = "true" ]; then
    log "Building production JS/CSS assets with Vite"
    command -v npm >/dev/null 2>&1 || fail "npm not found; omit --build to use pre-built assets from Git."
    cd "${EF_CORE}"
    npm ci --no-audit --prefer-offline || npm install --no-audit
    npm run build
else
    log "Using pre-built production Vite assets from efl_core/public/build"
fi

log "Mirroring build assets, favicons, icons, and manifest to root & public"
rm -rf "${PROJECT_ROOT}/build" "${PROJECT_ROOT}/public/build" "${PROJECT_ROOT}/_assets"
mkdir -p "${PROJECT_ROOT}/build" "${PROJECT_ROOT}/public/build" "${PROJECT_ROOT}/icons"
cp -a "${EF_CORE}/public/build/." "${PROJECT_ROOT}/build/"
cp -a "${EF_CORE}/public/build/." "${PROJECT_ROOT}/public/build/"

for asset in favicon.svg favicon.ico apple-touch-icon.png site.webmanifest robots.txt; do
    if [ -f "${EF_CORE}/public/${asset}" ]; then
        cp -f "${EF_CORE}/public/${asset}" "${PROJECT_ROOT}/${asset}"
    fi
done
if [ -d "${EF_CORE}/public/icons" ]; then
    cp -a "${EF_CORE}/public/icons/." "${PROJECT_ROOT}/icons/"
fi
if [ -d "${EF_CORE}/public/images" ]; then
    mkdir -p "${PROJECT_ROOT}/images"
    cp -a "${EF_CORE}/public/images/." "${PROJECT_ROOT}/images/"
fi

# ------------------------------------------------------------------------------
# 6. Storage Symlinks & Directory Permissions
# ------------------------------------------------------------------------------
log "Configuring storage symlinks and directory permissions"
mkdir -p \
    "${EF_CORE}/storage/app/public/applications" \
    "${EF_CORE}/storage/framework/cache/data" \
    "${EF_CORE}/storage/framework/sessions" \
    "${EF_CORE}/storage/framework/views" \
    "${EF_CORE}/storage/logs" \
    "${EF_CORE}/bootstrap/cache"

if [ -L "${PROJECT_ROOT}/storage" ]; then
    rm -f "${PROJECT_ROOT}/storage"
elif [ -d "${PROJECT_ROOT}/storage" ]; then
    cp -rn "${PROJECT_ROOT}/storage/." "${EF_CORE}/storage/app/public/" 2>/dev/null || true
    rm -rf "${PROJECT_ROOT}/storage"
fi
ln -sfn "${EF_CORE}/storage/app/public" "${PROJECT_ROOT}/storage"

rm -rf "${EF_CORE}/public/storage" 2>/dev/null || true
ln -sfn "${EF_CORE}/storage/app/public" "${EF_CORE}/public/storage"

find "${EF_CORE}/storage" "${EF_CORE}/bootstrap/cache" -type d -exec chmod 755 {} + 2>/dev/null || true
find "${EF_CORE}/storage" "${EF_CORE}/bootstrap/cache" -type f ! -name '.gitignore' -exec chmod 644 {} + 2>/dev/null || true
chmod -R a+rX "${EF_CORE}/storage/app/public" 2>/dev/null || true

# ------------------------------------------------------------------------------
# 7. Database Connection Check, Optional SQL Import, Migrations & Full Seeding
# ------------------------------------------------------------------------------
log "Verifying MySQL database connectivity (${DB_USERNAME}@${DB_HOST}:${DB_PORT}/${DB_DATABASE})"
"$PHP_BIN" -r '
    [$s, $h, $p, $d, $u, $pw] = $argv;
    try {
        new PDO("mysql:host={$h};port={$p};dbname={$d};charset=utf8mb4", $u, $pw, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        echo "Database connection OK.\n";
    } catch (Throwable $e) {
        fwrite(STDERR, "Database connection failed: " . $e->getMessage() . "\n");
        exit(1);
    }
' "$DB_HOST" "$DB_PORT" "$DB_DATABASE" "$DB_USERNAME" "$DB_PASSWORD"

if [ -n "$IMPORT_SQL_FILE" ]; then
    [ -f "$IMPORT_SQL_FILE" ] || fail "SQL import file not found: ${IMPORT_SQL_FILE} (Upload your .sql dump to ${PROJECT_ROOT}/ first, since *.sql files are excluded from Git for security.)"
    MYSQL_CLIENT="$(command -v mariadb 2>/dev/null || command -v mysql 2>/dev/null || true)"
    [ -n "$MYSQL_CLIENT" ] || fail "mysql/mariadb CLI client is required for --import-sql"
    log "Normalizing encoding/collations and importing ${IMPORT_SQL_FILE} into ${DB_DATABASE}"
    NORMALIZED_SQL="$(mktemp)"
    "$PHP_BIN" -r '
        [$s, $src, $dst] = $argv;
        $raw = file_get_contents($src);
        if (str_starts_with($raw, "\xFF\xFE")) {
            $raw = mb_convert_encoding(substr($raw, 2), "UTF-8", "UTF-16LE");
        } elseif (str_starts_with($raw, "\xFE\xFF")) {
            $raw = mb_convert_encoding(substr($raw, 2), "UTF-8", "UTF-16BE");
        } elseif (str_starts_with($raw, "\xEF\xBB\xBF")) {
            $raw = substr($raw, 3);
        }
        $raw = str_replace(["utf8mb4_0900_ai_ci", "utf8mb4_0900_as_cs"], "utf8mb4_unicode_ci", $raw);
        file_put_contents($dst, $raw);
    ' "$IMPORT_SQL_FILE" "$NORMALIZED_SQL"
    MYSQL_PWD="$DB_PASSWORD" "$MYSQL_CLIENT" --default-character-set=utf8mb4 -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USERNAME" "$DB_DATABASE" < "$NORMALIZED_SQL"
    rm -f "$NORMALIZED_SQL"
fi

cd "${EF_CORE}"
"$PHP_BIN" artisan config:clear

if [ "$RUN_FRESH_MIGRATE" = "true" ]; then
    if [ "$AUTO_YES" != "true" ] && [ -t 0 ]; then
        read -rp "WARNING: --fresh will DROP ALL TABLES in ${DB_DATABASE}. Continue? [y/N]: " confirm
        [[ "$confirm" =~ ^[Yy]$ ]] || fail "Aborted by user."
    fi
    log "Running fresh database migrations (migrate:fresh --force)"
    "$PHP_BIN" artisan migrate:fresh --force
else
    log "Running database migrations (migrate --force)"
    "$PHP_BIN" artisan migrate --force
fi

if [ "$RUN_SEED" = "true" ]; then
    log "Seeding database tables, settings, menus, events, and partner catalog (db:seed --force)"
    "$PHP_BIN" artisan db:seed --force
fi

# ------------------------------------------------------------------------------
# 8. Clear & Rebuild Laravel Production Caches + Ownership Check
# ------------------------------------------------------------------------------
log "Optimizing Laravel production caches"
"$PHP_BIN" artisan optimize:clear
"$PHP_BIN" artisan config:cache
"$PHP_BIN" artisan route:cache
"$PHP_BIN" artisan view:cache
"$PHP_BIN" artisan event:cache

OWNER_GROUP=$(stat -c '%U:%G' "${PROJECT_ROOT}" 2>/dev/null || echo "")
if [ -n "$OWNER_GROUP" ] && [ "${EUID:-1}" -eq 0 ]; then
    chown -R "$OWNER_GROUP" "${PROJECT_ROOT}" 2>/dev/null || true
fi

# ------------------------------------------------------------------------------
# 9. Post-Deployment Verification Summary
# ------------------------------------------------------------------------------
log "Deployment Verification Summary"
"$PHP_BIN" -r '
    require "vendor/autoload.php";
    $app = require "bootstrap/app.php";
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
    echo "  App URL       : " . config("app.url") . "\n";
    echo "  Database      : " . config("database.connections.mysql.database") . "\n";
    echo "  Universities  : " . App\Models\University::count() . "\n";
    echo "  Programs      : " . App\Models\Program::count() . "\n";
    echo "  Scholarships  : " . App\Models\Scholarship::count() . "\n";
    echo "  Events        : " . App\Models\Event::count() . "\n";
    echo "  Menu Links    : " . App\Models\MenuLink::count() . "\n";
    echo "  Settings      : " . App\Models\Setting::count() . "\n";
    echo "  Notif. Logs   : " . App\Models\NotificationLog::count() . "\n";
    echo "  Build Manifest: " . (file_exists(public_path("build/manifest.json")) ? "OK" : "MISSING") . "\n";
'

printf "\nDeployment completed successfully.\n"
