<?php

namespace App\Services;

use App\NotesServiceAgreement;
use Exception;
use App\Services\GlobalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class NotesServiceAgreementService
{

    protected $globalService;

    public function __construct()
    {
        $this->globalService = new GlobalService;
    }


    public function addNotesServiceAgreement(Request $request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "service_agreement_id" => "required|numeric|nullable",
            "notes" => "required",
        ]);

        if ($validator->fails()) {
            $errors = $validator->errors()->all();
            return ["success" => false, "message" => $errors, "status" => 400];
        }

        try {
            // DB::beginTransaction();
            // Resume Basic Information
            $noteservice = new NotesServiceAgreement();
            $noteservice->notes = $request->notes;
            $noteservice->service_agreement_id = $request->service_agreement_id;
            $noteservice->created_at = Date('Y-m-d H:i:s');
            $noteservice->updated_at = Date('Y-m-d H:i:s');
            $noteservice->created_by = auth()->user()->id;
            if (!$noteservice->save()) return ["success" => false, "message" => "Gagal Menambah Note Service", "status" => 400];
            // DB::commit();
            return ["success" => true, "message" => "Data Berhasil Ditambahkan", "id" => $noteservice->id, "status" => 200];
        } catch (Exception $err) {
            // DB::rollBack();
            return ["success" => false, "message" => $err, "status" => 400];
        }
    }

    public function getNotesByAgreement($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $rows = $request->get('rows', 10);
            $keyword = $request->get('keyword', null);
            $sort_by = $request->get('sort_by', null);
            $sort_type = $request->get('sort_type', null);

            $service_agreement_id = $request->get('service_agreement_id');

            if($rows > 100) $rows = 100;
            if($rows < 1) $rows = 10;
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";

            $notes = NotesServiceAgreement::select([
                    'id',
                    'service_agreement_id',
                    'created_at',
                    'created_by',
                    'notes',
                ])
                ->with([
                    'agreementnoteuser:id,name',  // fetch actual status name
                ])->where('service_agreement_id', $service_agreement_id)->orderBy('created_at', 'DESC');
            $params = "?rows=$rows";
            if($keyword) $params = "$params&keyword=$keyword";
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";
            if ($service_agreement_id) $params .= "&service_agreement_id=$service_agreement_id";
            $notes = $notes->paginate($rows);
            $notes->withPath(env('APP_URL').'/getNotesByAgreement'.$params);
                // ->orderBy('id', 'DESC')
                // ->get();

            return [
                "success" => true,
                "message" => "Data berhasil diambil",
                "data"    => $notes,
                "status"  => 200
            ];

        } catch (Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

}


