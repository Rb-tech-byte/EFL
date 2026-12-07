#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Liberty Study Abroad (LSA) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Complete Infrastructure, Storage, Email & DNS Tool
# ==============================================================================
# Automates production setup and verification for:
#   1) Cloudflare R2 (S3-compatible) Storage Configuration + Live Read/Write Test
#   2) Full Email DNS & Security Sync to Cloudflare (Gmail, Outlook, Yahoo, IBM):
#      - A (mail, webmail, mta-sts), CNAME (autodiscover, autoconfig)
#      - MX (priority 10 -> mail.<domain>)
#      - SPF (+a +mx +ip4:<server_ip> ~all + optional external includes)
#      - DKIM (auto-enabled & extracted from cPanel uapi EmailAuth)
#      - DMARC (configurable policy: none | quarantine | reject)
#      - MTA-STS + TLS-RPT (RFC 8461 / 8460 TLS enforcement for Gmail/Outlook/IBM)
#      - BIMI (brand logo indicator) & CAA (AutoSSL / Let's Encrypt / Cloudflare)
#   3) Laravel SMTP & Branded Multipart HTML+Text Email Setup + Live Test Dispatch
#   4) Comprehensive Deliverability & Storage Diagnostic Audit (--verify)
#
# Credentials are loaded from (in priority order):
#   CLI flags > Environment variables > ~/public_html/.deploy.env (gitignored)
#
# Usage Examples:
#   bash scripts/setup-infra.sh --all --test-email=you@gmail.com
#   bash scripts/setup-infra.sh --storage
#   bash scripts/setup-infra.sh --dns --dmarc-policy=quarantine
#   bash scripts/setup-infra.sh --email --test-email=you@outlook.com
#   bash scripts/setup-infra.sh --verify
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
EF_CORE="${PROJECT_ROOT}/efl_core"
ENV_FILE="${EF_CORE}/.env"

# Preserve caller-provided environment overrides BEFORE loading .deploy.env
_ENV_DOMAIN="${DOMAIN-}"
_ENV_SERVER_IP="${SERVER_IP-}"
_ENV_CF_API_TOKEN="${CF_API_TOKEN-}"
_ENV_CF_ACCOUNT_ID="${CF_ACCOUNT_ID-}"
_ENV_CF_ZONE_ID="${CF_ZONE_ID-}"
_ENV_MAIL_HOST="${MAIL_HOST-}"
_ENV_MAIL_PORT="${MAIL_PORT-}"
_ENV_MAIL_ENCRYPTION="${MAIL_ENCRYPTION-}"
_ENV_MAIL_USERNAME="${MAIL_USERNAME-}"
_ENV_MAIL_PASSWORD="${MAIL_PASSWORD-}"
_ENV_MAIL_FROM_ADDRESS="${MAIL_FROM_ADDRESS-}"
_ENV_TEST_EMAIL="${TEST_EMAIL-}"

# Load server-local .deploy.env if present (gitignored, chmod 600)
if [ -f "${PROJECT_ROOT}/.deploy.env" ]; then
    set -a
    # shellcheck disable=SC1091
    source "${PROJECT_ROOT}/.deploy.env"
    set +a
fi

# Restore any non-empty caller environment variables so priority is: CLI flags > env vars > .deploy.env > defaults
[ -n "$_ENV_DOMAIN" ]            && DOMAIN="$_ENV_DOMAIN"
[ -n "$_ENV_SERVER_IP" ]         && SERVER_IP="$_ENV_SERVER_IP"
[ -n "$_ENV_CF_API_TOKEN" ]      && CF_API_TOKEN="$_ENV_CF_API_TOKEN"
[ -n "$_ENV_CF_ACCOUNT_ID" ]     && CF_ACCOUNT_ID="$_ENV_CF_ACCOUNT_ID"
[ -n "$_ENV_CF_ZONE_ID" ]        && CF_ZONE_ID="$_ENV_CF_ZONE_ID"
[ -n "$_ENV_MAIL_HOST" ]         && MAIL_HOST="$_ENV_MAIL_HOST"
[ -n "$_ENV_MAIL_PORT" ]         && MAIL_PORT="$_ENV_MAIL_PORT"
[ -n "$_ENV_MAIL_ENCRYPTION" ]   && MAIL_ENCRYPTION="$_ENV_MAIL_ENCRYPTION"
[ -n "$_ENV_MAIL_USERNAME" ]     && MAIL_USERNAME="$_ENV_MAIL_USERNAME"
[ -n "$_ENV_MAIL_PASSWORD" ]     && MAIL_PASSWORD="$_ENV_MAIL_PASSWORD"
[ -n "$_ENV_MAIL_FROM_ADDRESS" ] && MAIL_FROM_ADDRESS="$_ENV_MAIL_FROM_ADDRESS"
[ -n "$_ENV_TEST_EMAIL" ]        && TEST_EMAIL="$_ENV_TEST_EMAIL"

# Defaults (override via .deploy.env, env vars, or CLI flags)
DOMAIN="${DOMAIN:-libertystudyabroad.com}"
SERVER_IP="${SERVER_IP:-}"
CF_API_TOKEN="${CF_API_TOKEN:-}"
CF_ACCOUNT_ID="${CF_ACCOUNT_ID:-}"
CF_ZONE_ID="${CF_ZONE_ID:-}"

