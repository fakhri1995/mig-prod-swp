<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\AndroidService;
use App\Services\AttendanceService;

class AndroidController extends Controller
{
    /**
     * Create a new controller instance.
     *
     * @return void
    */

    public function __construct(AttendanceService $attendanceService)
    {
        $this->attendanceService = $attendanceService;
        $this->androidService = new AndroidService($attendanceService);
    }

    public function getMainAndroid(Request $request)
    {
        $response = $this->androidService->getMainAndroid($request);
        return response()->json($response, $response['status']);
    }
}