<?php

namespace App\Exports;

use App\AttendanceUser;
use App\User;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\WithTitle;
use Illuminate\Contracts\View\View;

class SchedulesMergedExport implements FromView, WithTitle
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
            }
        ])
        ->when(!empty($this->user_ids), function ($q) {
            $q->whereIn('id', $this->user_ids);
        })
        ->get();

        return view('excel.schedule_all', [
            'users' => $this->users,
            'from' => $this->from,
            'to' => $this->to,
        ]);
    }

    public function title(): string
    {
        return 'Schedule - All Users';
    }
}