# Cloudflare R2 Storage Defaults
FILESYSTEM_DISK="${FILESYSTEM_DISK:-local}"
R2_BUCKET="${CLOUDFLARE_R2_BUCKET:-lsa-storage}"
R2_ACCESS_KEY_ID="${CLOUDFLARE_R2_ACCESS_KEY_ID:-}"
R2_SECRET_ACCESS_KEY="${CLOUDFLARE_R2_SECRET_ACCESS_KEY:-}"
R2_ENDPOINT="${CLOUDFLARE_R2_ENDPOINT:-}"
R2_PUBLIC_URL="${CLOUDFLARE_R2_URL:-}"
R2_REGION="${CLOUDFLARE_R2_DEFAULT_REGION:-auto}"
MAKE_R2_DEFAULT="false"

# Email / DNS Security Defaults
DMARC_POLICY="${DMARC_POLICY:-none}"
DMARC_EMAIL="${DMARC_EMAIL:-}"
SPF_INCLUDES="${SPF_INCLUDES:-}"
MANUAL_DKIM="${MANUAL_DKIM:-}"
MAIL_HOST="${MAIL_HOST:-}"
MAIL_PORT="${MAIL_PORT:-465}"
MAIL_ENCRYPTION="${MAIL_ENCRYPTION:-ssl}"
MAIL_USERNAME="${MAIL_USERNAME:-}"
MAIL_PASSWORD="${MAIL_PASSWORD:-}"
MAIL_FROM_ADDRESS="${MAIL_FROM_ADDRESS:-}"
TEST_EMAIL="${TEST_EMAIL:-}"
SAVE_DEPLOY_ENV="false"

# Action Switches
DO_STORAGE="false"
DO_DNS="false"
DO_EMAIL="false"
DO_VERIFY="false"
DRY_RUN="false"

usage() {
    cat << 'USAGE'
Liberty Study Abroad ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Storage, Email Security & Cloudflare DNS Setup

Actions:
  --all                     Run --storage, --dns, --email, and --verify
  --storage                 Configure Cloudflare R2 S3 storage in Laravel + test R2 access
  --dns                     Enable cPanel DKIM/SPF & sync all email DNS records to Cloudflare
  --email                   Configure Laravel SMTP + cPanel local routing + optional test email
  --verify                  Run full DNS, PTR, SMTP TLS, and R2 storage diagnostics

Storage Options:
  --r2-bucket=NAME          Cloudflare R2 bucket name (default: lsa-storage)
  --r2-key=KEY              Cloudflare R2 S3 Access Key ID
  --r2-secret=SECRET        Cloudflare R2 S3 Secret Access Key
  --r2-endpoint=URL         Cloudflare R2 S3 API endpoint
  --r2-url=URL              Optional public R2/CDN URL
  --default-disk=r2|local   Set FILESYSTEM_DISK default (default keeps current, or r2 with --make-r2-default)
  --make-r2-default         Switch FILESYSTEM_DISK=r2 as the default Laravel disk

DNS & Email Security Options:
  --domain=DOMAIN           Domain name (default: libertystudyabroad.com)
  --server-ip=IP            Server IPv4 (auto-detected if omitted)
  --cf-token=TOKEN          Cloudflare API token
  --cf-account=ID           Cloudflare Account ID
  --dmarc-policy=POLICY     DMARC policy: none | quarantine | reject (default: none)
  --dmarc-email=EMAIL       DMARC aggregate report mailbox (default: info@<domain>)
  --spf-include=DOMAINS     Comma-separated extra SPF includes (e.g. spf.protection.outlook.com)
  --dkim=TXT                Manual DKIM TXT value if not auto-detected from cPanel
  --mail-host=HOST          SMTP host (default: mail.<domain>)
  --mail-port=PORT          SMTP port: 465 (SSL) or 587 (TLS) (default: 465)
  --mail-encryption=ENC     ssl or tls (default: ssl)
  --mail-user=EMAIL         SMTP username (default: info@<domain>)
  --mail-pass=PASS          SMTP mailbox password
  --test-email=EMAIL        Send a live multipart HTML+text verification email after setup
  --save-env                Persist updated MAIL_HOST/MAIL_PORT/MAIL_USERNAME/MAIL_PASSWORD into .deploy.env (chmod 600)
  --dry-run                 Preview DNS changes without modifying Cloudflare
  --help, -h                Show this help
USAGE
}

