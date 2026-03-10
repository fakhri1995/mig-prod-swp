<table border="1" cellspacing="0" cellpadding="5">

    <colgroup>
        <col style="width:120px;">  {{-- Employee ID --}}
        <col style="width:180px;">  {{-- Full Name --}}
        <col style="width:110px;">  {{-- Date --}}
        <col style="width:150px;">  {{-- Shift --}}
        <col style="width:170px;">  {{-- Schedule In --}}
        <col style="width:170px;">  {{-- Schedule Out --}}
        <col style="width:200px;">  {{-- Check In --}}
        <col style="width:200px;">  {{-- Check Out --}}
        <col style="width:140px;"> {{-- Late In --}}
        <col style="width:140px;"> {{-- Early Out --}}
        <col style="width:170px;">  {{-- Schedule Working --}}
        <col style="width:170px;">  {{-- Actual Working --}}
        <col style="width:170px;">  {{-- Real Working --}}

    </colgroup>
@php
use Carbon\Carbon;

/*
|--------------------------------------------------------------------------
| SAFE DATE INIT
|--------------------------------------------------------------------------
*/

$startDate = isset($from)
    ? Carbon::parse($from)->startOfDay()
    : now()->startOfDay();

$endDate = isset($to)
    ? Carbon::parse($to)->startOfDay()
    : now()->startOfDay();

if ($startDate->gt($endDate)) {
    [$startDate, $endDate] = [$endDate, $startDate];
}

/*
|--------------------------------------------------------------------------
| SAFE DURATION FORMATTER
|--------------------------------------------------------------------------
*/

$formatDuration = function ($seconds) {
    if (!$seconds || $seconds < 0) return '00:00:00';

    $hours = floor($seconds / 3600);
    $minutes = floor(($seconds % 3600) / 60);
    $seconds = $seconds % 60;

    return sprintf('%02d:%02d', $hours, $minutes);
};
@endphp


<tr style="font-weight:bold; text-align:center; background:#f2f2f2;">
    <td>Employee ID</td>
    <td>Full Name</td>
    <td>Date</td>
    <td>Shift</td>
    <td>Schedule In</td>
    <td>Schedule Out</td>
    <td>Check In</td>
    <td>Check Out</td>
    <td>Late In</td>
    <td>Early Out</td>
    <td>Schedule Working Hour</td>
    <td>Actual Working Hour</td>
    <td>Real Working Hour</td>
</tr>


@foreach(($users ?? []) as $user)

@php
$totalScheduleSeconds = 0;
$totalActualSeconds   = 0;
$totalRealSeconds     = 0;
$totalLateSeconds  = 0;
$totalEarlySeconds = 0;

/*
|--------------------------------------------------------------------------
| BUILD LOOKUP MAPS
|--------------------------------------------------------------------------
*/

$scheduleMap = [];
foreach ($user->schedules ?? [] as $s) {
    if (!empty($s->date)) {
        $scheduleMap[Carbon::parse($s->date)->format('Y-m-d')] = $s;
    }
}

$attendanceMap = [];
foreach ($user->attendances ?? [] as $a) {
    if (!empty($a->check_in)) {
        $attendanceMap[Carbon::parse($a->check_in)->format('Y-m-d')] = $a;
    }
}

/*
|--------------------------------------------------------------------------
| CREATE NEW DATE PERIOD (IMPORTANT FIX)
|--------------------------------------------------------------------------
*/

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
$scheduleSeconds = 0;

if ($shift && !empty($shift->start_at) && !empty($shift->end_at)) {

    try {
        $scheduleIn  = Carbon::parse($key.' '.$shift->start_at);
        $scheduleOut = Carbon::parse($key.' '.$shift->end_at);

        if ($scheduleOut->lte($scheduleIn)) {
            $scheduleOut->addDay();
        }

        $scheduleSeconds = $scheduleOut->diffInSeconds($scheduleIn);
        $totalScheduleSeconds += $scheduleSeconds;

    } catch (\Throwable $e) {
        $scheduleSeconds = 0;
    }
}

/*
|--------------------------------------------------------------------------
| ATTENDANCE CALCULATION
|--------------------------------------------------------------------------
*/

$checkIn = null;
$checkOut = null;
$realSeconds = 0;
$actualSeconds = 0;

$attendance = $attendanceMap[$key] ?? null;

if ($attendance && !empty($attendance->check_in) && !empty($attendance->check_out)) {

    try {
        $checkIn  = Carbon::parse($attendance->check_in);
        $checkOut = Carbon::parse($attendance->check_out);

        if ($checkOut->lt($checkIn)) {
            $checkOut->addDay();
        }

        $realSeconds = $checkOut->diffInSeconds($checkIn);
        $totalRealSeconds += $realSeconds;

        $hours   = floor($realSeconds / 3600);
        $minutes = floor(($realSeconds % 3600) / 60);

        $actualSeconds = ($hours * 3600) + ($minutes * 60);
        $totalActualSeconds += $actualSeconds;

    } catch (\Throwable $e) {
        $realSeconds = 0;
        $actualSeconds = 0;
    }
}

/*
|--------------------------------------------------------------------------
| LATE IN & EARLY OUT
|--------------------------------------------------------------------------
*/

$lateSeconds = 0;
$earlySeconds = 0;

if ($scheduleIn && $scheduleOut && $checkIn && $checkOut) {

    // Late In
    if ($checkIn->gt($scheduleIn)) {
        $lateSeconds = $checkIn->diffInSeconds($scheduleIn);
        $totalLateSeconds += $lateSeconds;
    }

    // Early Out
    if ($checkOut->lt($scheduleOut)) {
        $earlySeconds = $scheduleOut->diffInSeconds($checkOut);
        $totalEarlySeconds += $earlySeconds;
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
    <td>{{ $checkIn ? $checkIn->format('Y-m-d H:i') : '-' }}</td>
    <td>{{ $checkOut ? $checkOut->format('Y-m-d H:i') : '-' }}</td>
    <td>{{ $formatDuration($lateSeconds) }}</td>
    <td>{{ $formatDuration($earlySeconds) }}</td>
    <td>{{ $formatDuration($scheduleSeconds) }}</td>
    <td>{{ $formatDuration($actualSeconds) }}</td>
    <td>{{ $formatDuration($realSeconds) }}</td>
</tr>

@endforeach


<tr>
    <td colspan="8" align="right" style="font-weight:bold; background-color:#e6e6e6;">
        TOTAL {{ $user->name ?? '' }}
    </td>
        <td style="font-weight:bold; background-color:#e6e6e6;">
        {{ $formatDuration($totalLateSeconds) }}
    </td>
    <td style="font-weight:bold; background-color:#e6e6e6;">
        {{ $formatDuration($totalEarlySeconds) }}
    </td>
    <td style="font-weight:bold; background-color:#e6e6e6;">{{ $formatDuration($totalScheduleSeconds) }}</td>
    <td style="font-weight:bold; background-color:#e6e6e6;">{{ $formatDuration($totalActualSeconds - ($totalActualSeconds % 3600)) }}</td>
    <td style="font-weight:bold; background-color:#e6e6e6;">{{ $formatDuration($totalRealSeconds) }}</td>
</tr>

<tr>
    <td colspan="13" style="background-color:#000000; height:5px;"></td>
</tr>

@endforeach

</table>