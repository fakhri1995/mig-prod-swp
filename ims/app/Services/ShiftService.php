<?php

namespace App\Services;

use App\Shift;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ShiftService
{
    protected $globalService;

    public function __construct()
    {
        $this->globalService = new GlobalService;
    }

    public function getShifts($request, $route_name): array
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $keyword = $request->keyword;

        try {
            $shift = Shift::with('company')
                ->when($request->company_id, fn($q) =>
                    $q->where('company_id', $request->company_id)
                )
                ->when($keyword, function ($q) use ($keyword) {
                    $q->where('title', 'like', "%$keyword%");
                })
                ->paginate($request->rows ?? 10);

            return [
                "success" => true,
                "message" => "Data Berhasil Diambil",
                "data" => $shift,
                "status" => 200
            ];
        } catch (\Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function getShiftsDropdown($request, $route_name): array
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        try {
            $shift = Shift::select('id', 'title')
                // ->where('company_id', $request->company_id)
                ->where('status', 1)
                ->orderBy('title')
                ->get();

            return [
                "success" => true,
                "message" => "Data Berhasil Diambil",
                "data" => $shift,
                "status" => 200
            ];
        } catch (\Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function getShift($request, $route_name): array
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "id" => "required|numeric",
        ]);

        if ($validator->fails()) {
            return ["success" => false, "message" => $validator->errors()->all(), "status" => 400];
        }

        $shift = Shift::with('company')->find($request->id);

        if (!$shift) {
            return ["success" => false, "message" => "Data Shift tidak ditemukan", "status" => 404];
        }

        return [
            "success" => true,
            "message" => "Data Berhasil Diambil",
            "data" => $shift,
            "status" => 200
        ];
    }

    public function addShift($request, $route_name): array
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            'title'        => 'required',
            // 'company_id'   => 'required|exists:companies,id',
            'start_at'     => 'required|date_format:H:i',
            'end_at'       => 'required|date_format:H:i',
            'start_break'  => 'nullable|date_format:H:i',
            'end_break'    => 'nullable|date_format:H:i',
        ]);

        if ($validator->fails()) {
            return ["success" => false, "message" => $validator->errors()->all(), "status" => 400];
        }

        try {
            DB::transaction(function () use ($request) {
                Shift::create([
                    'title'        => $request->title,
                    // 'company_id'   => $request->company_id,
                    'start_at'     => $request->start_at . ':00',
                    'end_at'       => $request->end_at . ':00',
                    'start_break'  => $request->start_break ? $request->start_break . ':00' : null,
                    'end_break'    => $request->end_break ? $request->end_break . ':00' : null,
                    'status'       => 1,
                ]);
            });

            return ["success" => true, "message" => "Data Berhasil Ditambah", "status" => 200];
        } catch (\Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function updateShift($request, $route_name): array
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "id"           => "required|numeric",
            'title'        => 'required',
            // 'company_id'   => 'required|exists:companies,id',
            'start_at'     => 'required|date_format:H:i',
            'end_at'       => 'required|date_format:H:i',
            'start_break'  => 'nullable|date_format:H:i',
            'end_break'    => 'nullable|date_format:H:i',
        ]);

        if ($validator->fails()) {
            return ["success" => false, "message" => $validator->errors()->all(), "status" => 400];
        }

        $shift = Shift::find($request->id);

        if (!$shift) {
            return ["success" => false, "message" => "Data Shift tidak ditemukan", "status" => 404];
        }

        try {
            DB::transaction(function () use ($request, $shift) {
                $shift->update([
                    'title'        => $request->title,
                    // 'company_id'   => $request->company_id,
                    'start_at'     => $request->start_at . ':00',
                    'end_at'       => $request->end_at . ':00',
                    'start_break'  => $request->start_break ? $request->start_break . ':00' : null,
                    'end_break'    => $request->end_break ? $request->end_break . ':00' : null,
                ]);
            });

            return ["success" => true, "message" => "Data Berhasil Perbarui", "status" => 200];
        } catch (\Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    function updateShiftStatus($request, $route_name): array
    { 
        $access = $this->globalService->checkRoute($route_name); 
        if ($access["success"] === false) return $access; 
        $rules = [ 
            "id" => "numeric|required", 
            'status' => 'required|boolean', 
        ]; 
        $validator = Validator::make($request->all(), $rules); 
        if ($validator->fails()) { 
            $errors = $validator->errors()->all(); 
            return ["success" => false, "message" => $errors, "status" => 400]; 
        } 
        $data = Shift::query()->find($request->id); 
        if (!$data) { 
            return ["success" => false, "message" => "Data Shift tidak ditemukan", "status" => 404]; 
        } 
        
        try { 
            DB::beginTransaction(); 
            $data->status = $request->status; 
            $data->save(); 
            DB::commit(); 
            return ["success" => true, "message" => "Data Berhasil Diperbarui", "status" => 200]; 
        } catch (\Exception $err) { 
            DB::rollBack(); 
            return ["success" => false, "message" => $err, "status" => 400]; 
        }
    }
    public function deleteShift($request, $route_name): array
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $shift = Shift::find($request->id);

        if (!$shift) {
            return ["success" => false, "message" => "Data Shift tidak ditemukan", "status" => 404];
        }

        $shift->delete();

        return ["success" => true, "message" => "Data Berhasil Dihapus", "status" => 200];
    }
}