for arg in "$@"; do
    case "$arg" in
        --all)             DO_STORAGE="true"; DO_DNS="true"; DO_EMAIL="true"; DO_VERIFY="true" ;;
        --storage)         DO_STORAGE="true" ;;
        --dns)             DO_DNS="true" ;;
        --email)           DO_EMAIL="true" ;;
        --verify)          DO_VERIFY="true" ;;
        --dry-run)         DRY_RUN="true" ;;
        --make-r2-default) MAKE_R2_DEFAULT="true"; FILESYSTEM_DISK="r2" ;;
        --default-disk=*)  FILESYSTEM_DISK="${arg#*=}"; [ "$FILESYSTEM_DISK" = "r2" ] && MAKE_R2_DEFAULT="true" ;;
        --r2-bucket=*)     R2_BUCKET="${arg#*=}" ;;
        --r2-key=*)        R2_ACCESS_KEY_ID="${arg#*=}" ;;
        --r2-secret=*)     R2_SECRET_ACCESS_KEY="${arg#*=}" ;;
        --r2-endpoint=*)   R2_ENDPOINT="${arg#*=}" ;;
        --r2-url=*)        R2_PUBLIC_URL="${arg#*=}" ;;
        --domain=*)        DOMAIN="${arg#*=}" ;;
        --server-ip=*)     SERVER_IP="${arg#*=}" ;;
        --cf-token=*)      CF_API_TOKEN="${arg#*=}" ;;
        --cf-account=*)    CF_ACCOUNT_ID="${arg#*=}" ;;
        --zone-id=*)       CF_ZONE_ID="${arg#*=}" ;;
        --dmarc-policy=*)  DMARC_POLICY="${arg#*=}" ;;
        --dmarc-email=*)   DMARC_EMAIL="${arg#*=}" ;;
        --spf-include=*)   SPF_INCLUDES="${arg#*=}" ;;
        --dkim=*)          MANUAL_DKIM="${arg#*=}" ;;
        --mail-host=*)     MAIL_HOST="${arg#*=}" ;;
        --mail-port=*)     MAIL_PORT="${arg#*=}" ;;
        --mail-encryption=*) MAIL_ENCRYPTION="${arg#*=}" ;;
        --mail-user=*)     MAIL_USERNAME="${arg#*=}" ;;
        --mail-pass=*)     MAIL_PASSWORD="${arg#*=}" ;;
        --test-email=*)    TEST_EMAIL="${arg#*=}" ;;
        --save-env)        SAVE_DEPLOY_ENV="true" ;;
        --help|-h)         usage; exit 0 ;;
        *)                 echo "Unknown option: $arg" >&2; usage; exit 1 ;;
    esac
done

# Interactive menu when invoked with no action flags
if [ "$DO_STORAGE" = "false" ] && [ "$DO_DNS" = "false" ] && [ "$DO_EMAIL" = "false" ] && [ "$DO_VERIFY" = "false" ]; then
    if [ -t 0 ]; then
        echo "Liberty Study Abroad ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Infrastructure Setup Menu"
        echo "  1) Full Setup (Storage R2 + Email DNS + SMTP + Verify)"
        echo "  2) Cloudflare R2 Storage Only"
        echo "  3) Email DNS & Security Sync to Cloudflare Only"
        echo "  4) Laravel SMTP & Branded Email Test Only"
        echo "  5) Diagnostics & Deliverability Audit Only"
        read -rp "Select option [1-5]: " choice
        case "$choice" in
            1) DO_STORAGE="true"; DO_DNS="true"; DO_EMAIL="true"; DO_VERIFY="true" ;;
            2) DO_STORAGE="true" ;;
            3) DO_DNS="true" ;;
            4) DO_EMAIL="true" ;;
            5) DO_VERIFY="true" ;;
            *) echo "Invalid option."; exit 1 ;;
        esac
    else
        usage
        exit 0
    fi
fi

DMARC_EMAIL="${DMARC_EMAIL:-info@${DOMAIN}}"
MAIL_HOST="${MAIL_HOST:-mail.${DOMAIN}}"
MAIL_USERNAME="${MAIL_USERNAME:-info@${DOMAIN}}"
MAIL_FROM_ADDRESS="${MAIL_FROM_ADDRESS:-info@${DOMAIN}}"
if [ -z "$R2_ENDPOINT" ] && [ -n "$CF_ACCOUNT_ID" ]; then
    R2_ENDPOINT="https://${CF_ACCOUNT_ID}.r2.cloudflarestorage.com"
fi

log()  { printf "\n==> %s\n" "$1"; }
warn() { printf "  [WARN] %s\n" "$1"; }
fail() { printf "\n[ERROR] %s\n" "$1" >&2; exit 1; }

# Detect PHP 8.3+ CLI
PHP_BIN=""
for bin in /opt/cpanel/ea-php84/root/usr/bin/php /opt/cpanel/ea-php83/root/usr/bin/php "$(command -v php8.4 2>/dev/null || true)" "$(command -v php8.3 2>/dev/null || true)" "$(command -v php 2>/dev/null || true)"; do
    if [ -n "$bin" ] && [ -x "$bin" ]; then
        if "$bin" -r 'exit(version_compare(PHP_VERSION, "8.3.0", ">=") ? 0 : 1);' 2>/dev/null; then
            PHP_BIN="$bin"
            break
        fi
    fi
done
[ -n "$PHP_BIN" ] || fail "PHP 8.3+ CLI not found."
command -v curl >/dev/null 2>&1 || fail "curl is required."

upsert_env() {
    local key="$1"
    local val="$2"
    local mode="${3:-raw}" # raw | quote | envref
    local target_file="${4:-$ENV_FILE}"
    [ -f "$target_file" ] || touch "$target_file"
    "$PHP_BIN" -r '
        [$s, $file, $key, $val, $mode] = $argv;
        $content = file_get_contents($file);
        if ($mode === "quote") {
            $escaped = str_replace(["\\", "\"", "$"], ["\\\\", "\\\"", "\\$"], $val);
            $formatted = "\"" . $escaped . "\"";
        } elseif ($mode === "envref") {
            $formatted = "\"" . str_replace(["\\", "\""], ["\\\\", "\\\""], $val) . "\"";
        } else {
            $formatted = $val;
        }
        $line = $key . "=" . $formatted;
        if (preg_match("/^" . preg_quote($key, "/") . "=.*/m", $content)) {
            $content = preg_replace("/^" . preg_quote($key, "/") . "=.*/m", addcslashes($line, "\\$"), $content, 1);
        } else {
            $content = rtrim($content, "\r\n") . "\n" . $line . "\n";
        }
        file_put_contents($file, $content);
    ' "$target_file" "$key" "$val" "$mode"
}

