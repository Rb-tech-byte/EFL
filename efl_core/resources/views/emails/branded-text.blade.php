LIBERTY STUDY ABROAD
==================================================

@if(!empty($eyebrow))
{{ strtoupper($eyebrow) }}
@endif
{{ $heading }}

@foreach($paragraphs as $paragraph)
{{ $paragraph }}

@endforeach
@if(!empty($actionUrl) && !empty($actionText))
{{ $actionText }}: {{ $actionUrl }}

@endif
@if(!empty($footnote))
{{ $footnote }}

@endif
--------------------------------------------------
Liberty Study Abroad — Global Admissions & Advisory
Website: https://libertystudyabroad.com
Support: hello@libertystudyabroad.com
Unsubscribe / Preferences: unsubscribe@libertystudyabroad.com

