<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class PingSearchEngines extends Command
{
    protected $signature = 'seo:ping {--indexnow-key= : Optional IndexNow key (defaults to INDEXNOW_KEY env)}';

    protected $description = 'Verify SEO/LLM discovery endpoints and optionally submit URLs to IndexNow (Bing, ChatGPT Search, Yandex)';

    public function handle(): int
    {
        $siteUrl = rtrim(config('app.url', 'https://libertystudyabroad.com'), '/');
        $host = parse_url($siteUrl, PHP_URL_HOST) ?: 'libertystudyabroad.com';

        $this->info("Checking live SEO & LLM discovery endpoints on {$siteUrl}...");

        foreach (['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt'] as $ep) {
            try {
                $res = Http::timeout(10)->get($siteUrl . $ep);
                $status = $res->status();
                $len = strlen($res->body());
                $this->line(sprintf('  [%d] %s (%d bytes)', $status, $siteUrl . $ep, $len));
            } catch (\Throwable $e) {
                $this->warn("  [ERR] {$siteUrl}{$ep} — {$e->getMessage()}");
            }
        }

        $key = (string) ($this->option('indexnow-key') ?: env('INDEXNOW_KEY', ''));
        if ($key !== '') {
            $urlList = [
                $siteUrl . '/',
                $siteUrl . '/universities',
                $siteUrl . '/programs',
                $siteUrl . '/scholarships',
                $siteUrl . '/appointments',
                $siteUrl . '/about/mission',
                $siteUrl . '/faq',
                $siteUrl . '/blog',
                $siteUrl . '/events',
            ];

            try {
                $res = Http::timeout(10)->post('https://api.indexnow.org/indexnow', [
                    'host' => $host,
                    'key' => $key,
                    'keyLocation' => "{$siteUrl}/{$key}.txt",
                    'urlList' => $urlList,
                ]);
                $this->info("IndexNow submission HTTP status: {$res->status()}");
            } catch (\Throwable $e) {
                $this->warn('IndexNow submission failed: ' . $e->getMessage());
            }
        } else {
            $this->line('Tip: Set INDEXNOW_KEY in .env (and place <key>.txt in public_html) to auto-notify Bing & ChatGPT Search via IndexNow.');
        }

        return self::SUCCESS;
    }
}