upsert_deploy_env_single_quoted() {
    local key="$1"
    local val="$2"
    local target_file="${PROJECT_ROOT}/.deploy.env"
    [ -f "$target_file" ] || touch "$target_file"
    "$PHP_BIN" -r '
        [$s, $file, $key, $val] = $argv;
        $content = file_get_contents($file);
        $escaped = str_replace("\x27", "\x27\\\x27\x27", $val);
        $line = $key . "=\x27" . $escaped . "\x27";
        if (preg_match("/^" . preg_quote($key, "/") . "=.*/m", $content)) {
            $content = preg_replace("/^" . preg_quote($key, "/") . "=.*/m", addcslashes($line, "\\$"), $content, 1);
        } else {
            $content = rtrim($content, "\r\n") . "\n" . $line . "\n";
        }
        file_put_contents($file, $content);
    ' "$target_file" "$key" "$val"
    chmod 600 "$target_file" 2>/dev/null || true
}

check_smtp_tls_host() {
    local host="$1"
    local port="$2"
    "$PHP_BIN" -r '
        [$s, $host, $port] = $argv;
        $scheme = ((int)$port === 465) ? "ssl" : "tcp";
        $ctx = stream_context_create([
            "ssl" => [
                "verify_peer" => true,
                "verify_peer_name" => true,
                "peer_name" => $host,
                "capture_peer_cert" => true,
            ],
        ]);
        $fp = @stream_socket_client("{$scheme}://{$host}:{$port}", $errno, $errstr, 6, STREAM_CLIENT_CONNECT, $ctx);
        if (!$fp) {
            fwrite(STDERR, $errstr . "\n");
            exit(1);
        }
        fclose($fp);
        exit(0);
    ' "$host" "$port" 2>/dev/null
}

detect_server_ip() {
    if [ -z "$SERVER_IP" ]; then
        SERVER_IP="$(curl -4 -fsS https://api.ipify.org 2>/dev/null || curl -4 -fsS https://ifconfig.me 2>/dev/null || true)"
    fi
    [ -n "$SERVER_IP" ] || fail "Unable to detect server IPv4. Pass --server-ip=x.x.x.x"
}

# ==============================================================================
# MODULE 1: CLOUDFLARE R2 STORAGE CONFIGURATION
# ==============================================================================
run_storage_setup() {
    log "Configuring Cloudflare R2 (S3-Compatible) Storage in Laravel"

    if [ -z "$R2_ACCESS_KEY_ID" ] && [ -t 0 ]; then
        read -rp "Cloudflare R2 Access Key ID: " R2_ACCESS_KEY_ID
    fi
    if [ -z "$R2_SECRET_ACCESS_KEY" ] && [ -t 0 ]; then
        read -rsp "Cloudflare R2 Secret Access Key: " R2_SECRET_ACCESS_KEY
        echo ""
    fi
    if [ -z "$R2_ENDPOINT" ] && [ -t 0 ]; then
        read -rp "Cloudflare R2 S3 Endpoint (https://<account_id>.r2.cloudflarestorage.com): " R2_ENDPOINT
    fi

    [ -n "$R2_ACCESS_KEY_ID" ] || fail "CLOUDFLARE_R2_ACCESS_KEY_ID (--r2-key) is required."
    [ -n "$R2_SECRET_ACCESS_KEY" ] || fail "CLOUDFLARE_R2_SECRET_ACCESS_KEY (--r2-secret) is required."
    [ -n "$R2_ENDPOINT" ] || fail "CLOUDFLARE_R2_ENDPOINT (--r2-endpoint) is required."

    # Write both CLOUDFLARE_R2_* and AWS_* keys so both Storage::disk('r2') and Storage::disk('s3') work seamlessly
    if [ "$MAKE_R2_DEFAULT" = "true" ]; then
        upsert_env "FILESYSTEM_DISK" "r2" "raw"
    fi
    upsert_env "CLOUDFLARE_R2_ACCESS_KEY_ID" "$R2_ACCESS_KEY_ID" "raw"
    upsert_env "CLOUDFLARE_R2_SECRET_ACCESS_KEY" "$R2_SECRET_ACCESS_KEY" "quote"
    upsert_env "CLOUDFLARE_R2_DEFAULT_REGION" "$R2_REGION" "raw"
    upsert_env "CLOUDFLARE_R2_BUCKET" "$R2_BUCKET" "raw"
    upsert_env "CLOUDFLARE_R2_ENDPOINT" "$R2_ENDPOINT" "raw"
    upsert_env "CLOUDFLARE_R2_URL" "$R2_PUBLIC_URL" "raw"
    upsert_env "CLOUDFLARE_R2_USE_PATH_STYLE_ENDPOINT" "false" "raw"

    upsert_env "AWS_ACCESS_KEY_ID" "$R2_ACCESS_KEY_ID" "raw"
    upsert_env "AWS_SECRET_ACCESS_KEY" "$R2_SECRET_ACCESS_KEY" "quote"
    upsert_env "AWS_DEFAULT_REGION" "$R2_REGION" "raw"
    upsert_env "AWS_BUCKET" "$R2_BUCKET" "raw"
    upsert_env "AWS_ENDPOINT" "$R2_ENDPOINT" "raw"
    upsert_env "AWS_URL" "$R2_PUBLIC_URL" "raw"
    upsert_env "AWS_USE_PATH_STYLE_ENDPOINT" "false" "raw"
    chmod 600 "$ENV_FILE" 2>/dev/null || true

    cd "$EF_CORE"
    "$PHP_BIN" artisan config:clear >/dev/null 2>&1 || true

    # Sync non-secret storage metadata into Admin -> Settings -> Storage table
    "$PHP_BIN" -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        $rows = [
            ["key" => "storage_driver", "value" => config("filesystems.default"), "category" => "storage", "type" => "text"],
            ["key" => "s3_bucket", "value" => env("CLOUDFLARE_R2_BUCKET"), "category" => "storage", "type" => "text"],
            ["key" => "s3_region", "value" => env("CLOUDFLARE_R2_DEFAULT_REGION", "auto"), "category" => "storage", "type" => "text"],
            ["key" => "s3_endpoint", "value" => env("CLOUDFLARE_R2_ENDPOINT"), "category" => "storage", "type" => "text"],
        ];
        foreach ($rows as $row) {
            App\Models\Setting::updateOrCreate(["key" => $row["key"]], $row);
        }
        echo "  Updated Admin Storage settings in database.\n";
    '

    # Test live R2 bucket write / read / delete via Laravel Storage::disk('r2')
    log "Testing live Cloudflare R2 bucket connectivity (${R2_BUCKET})"
    "$PHP_BIN" -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        $disk = Illuminate\Support\Facades\Storage::disk("r2");
        $probe = "_healthcheck/lsa-r2-probe-" . time() . ".txt";
        $payload = "Liberty Study Abroad R2 connectivity check OK";
        $ok = $disk->put($probe, $payload);
        if (!$ok) {
            fwrite(STDERR, "  [ERROR] R2 put() returned false. Check bucket name, credentials, and league/flysystem-aws-s3-v3.\n");
            exit(1);
        }
        $read = $disk->get($probe);
        $disk->delete($probe);
        if ($read !== $payload) {
            fwrite(STDERR, "  [ERROR] R2 read-back mismatch.\n");
            exit(1);
        }
        echo "  [OK] Cloudflare R2 write/read/delete probe succeeded on bucket [" . env("CLOUDFLARE_R2_BUCKET") . "].\n";
    '

    "$PHP_BIN" artisan config:cache >/dev/null 2>&1 || true
}

