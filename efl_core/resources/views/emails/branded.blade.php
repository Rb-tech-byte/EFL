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
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
                    <!-- Top Brand Gold Accent -->
                    <tr>
                        <td style="height:4px;background-color:#e09800;font-size:0;line-height:0;">&nbsp;</td>
                    </tr>
                    <!-- Header -->
                    <tr>
                        <td style="background-color:#072614;padding:28px 36px;text-align:left;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td style="vertical-align:middle;">
                                        <span style="display:inline-block;padding:6px 12px;background-color:#006828;border-radius:8px;color:#ffffff;font-weight:800;font-size:14px;letter-spacing:2px;">LIBERTY</span>
                                        <span style="margin-left:10px;color:#ffffff;font-size:17px;font-weight:700;letter-spacing:0.3px;">Study Abroad Consultancy</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:36px 36px 28px 36px;">
                            @if(!empty($eyebrow))
                            <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#006828;">
                                {{ $eyebrow }}
                            </p>
                            @endif

                            <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;font-weight:700;color:#072614;">
                                {{ $heading }}
                            </h1>

                            @foreach($paragraphs as $paragraph)
                            <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#334155;">
                                {{ $paragraph }}
                            </p>
                            @endforeach

                            @if(!empty($actionUrl) && !empty($actionText))
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 18px 0;">
                                <tr>
                                    <td align="center" style="border-radius:10px;background-color:#006828;">
                                        <a href="{{ $actionUrl }}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">
                                            {{ $actionText }}
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            @endif

                            @if(!empty($footnote))
                            <p style="margin:20px 0 0 0;padding-top:16px;border-top:1px solid #e2e8f0;font-size:13px;line-height:1.6;color:#64748b;">
                                {{ $footnote }}
                            </p>
                            @endif
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc;padding:22px 36px;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.6;color:#64748b;">
                            <p style="margin:0 0 6px 0;font-weight:600;color:#334155;">Liberty Study Abroad — Global Admissions &amp; Advisory</p>
                            <p style="margin:0 0 6px 0;">
                                Website: <a href="https://libertystudyabroad.com" style="color:#006828;text-decoration:none;">libertystudyabroad.com</a>
                                &nbsp;|&nbsp;
                                Support: <a href="mailto:hello@libertystudyabroad.com" style="color:#006828;text-decoration:none;">hello@libertystudyabroad.com</a>
                            </p>
                            <p style="margin:0;color:#94a3b8;">
                                This transactional message was sent by Liberty Study Abroad. To manage communication preferences, contact <a href="mailto:unsubscribe@libertystudyabroad.com" style="color:#64748b;">unsubscribe@libertystudyabroad.com</a>.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>

