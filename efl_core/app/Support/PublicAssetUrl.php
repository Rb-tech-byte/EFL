<?php

namespace App\Support;

class PublicAssetUrl
{
    /**
     * Prefix a relative public asset path (/storage/... or /images/...) with the
     * current HTTP request basePath (e.g. /educationfl under local WAMP), while
     * leaving absolute URLs and root-hosted deployments untouched.
     */
    public static function prefix(?string $value): ?string
    {
        if ($value === null || $value === '') {
            return $value;
        }

        if (
            str_starts_with($value, 'http://') ||
            str_starts_with($value, 'https://') ||
            str_starts_with($value, '//') ||
            str_starts_with($value, 'data:') ||
            str_starts_with($value, 'blob:')
        ) {
            return $value;
        }

        $normalized = $value;
        if (str_starts_with($normalized, 'storage/') || str_starts_with($normalized, 'images/')) {
            $normalized = '/' . $normalized;
        }

        if (!str_starts_with($normalized, '/')) {
            return $value;
        }

        $basePath = app()->bound('request') ? rtrim((string) request()->getBasePath(), '/') : '';
        if ($basePath === '') {
            return $normalized;
        }

        if ($normalized === $basePath || str_starts_with($normalized, $basePath . '/')) {
            return $normalized;
        }

        return $basePath . $normalized;
    }
}