# ==============================================================================
# MODULE 2: FULL EMAIL DNS & DELIVERABILITY SECURITY SYNC TO CLOUDFLARE
# ==============================================================================
run_dns_setup() {
    detect_server_ip
    log "Preparing Enterprise Email DNS & Security Records for ${DOMAIN} (${SERVER_IP})"

    if [ -z "$CF_API_TOKEN" ] && [ "$DRY_RUN" != "true" ] && [ -t 0 ]; then
        read -rsp "Cloudflare API Token (Zone:DNS:Edit): " CF_API_TOKEN
        echo ""
    fi
    if [ -z "$CF_API_TOKEN" ] && [ "$DRY_RUN" != "true" ]; then
        fail "CF_API_TOKEN is required for Cloudflare DNS sync."
    fi

    # Build SPF record (Gmail, Outlook, Yahoo, IBM compliant ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â max 10 DNS lookups)
    SPF_VALUE="v=spf1 +a +mx +ip4:${SERVER_IP}"
    if [ -n "$SPF_INCLUDES" ]; then
        IFS=',' read -ra inc_list <<< "$SPF_INCLUDES"
        for inc in "${inc_list[@]}"; do
            inc_trimmed="$(echo "$inc" | xargs)"
            [ -n "$inc_trimmed" ] && SPF_VALUE="${SPF_VALUE} include:${inc_trimmed}"
        done
    fi
    SPF_VALUE="${SPF_VALUE} ~all"

    # Enable cPanel DKIM & SPF and extract live DKIM TXT record
    DKIM_VALUE="$MANUAL_DKIM"
    if command -v uapi >/dev/null 2>&1; then
        log "Enabling cPanel DKIM & SPF and setting Local Mail Exchanger"
        uapi --output=json EmailAuth enable_dkim domain="${DOMAIN}" >/dev/null 2>&1 || true
        uapi --output=json EmailAuth install_spf_records domain="${DOMAIN}" >/dev/null 2>&1 || true
        uapi --output=json Email set_always_accept domain="${DOMAIN}" alwaysaccept=local >/dev/null 2>&1 || true

        if [ -z "$DKIM_VALUE" ]; then
            ZONE_JSON="$(uapi --output=json DNS parse_zone zone="${DOMAIN}" 2>/dev/null || true)"
            if [ -n "$ZONE_JSON" ]; then
                DKIM_VALUE="$("$PHP_BIN" -r '
                    $json = json_decode(stream_get_contents(STDIN), true);
                    foreach ($json["result"]["data"] ?? [] as $r) {
                        $name = base64_decode($r["dname_b64"] ?? "", true) ?: ($r["dname"] ?? "");
                        if (($r["record_type"] ?? "") === "TXT" && stripos($name, "default._domainkey") !== false) {
                            $parts = [];
                            foreach ($r["data_b64"] ?? [] as $c) { $parts[] = base64_decode($c); }
                            if ($parts) { echo implode("", $parts); exit(0); }
                        }
                    }
                ' <<< "$ZONE_JSON" || true)"
            fi
        fi

        if [ -z "$DKIM_VALUE" ]; then
            DKIM_JSON="$(uapi --output=json EmailAuth validate_current_dkims domain="${DOMAIN}" 2>/dev/null || true)"
            if [ -n "$DKIM_JSON" ]; then
                DKIM_VALUE="$("$PHP_BIN" -r '
                    $json = json_decode(stream_get_contents(STDIN), true);
                    foreach ($json["result"]["data"] ?? [] as $item) {
                        if (!empty($item["txt_record"])) {
                            echo trim($item["txt_record"], "\" ");
                            exit(0);
                        }
                    }
                ' <<< "$DKIM_JSON" || true)"
            fi
        fi
    fi

    if [ -z "$DKIM_VALUE" ] && command -v dig >/dev/null 2>&1; then
        DKIM_VALUE="$(dig +short @127.0.0.1 TXT "default._domainkey.${DOMAIN}" 2>/dev/null | tr -d '"' | tr -d '\n' || true)"
    fi

    # Ensure MTA-STS policy file exists under web root
    mkdir -p "${PROJECT_ROOT}/.well-known"
    cat << EOF > "${PROJECT_ROOT}/.well-known/mta-sts.txt"
version: STSv1
mode: testing
mx: mail.${DOMAIN}
max_age: 604800
EOF

    DMARC_VALUE="v=DMARC1; p=${DMARC_POLICY}; sp=${DMARC_POLICY}; rua=mailto:${DMARC_EMAIL}; fo=1; pct=100; adkim=r; aspf=r"
    MTA_STS_VALUE="v=STSv1; id=$(date +%Y%m%d)01"
    TLS_RPT_VALUE="v=TLSRPTv1; rua=mailto:${DMARC_EMAIL}"
    BIMI_VALUE="v=BIMI1; l=https://${DOMAIN}/favicon.svg;"

    echo "  [A]     mail.${DOMAIN}                -> ${SERVER_IP} (DNS Only)"
    echo "  [A]     webmail.${DOMAIN}             -> ${SERVER_IP} (DNS Only)"
    echo "  [A]     mta-sts.${DOMAIN}             -> ${SERVER_IP} (DNS Only)"
    echo "  [CNAME] autodiscover.${DOMAIN}        -> mail.${DOMAIN} (DNS Only)"
    echo "  [CNAME] autoconfig.${DOMAIN}          -> mail.${DOMAIN} (DNS Only)"
    echo "  [MX]    ${DOMAIN}                     -> mail.${DOMAIN} (Priority 10)"
    echo "  [TXT]   ${DOMAIN} (SPF)               -> ${SPF_VALUE}"
    echo "  [TXT]   _dmarc.${DOMAIN}              -> ${DMARC_VALUE}"
    echo "  [TXT]   _mta-sts.${DOMAIN}            -> ${MTA_STS_VALUE}"
    echo "  [TXT]   _smtp._tls.${DOMAIN}          -> ${TLS_RPT_VALUE}"
    echo "  [TXT]   default._bimi.${DOMAIN}       -> ${BIMI_VALUE}"
    if [ -n "$DKIM_VALUE" ]; then
        echo "  [TXT]   default._domainkey.${DOMAIN}  -> ${DKIM_VALUE:0:60}..."
    else
        warn "DKIM key not detected automatically. Run on cPanel server or pass --dkim='v=DKIM1; ...'."
    fi

    if [ "$DRY_RUN" = "true" ]; then
        echo "Dry run enabled ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â skipping Cloudflare API writes."
        return 0
    fi

    # Resolve Cloudflare Zone ID
    if [ -z "$CF_ZONE_ID" ]; then
        ZONE_RESP="$(curl -fsS -X GET "https://api.cloudflare.com/client/v4/zones?name=${DOMAIN}" \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json")"
        CF_ZONE_ID="$("$PHP_BIN" -r '
            $r = json_decode(stream_get_contents(STDIN), true);
            if (empty($r["success"])) { fwrite(STDERR, json_encode($r["errors"] ?? $r) . "\n"); exit(1); }
            echo $r["result"][0]["id"] ?? "";
        ' <<< "$ZONE_RESP")"
    fi
    [ -n "$CF_ZONE_ID" ] || fail "Cloudflare zone not found for ${DOMAIN}. Ensure CF_API_TOKEN has Zone:Read + Zone:DNS:Edit."

    cf_upsert() {
        local rec_type="$1"
        local rec_name="$2"
        local rec_content="$3"
        local rec_priority="${4:-}"
        local match_prefix="${5:-}"

        local list_resp existing_id payload resp action
        list_resp="$(curl -fsS -X GET "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records?type=${rec_type}&name=${rec_name}&per_page=100" \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json")"

        existing_id="$("$PHP_BIN" -r '
            [$s, $prefix] = $argv;
            $r = json_decode(stream_get_contents(STDIN), true);
            foreach ($r["result"] ?? [] as $rec) {
                if ($prefix === "" || stripos(trim($rec["content"] ?? "", "\""), $prefix) === 0) {
                    echo $rec["id"]; exit(0);
                }
            }
        ' "$match_prefix" <<< "$list_resp")"

        payload="$("$PHP_BIN" -r '
            [$s, $type, $name, $content, $priority] = $argv;
            $data = ["type" => $type, "name" => $name, "content" => $content, "ttl" => 3600];
            if (in_array($type, ["A", "AAAA", "CNAME"], true)) { $data["proxied"] = false; }
            if ($type === "MX") { $data["priority"] = (int) ($priority ?: 10); }
            echo json_encode($data);
        ' "$rec_type" "$rec_name" "$rec_content" "$rec_priority")"

        if [ -n "$existing_id" ]; then
            action="UPDATED"
            resp="$(curl -fsS -X PUT "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records/${existing_id}" \
                -H "Authorization: Bearer ${CF_API_TOKEN}" \
                -H "Content-Type: application/json" --data "$payload")"
        else
            action="CREATED"
            resp="$(curl -fsS -X POST "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records" \
                -H "Authorization: Bearer ${CF_API_TOKEN}" \
                -H "Content-Type: application/json" --data "$payload")"
        fi

        "$PHP_BIN" -r '
            [$s, $action, $type, $name] = $argv;
            $r = json_decode(stream_get_contents(STDIN), true);
            if (empty($r["success"])) { fwrite(STDERR, "  [FAILED] {$type} {$name}: " . json_encode($r["errors"] ?? $r) . "\n"); exit(1); }
            echo "  [{$action}] {$type} {$name}\n";
        ' "$action" "$rec_type" "$rec_name" <<< "$resp"
    }

    log "Syncing Email DNS Records to Cloudflare Zone ${CF_ZONE_ID}"
    cf_upsert "A"     "mail.${DOMAIN}"               "${SERVER_IP}"
    cf_upsert "A"     "webmail.${DOMAIN}"            "${SERVER_IP}"
    cf_upsert "A"     "mta-sts.${DOMAIN}"            "${SERVER_IP}"
    cf_upsert "CNAME" "autodiscover.${DOMAIN}"       "mail.${DOMAIN}"
    cf_upsert "CNAME" "autoconfig.${DOMAIN}"         "mail.${DOMAIN}"
    cf_upsert "MX"    "${DOMAIN}"                    "mail.${DOMAIN}" "10"
    cf_upsert "TXT"   "${DOMAIN}"                    "${SPF_VALUE}"   "" "v=spf1"
    cf_upsert "TXT"   "_dmarc.${DOMAIN}"             "${DMARC_VALUE}" "" "v=DMARC1"
    cf_upsert "TXT"   "_mta-sts.${DOMAIN}"           "${MTA_STS_VALUE}" "" "v=STSv1"
    cf_upsert "TXT"   "_smtp._tls.${DOMAIN}"         "${TLS_RPT_VALUE}" "" "v=TLSRPTv1"
    cf_upsert "TXT"   "default._bimi.${DOMAIN}"      "${BIMI_VALUE}"  "" "v=BIMI1"
    if [ -n "$DKIM_VALUE" ]; then
        cf_upsert "TXT" "default._domainkey.${DOMAIN}" "${DKIM_VALUE}" "" "v=DKIM1"
    fi
}

