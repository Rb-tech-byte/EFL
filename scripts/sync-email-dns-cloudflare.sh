#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Liberty Study Abroad â€” cPanel Email DNS Setup & Cloudflare Sync Script
# ==============================================================================
# Configures cPanel DKIM/SPF and syncs all required email DNS records to
# Cloudflare via API v4 (uses PHP for JSON parsing â€” no jq required):
#   - A    mail.<domain>                -> <SERVER_IP> (DNS Only / grey cloud)
#   - A    webmail.<domain>             -> <SERVER_IP> (DNS Only)
#   - MX   <domain>                     -> mail.<domain> (Priority 10)
#   - TXT  <domain> (SPF)               -> v=spf1 +a +mx +ip4:<SERVER_IP> ~all
#   - TXT  default._domainkey.<domain>  -> Live DKIM key from cPanel
#   - TXT  _dmarc.<domain>              -> v=DMARC1; p=none; rua=mailto:info@<domain>
#
# Usage:
#   CF_API_TOKEN="<cloudflare_dns_edit_token>" bash scripts/sync-email-dns-cloudflare.sh
#
# Optional flags / env vars:
#   --domain=libertystudyabroad.com     Target domain (default: libertystudyabroad.com)
#   --server-ip=1.2.3.4                 Override auto-detected server IPv4
#   --dmarc-policy=none|quarantine|reject (default: none)
#   --dmarc-email=info@libertystudyabroad.com
#   --dkim="v=DKIM1; k=rsa; p=..."      Manually provide DKIM TXT if uapi is unavailable
#   --dry-run                           Preview records without calling Cloudflare write API
# ==============================================================================

DOMAIN="${DOMAIN:-libertystudyabroad.com}"
SERVER_IP="${SERVER_IP:-}"
CF_API_TOKEN="${CF_API_TOKEN:-}"
CF_ZONE_ID="${CF_ZONE_ID:-}"
DMARC_POLICY="${DMARC_POLICY:-none}"
DMARC_EMAIL="${DMARC_EMAIL:-}"
MANUAL_DKIM="${MANUAL_DKIM:-}"
DRY_RUN="false"

for arg in "$@"; do
    case "$arg" in
        --domain=*)       DOMAIN="${arg#*=}" ;;
        --server-ip=*)    SERVER_IP="${arg#*=}" ;;
        --cf-token=*)     CF_API_TOKEN="${arg#*=}" ;;
        --zone-id=*)      CF_ZONE_ID="${arg#*=}" ;;
        --dmarc-policy=*) DMARC_POLICY="${arg#*=}" ;;
        --dmarc-email=*)  DMARC_EMAIL="${arg#*=}" ;;
        --dkim=*)         MANUAL_DKIM="${arg#*=}" ;;
        --dry-run)        DRY_RUN="true" ;;
        --help|-h)
            sed -n '4,28p' "$0"
            exit 0
            ;;
        *)
            echo "Unknown option: $arg" >&2
            exit 1
            ;;
    esac
done

DMARC_EMAIL="${DMARC_EMAIL:-info@${DOMAIN}}"

log()  { printf "\n==> %s\n" "$1"; }
fail() { printf "\n[ERROR] %s\n" "$1" >&2; exit 1; }

# Detect PHP CLI (for safe JSON encoding/decoding without jq)
PHP_BIN=""
for bin in /opt/cpanel/ea-php84/root/usr/bin/php /opt/cpanel/ea-php83/root/usr/bin/php "$(command -v php8.4 2>/dev/null || true)" "$(command -v php8.3 2>/dev/null || true)" "$(command -v php 2>/dev/null || true)"; do
    if [ -n "$bin" ] && [ -x "$bin" ]; then
        PHP_BIN="$bin"
        break
    fi
done
[ -n "$PHP_BIN" ] || fail "PHP CLI not found."
command -v curl >/dev/null 2>&1 || fail "curl is required."

if [ -z "$CF_API_TOKEN" ] && [ "$DRY_RUN" != "true" ]; then
    if [ -t 0 ]; then
        read -rsp "Enter Cloudflare API Token (Zone:DNS:Edit permission): " CF_API_TOKEN
        echo ""
    fi
fi
if [ -z "$CF_API_TOKEN" ] && [ "$DRY_RUN" != "true" ]; then
    fail "CF_API_TOKEN is required. Create a token in Cloudflare -> My Profile -> API Tokens -> Edit zone DNS."
fi

# 1. Detect Server Public IPv4
if [ -z "$SERVER_IP" ]; then
    SERVER_IP="$(curl -4 -fsS https://api.ipify.org 2>/dev/null || curl -4 -fsS https://ifconfig.me 2>/dev/null || true)"
