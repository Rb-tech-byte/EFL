LIBERTY STUDY ABROAD CONSULTANCY
DREAM • PLAN • STUDY • ACHIEVE
============================================================
@if(!empty($eyebrow))
{{ strtoupper($eyebrow) }}@if(!empty($badgeText)) [{{ strtoupper($badgeText) }}]@endif
@endif

{{ $heading }}
------------------------------------------------------------

@foreach($paragraphs as $paragraph)
{{ $paragraph }}

@endforeach
@if(!empty($details) && is_array($details))
SUMMARY DETAILS:
@foreach($details as $label => $value)
- {{ $label }}: {{ $value }}
@endforeach

@endif
@if(!empty($actionUrl) && !empty($actionText))
{{ $actionText }}:
{{ $actionUrl }}

@endif
@if(!empty($footnote))
Note: {{ $footnote }}

@endif
------------------------------------------------------------
Liberty Study Abroad Consultancy
P.O. Box 20833, Dar-es-salaam, Tanzania | T: +255 774 059981
Website: {{ rtrim(config('app.url', 'https://libertystudyabroad.com'), '/') }}
Email: info@libertystudyabroad.com | WhatsApp: +255 774 059 981
