<?php

namespace App\Exports;

use App\AttendanceUser;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\WithTitle;
use Illuminate\Contracts\View\View;
use App\Services\AttendanceService;

class AttendancesExport implements FromView, WithTitle
{

    public function __construct($from, $to, $multiple, $user_ids)
    {
        $current_timestamp = date("Y-m-d");
        $this->attendances = AttendanceService::baseStaticAttendanceQuery();

        if($multiple){
            $this->attendances = $this->attendances->whereIn('user_id', $user_ids);
        } else {
            $this->attendances = $this->attendances->where('user_id', auth()->user()->id);
        }
        $this->attendances = $this->attendances->whereBetween('check_in', [$from, $to])->get();

        foreach($this->attendances as $user_attendance){
            $user_attendance->geo_loc_check_in = json_decode($user_attendance->geo_loc_check_in);
            $user_attendance->geo_loc_check_out = json_decode($user_attendance->geo_loc_check_out);
        }

    }

    public function view(): View
    {
        return view('excel.attendances', [
            'attendances' => $this->attendances
        ]);
    }

    public function title(): string
    {
        return 'Attendances';
    }
}