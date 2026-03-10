<?php

namespace App\Exports;

use App\AttendanceUser;
use App\User;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\WithTitle;
use Illuminate\Contracts\View\View;

class TimesheetMergedExport implements FromView, WithTitle
{
    protected $user_ids;
    protected $from;
    protected $to;
    protected $users;

    public function __construct($from, $to, $user_ids)
    {
        $this->from = $from;
        $this->to = $to;
        $this->user_ids = $user_ids;


    }


    public function view(): View
    {
        $this->users = User::with([
            'schedules' => function ($q) {
                $q->whereBetween('date', [$this->from, $this->to])
                ->with('shift');
            },
            'attendances' => function ($q) {
                $q->whereBetween('check_in', [
                    \Carbon\Carbon::parse($this->from)->subDay(),
                    \Carbon\Carbon::parse($this->to)->addDay()
                ]);
            }
        ])
        ->whereIn('id', $this->user_ids)
        ->get();
        return view('excel.timesheet_all', [
            'users' => $this->users,
            'from' => $this->from,
            'to' => $this->to,
        ]);
    }

    public function title(): string
    {
        return 'Timesheet - All Users';
    }
}
