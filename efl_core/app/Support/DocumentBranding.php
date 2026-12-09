<?php

namespace App\Support;

use App\Models\Setting;

class DocumentBranding
{
    public const CATEGORY = 'documents';

    public const DEFAULT_LETTERHEAD = '/images/letterhead.png';
    public const DEFAULT_STAMP = '/images/company-stamp.png';
    public const DEFAULT_SIGNATORY_NAME = 'Admissions Officer';
    public const DEFAULT_SIGNATORY_TITLE = 'Authorized Representative • Admissions Office';
    public const DEFAULT_OFFICE_ADDRESS = 'Liberty Study Abroad Consultancy • P.O. Box 20833, Dar-es-salaam, Tanzania • T: +255 774 059981 • E: info@libertystudyabroad.com';

    public static function defaults(): array
    {
        return [
            'official_letterhead' => self::DEFAULT_LETTERHEAD,
            'official_stamp' => self::DEFAULT_STAMP,
            'official_signature' => '',
            'signatory_name' => self::DEFAULT_SIGNATORY_NAME,
            'signatory_title' => self::DEFAULT_SIGNATORY_TITLE,
            'office_address' => self::DEFAULT_OFFICE_ADDRESS,
        ];
    }

    /**
     * Raw stored values (without subdirectory basePath prefix) for admin editing.
     */
    public static function raw(): array
    {
        $stored = Setting::where('category', self::CATEGORY)->pluck('value', 'key')->toArray();
        $defaults = self::defaults();

        return [
            'official_letterhead' => !empty($stored['official_letterhead']) ? (string) $stored['official_letterhead'] : $defaults['official_letterhead'],
            'official_stamp' => !empty($stored['official_stamp']) ? (string) $stored['official_stamp'] : $defaults['official_stamp'],
            'official_signature' => array_key_exists('official_signature', $stored) ? (string) ($stored['official_signature'] ?? '') : $defaults['official_signature'],
            'signatory_name' => !empty($stored['signatory_name']) ? (string) $stored['signatory_name'] : $defaults['signatory_name'],
            'signatory_title' => !empty($stored['signatory_title']) ? (string) $stored['signatory_title'] : $defaults['signatory_title'],
            'office_address' => !empty($stored['office_address']) ? (string) $stored['office_address'] : $defaults['office_address'],
        ];
    }

    /**
     * Render-ready branding values with subdirectory basePath prefixing applied to asset paths.
     */
    public static function all(): array
    {
        $raw = self::raw();

        return [
            'official_letterhead' => PublicAssetUrl::prefix($raw['official_letterhead']),
            'official_stamp' => PublicAssetUrl::prefix($raw['official_stamp']),
            'official_signature' => $raw['official_signature'] !== '' ? PublicAssetUrl::prefix($raw['official_signature']) : '',
            'signatory_name' => $raw['signatory_name'],
            'signatory_title' => $raw['signatory_title'],
            'office_address' => $raw['office_address'],
        ];
    }
}