fi
[ -n "$SERVER_IP" ] || fail "Could not auto-detect server IPv4. Pass --server-ip=x.x.x.x"
log "Target Domain: ${DOMAIN} | Mail Server IP: ${SERVER_IP}"

# 2. Ensure cPanel Email Auth (DKIM + SPF) is enabled and extract live DKIM record
DKIM_VALUE="$MANUAL_DKIM"
SPF_VALUE="v=spf1 +a +mx +ip4:${SERVER_IP} ~all"

if command -v uapi >/dev/null 2>&1; then
    log "Enabling DKIM & SPF in cPanel (uapi EmailAuth)"
    uapi --output=json EmailAuth enable_dkim domain="${DOMAIN}" >/dev/null 2>&1 || true
    uapi --output=json EmailAuth install_spf_records domain="${DOMAIN}" >/dev/null 2>&1 || true

    # Fetch live DKIM record from cPanel local DNS zone
    if [ -z "$DKIM_VALUE" ]; then
        ZONE_JSON="$(uapi --output=json DNS parse_zone zone="${DOMAIN}" 2>/dev/null || true)"
        if [ -n "$ZONE_JSON" ]; then
            DKIM_VALUE="$("$PHP_BIN" -r '
                $json = json_decode(stream_get_contents(STDIN), true);
                $records = $json["result"]["data"] ?? [];
                foreach ($records as $r) {
                    $name = base64_decode($r["dname_b64"] ?? "", true) ?: ($r["dname"] ?? "");
                    $type = $r["record_type"] ?? "";
                    if ($type === "TXT" && stripos($name, "default._domainkey") !== false) {
                        $parts = [];
                        foreach ($r["data_b64"] ?? [] as $chunk) {
                            $parts[] = base64_decode($chunk);
                        }
                        if (!empty($parts)) {
                            echo implode("", $parts);
                            exit(0);
                        }
                    }
                }
            ' <<< "$ZONE_JSON" || true)"
        fi
    fi

    # Fallback: read DKIM directly via EmailAuth fetch_dkim_private_keys or validate_current_dkims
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

# Fallback: query local nameserver if dig is installed
if [ -z "$DKIM_VALUE" ] && command -v dig >/dev/null 2>&1; then
    DKIM_VALUE="$(dig +short @127.0.0.1 TXT "default._domainkey.${DOMAIN}" 2>/dev/null | tr -d '"' | tr -d '\n' || true)"
fi

DMARC_VALUE="v=DMARC1; p=${DMARC_POLICY}; rua=mailto:${DMARC_EMAIL}; pct=100; adkim=r; aspf=r"

log "Prepared Email DNS Records"
echo "  [A]   mail.${DOMAIN}                -> ${SERVER_IP} (DNS Only)"
echo "  [A]   webmail.${DOMAIN}             -> ${SERVER_IP} (DNS Only)"
echo "  [MX]  ${DOMAIN}                     -> mail.${DOMAIN} (Priority 10)"
echo "  [TXT] ${DOMAIN} (SPF)               -> ${SPF_VALUE}"
echo "  [TXT] _dmarc.${DOMAIN} (DMARC)      -> ${DMARC_VALUE}"
if [ -n "$DKIM_VALUE" ]; then
    echo "  [TXT] default._domainkey.${DOMAIN}  -> ${DKIM_VALUE:0:60}..."
else
    echo "  [TXT] default._domainkey.${DOMAIN}  -> (Not found automatically; pass --dkim='v=DKIM1; ...' or copy from cPanel -> Email Deliverability)"
fi

if [ "$DRY_RUN" = "true" ]; then
    echo ""
    echo "Dry run complete â€” no changes sent to Cloudflare."
    exit 0
fi

# 3. Resolve Cloudflare Zone ID
if [ -z "$CF_ZONE_ID" ]; then
    log "Looking up Cloudflare Zone ID for ${DOMAIN}"
    ZONE_RESP="$(curl -fsS -X GET "https://api.cloudflare.com/client/v4/zones?name=${DOMAIN}" \
        -H "Authorization: Bearer ${CF_API_TOKEN}" \
        -H "Content-Type: application/json")"
    CF_ZONE_ID="$("$PHP_BIN" -r '
        $r = json_decode(stream_get_contents(STDIN), true);
        if (empty($r["success"])) {
            fwrite(STDERR, "Cloudflare API error: " . json_encode($r["errors"] ?? $r) . "\n");
            exit(1);
        }
        echo $r["result"][0]["id"] ?? "";
    ' <<< "$ZONE_RESP")"