# ==============================================================================
# MODULE 3: LARAVEL SMTP & MULTIPART HTML EMAIL CONFIGURATION
# ==============================================================================
run_email_setup() {
    log "Configuring Laravel SMTP & Branded Multipart HTML Email Delivery"

    if [ -z "$MAIL_PASSWORD" ] && [ -t 0 ]; then
        read -rsp "SMTP Mailbox Password for ${MAIL_USERNAME} (leave empty to keep existing): " MAIL_PASSWORD
        echo ""
    fi

    # Auto-verify TLS certificate on MAIL_HOST; if mail.<domain> cert isn't ready yet,
    # trigger cPanel AutoSSL and seamlessly fall back to the server's valid TLS hostname.
    if [ "$MAIL_PORT" = "465" ]; then
        if ! check_smtp_tls_host "$MAIL_HOST" "$MAIL_PORT"; then
            warn "TLS peer certificate for ${MAIL_HOST}:${MAIL_PORT} did not match yet."
            if command -v uapi >/dev/null 2>&1; then
                uapi SSL start_autossl_check >/dev/null 2>&1 || true
            fi
            FALLBACK_HOST="$(hostname -f 2>/dev/null || true)"
            if [ -n "$FALLBACK_HOST" ] && [ "$FALLBACK_HOST" != "$MAIL_HOST" ] && check_smtp_tls_host "$FALLBACK_HOST" "$MAIL_PORT"; then
                echo "  [AUTO-FALLBACK] Using verified server TLS hostname: ${FALLBACK_HOST} (From stays ${MAIL_FROM_ADDRESS})"
                MAIL_HOST="$FALLBACK_HOST"
            fi
        else
            echo "  [OK] Strict TLS certificate verified for ${MAIL_HOST}:${MAIL_PORT}"
        fi
    fi

    upsert_env "MAIL_MAILER" "smtp" "raw"
    upsert_env "MAIL_HOST" "$MAIL_HOST" "raw"
    upsert_env "MAIL_PORT" "$MAIL_PORT" "raw"
    upsert_env "MAIL_ENCRYPTION" "$MAIL_ENCRYPTION" "raw"
    upsert_env "MAIL_SCHEME" "$([ "$MAIL_PORT" = "465" ] && echo smtps || echo smtp)" "raw"
    upsert_env "MAIL_USERNAME" "$MAIL_USERNAME" "raw"
    if [ -n "$MAIL_PASSWORD" ]; then
        upsert_env "MAIL_PASSWORD" "$MAIL_PASSWORD" "quote"
    fi
    upsert_env "MAIL_FROM_ADDRESS" "$MAIL_FROM_ADDRESS" "quote"
    upsert_env "MAIL_FROM_NAME" '${APP_NAME}' "envref"
    upsert_env "MAIL_EHLO_DOMAIN" "$DOMAIN" "raw"
    chmod 600 "$ENV_FILE" 2>/dev/null || true

    if [ "$SAVE_DEPLOY_ENV" = "true" ]; then
        upsert_deploy_env_single_quoted "MAIL_HOST" "$MAIL_HOST"
        upsert_deploy_env_single_quoted "MAIL_PORT" "$MAIL_PORT"
        upsert_deploy_env_single_quoted "MAIL_ENCRYPTION" "$MAIL_ENCRYPTION"
        upsert_deploy_env_single_quoted "MAIL_USERNAME" "$MAIL_USERNAME"
        if [ -n "$MAIL_PASSWORD" ]; then
            upsert_deploy_env_single_quoted "MAIL_PASSWORD" "$MAIL_PASSWORD"
        fi
        upsert_deploy_env_single_quoted "MAIL_FROM_ADDRESS" "$MAIL_FROM_ADDRESS"
        echo "  Saved updated SMTP credentials cleanly to .deploy.env (chmod 600)."
    fi

    cd "$EF_CORE"
    "$PHP_BIN" artisan config:clear >/dev/null 2>&1 || true

    # Sync non-secret SMTP metadata into Admin -> Settings -> Email table
    "$PHP_BIN" -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        $rows = [
            ["key" => "mail_driver", "value" => "smtp", "category" => "email", "type" => "text"],
            ["key" => "mail_host", "value" => env("MAIL_HOST"), "category" => "email", "type" => "text"],
            ["key" => "mail_port", "value" => (string) env("MAIL_PORT", "465"), "category" => "email", "type" => "text"],
            ["key" => "mail_encryption", "value" => env("MAIL_ENCRYPTION", "ssl"), "category" => "email", "type" => "text"],
        ];
        foreach ($rows as $row) {
            App\Models\Setting::updateOrCreate(["key" => $row["key"]], $row);
        }
    '

    "$PHP_BIN" artisan config:cache >/dev/null 2>&1 || true
    echo "  SMTP configured: ${MAIL_USERNAME} @ ${MAIL_HOST}:${MAIL_PORT} (${MAIL_ENCRYPTION})"

    if [ -n "$TEST_EMAIL" ]; then
        log "Sending branded multipart HTML + plain-text test email to ${TEST_EMAIL}"
        "$PHP_BIN" artisan mail:test "$TEST_EMAIL"
    fi
}

