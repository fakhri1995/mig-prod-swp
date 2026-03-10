<?php

namespace App\Exports;

use App\User;
use App\AttendanceUser;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\WithTitle;
use Illuminate\Contracts\View\View;

class TimesheetExport implements FromView, WithTitle
{
    protected $attendances;
    protected $user;
    protected $from;
    protected $to;
    protected $sheetTitle;

    public function __construct($from, $to, $user_id)
    {
        $this->from = $from;
        $this->to = $to;

        $this->user = User::findOrFail($user_id);
        $this->sheetTitle = 'Timesheet - ' . $this->user->name;

        $this->attendances = AttendanceUser::with(['activities'])
            ->where('user_id', $user_id)
            ->whereBetween('check_in', [
                Carbon::parse($from)->startOfDay(),
                Carbon::parse($to)->endOfDay()
            ])
            ->orderBy('check_in', 'asc')
            ->get();
    }

    public function view(): View
    {
        return view('excel.timesheet', [
            'attendances' => $this->attendances,
            'user' => $this->user,
            'from' => $this->from,
            'to' => $this->to,
        ]);
    }

    public function title(): string
    {
        return $this->sheetTitle;
    }
}