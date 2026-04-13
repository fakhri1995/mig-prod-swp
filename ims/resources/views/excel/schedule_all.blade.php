<table border="1" cellspacing="0" cellpadding="5">

    <colgroup>
        <col style="width:120px;">
        <col style="width:180px;">
        <col style="width:110px;">
        <col style="width:150px;">
        <col style="width:170px;">
        <col style="width:170px;">
    </colgroup>

@php
use Carbon\Carbon;

$startDate = isset($from)
    ? Carbon::parse($from)->startOfDay()
    : now()->startOfDay();

$endDate = isset($to)
    ? Carbon::parse($to)->startOfDay()
    : now()->startOfDay();

if ($startDate->gt($endDate)) {
    [$startDate, $endDate] = [$endDate, $startDate];
}
@endphp

<tr style="font-weight:bold; text-align:center; background:#f2f2f2;">
    <td>Employee ID</td>
    <td>Full Name</td>
    <td>Date</td>
    <td>Shift</td>
    <td>Schedule In</td>
    <td>Schedule Out</td>
</tr>

@foreach(($users ?? []) as $user)
<tr style="background:#d9edf7; font-weight:bold;">
    <td colspan="6">
        Employee: {{ $user->id }} - {{ $user->name }}
    </td>
</tr>
@php
$scheduleMap = [];
foreach ($user->schedules ?? [] as $s) {
    if (!empty($s->date)) {
        $scheduleMap[Carbon::parse($s->date)->format('Y-m-d')] = $s;
    }
}

$period = new DatePeriod(
    $startDate->copy(),
    new DateInterval('P1D'),
    $endDate->copy()->addDay()
);
@endphp

@foreach($period as $date)

@php
$key = $date->format('Y-m-d');
$schedule = $scheduleMap[$key] ?? null;
$shift = $schedule->shift ?? null;

$scheduleIn = null;
$scheduleOut = null;

if ($shift && !empty($shift->start_at) && !empty($shift->end_at)) {
    try {
        $scheduleIn  = Carbon::parse($key.' '.$shift->start_at);
        $scheduleOut = Carbon::parse($key.' '.$shift->end_at);

        if ($scheduleOut->lte($scheduleIn)) {
            $scheduleOut->addDay();
        }
    } catch (\Throwable $e) {
        $scheduleIn = null;
        $scheduleOut = null;
    }
}
@endphp

<tr>
    <td>{{ $user->id ?? '-' }}</td>
    <td>{{ $user->name ?? '-' }}</td>
    <td>{{ $key }}</td>
    <td>{{ $shift->title ?? '-' }}</td>
    <td>{{ $scheduleIn ? $scheduleIn->format('H:i') : '-' }}</td>
    <td>{{ $scheduleOut ? $scheduleOut->format('H:i') : '-' }}</td>
</tr>

@endforeach
<tr>
    <td colspan="6" style="background-color:#000000; height:3px;"></td>
</tr>
@endforeach

</table>