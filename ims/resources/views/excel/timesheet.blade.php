<table border="1" cellspacing="0" cellpadding="5">
@php
    use Carbon\Carbon;

    $start = Carbon::parse($from);
    $end = Carbon::parse($to);

    $attendanceMap = [];
    foreach ($attendances as $a) {
        if (!empty($a->check_in)) {
            $dateKey = Carbon::parse($a->check_in)->format('Y-m-d');
            $attendanceMap[$dateKey] = $a;
        }
    }
@endphp

<!-- TITLE -->
<tr>
    <td colspan="6" style="text-align:center; font-weight:bold; font-size:16px;">
        TIMESHEET : {{ $start->format('j F Y') }} - {{ $end->format('j F Y') }}
    </td>
</tr>

<tr>
    <td colspan="6" style="text-align:center;">
        <strong>Position:</strong> {{ $user->position ?? '-' }}
    </td>
</tr>

<tr>
    <td style="width:120px;"><strong>Name:</strong></td>
    <td colspan="5">{{ $user->name ?? '-' }}</td>
</tr>

<tr style="font-weight:bold; text-align:center;">
    <td style="width:120px;">Date</td>
    <td style="width:80px;">From</td>
    <td style="width:80px;">To</td>
    <td style="width:100px;">Hours</td>
    <td style="width:90px;">WFH / WFO</td>
    <td style="width:300px;">Desc</td>
</tr>

@for($date = $start->copy(); $date->lte($end); $date->addDay())
    @php
        $key = $date->format('Y-m-d');
        $attendance = $attendanceMap[$key] ?? null;

        $fromTime = '';
        $toTime = '';
        $hours = '';
        $wfh = '';
        $activitiesText = '';

        if ($attendance) {

            $checkIn = !empty($attendance->check_in)
                ? Carbon::parse($attendance->check_in)
                : null;

            $checkOut = !empty($attendance->check_out)
                ? Carbon::parse($attendance->check_out)
                : null;

            if ($checkIn) {
                $fromTime = $checkIn->format('H:i');
            }

            if ($checkOut) {
                $toTime = $checkOut->format('H:i');
                $hours = $checkIn
                    ? $checkOut->diff($checkIn)->format('%H:%I:%S')
                    : '';
            }

            $wfh = isset($attendance->is_wfo)
                ? ($attendance->is_wfo ? 'WFO' : 'WFH')
                : '';

            /*
            |--------------------------------------------------------------------------
            | SAFE ACTIVITY LOOP
            |--------------------------------------------------------------------------
            */

            if (!empty($attendance->activities)) {

                foreach ($attendance->activities as $activity) {

                    if (
                        !empty($activity->updated_at) &&
                        is_array($activity->details)
                    ) {

                        $activityDate = Carbon::parse($activity->updated_at)
                            ->format('Y-m-d');

                        if ($activityDate === $key) {

                            foreach ($activity->details as $detail) {
                                if (isset($detail['value'])) {
                                    $activitiesText .= $detail['value'] . "\n";
                                }
                            }

                        }
                    }
                }
            }
        }
    @endphp

    <tr>
        <td style="text-align:center;">
            {{ $date->format('j-M-Y') }}
        </td>
        <td style="text-align:center; mso-number-format:'hh:mm';">
            {{ $fromTime }}
        </td>
        <td style="text-align:center; mso-number-format:'hh:mm';">
            {{ $toTime }}
        </td>
        <td style="text-align:center; mso-number-format:'hh:mm:ss';">
            {{ $hours }}
        </td>
        <td style="text-align:center;">
            {{ $wfh }}
        </td>
        <td style="width:300px;">
            {!! nl2br(e(trim($activitiesText))) !!}
        </td>
    </tr>

@endfor
</table>