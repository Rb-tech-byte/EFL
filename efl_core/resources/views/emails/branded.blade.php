@php
    $badgeStyles = match ($badgeTone ?? 'green') {
        'gold'  => 'background-color:#fef3c7;color:#92400e;border:1px solid #f5b82e;',
        'blue'  => 'background-color:#dbeafe;color:#1e40af;border:1px solid #93c5fd;',
        'red'   => 'background-color:#fee2e2;color:#991b1b;border:1px solid #fca5a5;',
        'slate' => 'background-color:#f1f5f9;color:#334155;border:1px solid #cbd5e1;',
        default => 'background-color:#d8f8e0;color:#005020;border:1px solid #86efac;',
    };
    $appUrl = rtrim(config('app.url', 'https://libertystudyabroad.com'), '/');
@endphp
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>{{ $subjectLine }}</title>
    <!--[if mso]>
    <style type="text/css">
        body, table, td { font-family: Arial, Helvetica, sans-serif !important; }
    </style>
    <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#0f172a;">
    @if(!empty($preheader))
    <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#f1f5f9;">
        {{ $preheader }}
    </div>
    @endif

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f1f5f9;padding:32px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="620" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(7,38,20,0.06);">
                    <!-- Top Brand Gold Accent -->
                    <tr>
                        <td style="height:5px;background-color:#e09800;font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    <!-- Official LSA Branded Header -->
                    <tr>
                        <td style="background-color:#072614;padding:26px 36px;text-align:left;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td style="vertical-align:middle;">
                                        <span style="display:inline-block;padding:6px 12px;background-color:#006828;border:1px solid #f5b82e;border-radius:8px;color:#ffffff;font-weight:800;font-size:13px;letter-spacing:2px;">LSA</span>
                                        <span style="margin-left:10px;color:#ffffff;font-size:17px;font-weight:700;letter-spacing:0.2px;">Liberty Study Abroad Consultancy</span>
                                        <div style="margin-top:6px;color:#d8f8e0;font-size:10px;font-weight:700;letter-spacing:2.2px;text-transform:uppercase;">
                                            DREAM &bull; PLAN &bull; STUDY &bull; ACHIEVE
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Main Body -->
                    <tr>
                        <td style="padding:36px 36px 28px 36px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:14px;">
                                <tr>
                                    <td style="vertical-align:middle;">
                                        @if(!empty($eyebrow))
                                        <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:#006828;">
                                            {{ $eyebrow }}
                                        </p>
                                        @endif
                                    </td>
                                    @if(!empty($badgeText))
                                    <td align="right" style="vertical-align:middle;">
                                        <span style="display:inline-block;padding:4px 11px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;{{ $badgeStyles }}">
                                            {{ $badgeText }}
                                        </span>
                                    </td>
                                    @endif
                                </tr>
                            </table>

                            <h1 style="margin:0 0 18px 0;font-size:22px;line-height:1.3;font-weight:800;color:#072614;">
                                {{ $heading }}
                            </h1>

                            @foreach($paragraphs as $paragraph)
                            <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#334155;">
                                {{ $paragraph }}
                            </p>
                            @endforeach

                            @if(!empty($details) && is_array($details))
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:22px 0;background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #006828;border-radius:10px;overflow:hidden;">
                                @foreach($details as $label => $value)
                                <tr>
                                    <td style="padding:10px 16px;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.6px;border-bottom:1px solid #e2e8f0;width:38%;vertical-align:top;">
                                        {{ $label }}
                                    </td>
                                    <td style="padding:10px 16px;font-size:13px;font-weight:600;color:#0f172a;border-bottom:1px solid #e2e8f0;vertical-align:top;">
                                        {{ $value }}
                                    </td>
                                </tr>
                                @endforeach
                            </table>
                            @endif

                            @if(!empty($actionUrl) && !empty($actionText))
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 18px 0;">
                                <tr>
                                    <td align="center" style="border-radius:10px;background-color:#006828;">
                                        <a href="{{ $actionUrl }}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;letter-spacing:0.3px;">
                                            {{ $actionText }}
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            <p style="margin:0 0 8px 0;font-size:11px;line-height:1.5;color:#94a3b8;word-break:break-all;">
                                If the button above does not work, copy and paste this link into your browser:<br>
                                <a href="{{ $actionUrl }}" style="color:#006828;">{{ $actionUrl }}</a>
                            </p>
                            @endif

                            @if(!empty($footnote))
                            <p style="margin:20px 0 0 0;padding-top:16px;border-top:1px solid #e2e8f0;font-size:13px;line-height:1.6;color:#64748b;">
                                {{ $footnote }}
                            </p>
                            @endif
                        </td>
                    </tr>

                    <!-- Official Footer -->
                    <tr>
                        <td style="background-color:#f8fafc;padding:24px 36px;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.65;color:#64748b;">
                            <p style="margin:0 0 4px 0;font-weight:700;color:#072614;">Liberty Study Abroad Consultancy</p>
                            <p style="margin:0 0 6px 0;color:#475569;">P.O. Box 20833, Dar-es-salaam, Tanzania &bull; T: +255 774 059981</p>
                            <p style="margin:0 0 8px 0;">
                                Website: <a href="{{ $appUrl }}" style="color:#006828;text-decoration:none;font-weight:600;">{{ parse_url($appUrl, PHP_URL_HOST) ?: 'libertystudyabroad.com' }}</a>
                                &nbsp;|&nbsp;
                                Email: <a href="mailto:info@libertystudyabroad.com" style="color:#006828;text-decoration:none;font-weight:600;">info@libertystudyabroad.com</a>
                                &nbsp;|&nbsp;
                                WhatsApp: <a href="https://wa.me/255774059981?text=Hello%20Liberty%20Study%20Abroad%2C%20I%20would%20like%20admissions%20guidance." style="color:#006828;text-decoration:none;font-weight:600;">+255 774 059 981</a>
                            </p>
                            <p style="margin:0;font-size:11px;color:#94a3b8;">
                                This official notification was sent by Liberty Study Abroad Consultancy. Please keep your reference number for all admissions correspondence.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