# ==============================================================================
# MODULE 4: FULL DIAGNOSTIC AUDIT (DNS, PTR, TLS, R2)
# ==============================================================================
run_verify() {
    detect_server_ip
    log "Running Full Email Deliverability & Storage Diagnostic Audit"

    if command -v dig >/dev/null 2>&1; then
        echo "  A     mail.${DOMAIN}        : $(dig +short @1.1.1.1 A "mail.${DOMAIN}" | tr '\n' ' ')"
        echo "  MX    ${DOMAIN}             : $(dig +short @1.1.1.1 MX "${DOMAIN}" | tr '\n' ' ')"
        echo "  SPF   ${DOMAIN}             : $(dig +short @1.1.1.1 TXT "${DOMAIN}" | grep -i spf1 | tr '\n' ' ')"
        echo "  DMARC _dmarc.${DOMAIN}      : $(dig +short @1.1.1.1 TXT "_dmarc.${DOMAIN}" | tr '\n' ' ')"
        echo "  DKIM  default._domainkey    : $(dig +short @1.1.1.1 TXT "default._domainkey.${DOMAIN}" | head -c 90)"
        echo "  STS   _mta-sts.${DOMAIN}    : $(dig +short @1.1.1.1 TXT "_mta-sts.${DOMAIN}" | tr '\n' ' ')"
        echo "  TLSRPT _smtp._tls.${DOMAIN} : $(dig +short @1.1.1.1 TXT "_smtp._tls.${DOMAIN}" | tr '\n' ' ')"
        echo "  BIMI  default._bimi         : $(dig +short @1.1.1.1 TXT "default._bimi.${DOMAIN}" | tr '\n' ' ')"
        PTR_REC="$(dig +short @1.1.1.1 -x "${SERVER_IP}" | tr '\n' ' ')"
        echo "  PTR   ${SERVER_IP}          : ${PTR_REC:-MISSING (Ask your hosting provider to set rDNS/PTR for Gmail/Outlook/IBM inbox delivery!)}"
    else
        warn "dig not available on this host; skipping live DNS resolver checks."
    fi

    if check_smtp_tls_host "${MAIL_HOST}" "${MAIL_PORT}"; then
        echo "  SMTP TLS (${MAIL_HOST}:${MAIL_PORT}) : OK (Strict cert SAN verified)"
    else
        warn "Strict TLS check failed on ${MAIL_HOST}:${MAIL_PORT} (run with --email to auto-fallback to verified server hostname)."
    fi

    if [ -f "${PROJECT_ROOT}/.well-known/mta-sts.txt" ]; then
        echo "  MTA-STS Policy File         : PRESENT (${PROJECT_ROOT}/.well-known/mta-sts.txt)"
    else
        warn "MTA-STS policy file missing at ${PROJECT_ROOT}/.well-known/mta-sts.txt"
    fi
}

[ "$DO_STORAGE" = "true" ] && run_storage_setup
[ "$DO_DNS" = "true" ]     && run_dns_setup
[ "$DO_EMAIL" = "true" ]   && run_email_setup
[ "$DO_VERIFY" = "true" ]  && run_verify

printf "\nInfrastructure setup & verification finished.\n"