fi
[ -n "$CF_ZONE_ID" ] || fail "Zone '${DOMAIN}' not found in Cloudflare account for this API token."
echo "Cloudflare Zone ID: ${CF_ZONE_ID}"

# 4. Idempotent Cloudflare DNS Record Upsert Helper
cf_upsert() {
    local rec_type="$1"
    local rec_name="$2"
    local rec_content="$3"
    local rec_priority="${4:-}"
    local match_prefix="${5:-}"

    local list_resp
    list_resp="$(curl -fsS -X GET "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records?type=${rec_type}&name=${rec_name}&per_page=100" \
        -H "Authorization: Bearer ${CF_API_TOKEN}" \
        -H "Content-Type: application/json")"

    local existing_id
    existing_id="$("$PHP_BIN" -r '
        [$s, $prefix] = $argv;
        $r = json_decode(stream_get_contents(STDIN), true);
        foreach ($r["result"] ?? [] as $rec) {
            if ($prefix === "" || stripos(trim($rec["content"] ?? "", "\""), $prefix) === 0) {
                echo $rec["id"];
                exit(0);
            }
        }
    ' "$match_prefix" <<< "$list_resp")"

    local payload
    payload="$("$PHP_BIN" -r '
        [$s, $type, $name, $content, $priority] = $argv;
        $data = [
            "type" => $type,
            "name" => $name,
            "content" => $content,
            "ttl" => 3600,
            "proxied" => false,
        ];
        if ($type === "MX") {
            $data["priority"] = (int) ($priority ?: 10);
            unset($data["proxied"]);
        }
        if ($type === "TXT") {
            unset($data["proxied"]);
        }
        echo json_encode($data);
    ' "$rec_type" "$rec_name" "$rec_content" "$rec_priority")"

    local resp action
    if [ -n "$existing_id" ]; then
        action="UPDATED"
        resp="$(curl -fsS -X PUT "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records/${existing_id}" \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json" \
            --data "$payload")"
    else
        action="CREATED"
        resp="$(curl -fsS -X POST "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/dns_records" \
            -H "Authorization: Bearer ${CF_API_TOKEN}" \
            -H "Content-Type: application/json" \
            --data "$payload")"
    fi

    "$PHP_BIN" -r '
        [$s, $action, $type, $name] = $argv;
        $r = json_decode(stream_get_contents(STDIN), true);
        if (empty($r["success"])) {
            fwrite(STDERR, "  [FAILED] {$type} {$name}: " . json_encode($r["errors"] ?? $r) . "\n");
            exit(1);
        }
        echo "  [{$action}] {$type} {$name}\n";
    ' "$action" "$rec_type" "$rec_name" <<< "$resp"
}

log "Syncing Email DNS Records to Cloudflare"
cf_upsert "A"   "mail.${DOMAIN}"               "${SERVER_IP}"
cf_upsert "A"   "webmail.${DOMAIN}"            "${SERVER_IP}"
cf_upsert "MX"  "${DOMAIN}"                    "mail.${DOMAIN}" "10"
cf_upsert "TXT" "${DOMAIN}"                    "${SPF_VALUE}"   "" "v=spf1"
cf_upsert "TXT" "_dmarc.${DOMAIN}"             "${DMARC_VALUE}" "" "v=DMARC1"

if [ -n "$DKIM_VALUE" ]; then
    cf_upsert "TXT" "default._domainkey.${DOMAIN}" "${DKIM_VALUE}" "" "v=DKIM1"
fi

log "Verifying Public DNS Resolution (1.1.1.1)"
if command -v dig >/dev/null 2>&1; then
    echo "  A   mail.${DOMAIN} : $(dig +short @1.1.1.1 A "mail.${DOMAIN}" | tr '\n' ' ')"
    echo "  MX  ${DOMAIN}      : $(dig +short @1.1.1.1 MX "${DOMAIN}" | tr '\n' ' ')"
    echo "  SPF ${DOMAIN}      : $(dig +short @1.1.1.1 TXT "${DOMAIN}" | grep -i spf1 | tr '\n' ' ')"
    echo "  DMARC              : $(dig +short @1.1.1.1 TXT "_dmarc.${DOMAIN}" | tr '\n' ' ')"
    echo "  DKIM               : $(dig +short @1.1.1.1 TXT "default._domainkey.${DOMAIN}" | head -c 80)"
else
    echo "  (dig not installed; verify in Cloudflare Dashboard -> DNS -> Records)"
fi

printf "\nCloudflare Email DNS sync completed successfully.\n"
