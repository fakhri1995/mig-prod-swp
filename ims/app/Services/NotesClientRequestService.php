<?php

namespace App\Services;

use App\NotesClientRequest;
use Exception;
use App\Services\GlobalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class NotesClientRequestService
{

    protected $globalService;

    public function __construct()
    {
        $this->globalService = new GlobalService;
    }


    public function addNotesClientRequest(Request $request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "client_request_id" => "required|numeric|nullable",
            "notes" => "required",
        ]);

        if ($validator->fails()) {
            $errors = $validator->errors()->all();
            return ["success" => false, "message" => $errors, "status" => 400];
        }

        try {
            // DB::beginTransaction();
            // Resume Basic Information
            $noteservice = new NotesClientRequest();
            $noteservice->notes = $request->notes;
            $noteservice->client_request_id = $request->client_request_id;
            $noteservice->created_at = Date('Y-m-d H:i:s');
            $noteservice->updated_at = Date('Y-m-d H:i:s');
            $noteservice->created_by = auth()->user()->id;
            if (!$noteservice->save()) return ["success" => false, "message" => "Gagal Menambah Note Client Request", "status" => 400];
            // DB::commit();
            return ["success" => true, "message" => "Data Berhasil Ditambahkan", "id" => $noteservice->id, "status" => 200];
        } catch (Exception $err) {
            // DB::rollBack();
            return ["success" => false, "message" => $err, "status" => 400];
        }
    }

    public function getNotesByClientRequest($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $rows = $request->get('rows', 10);
            $keyword = $request->get('keyword', null);
            $sort_by = $request->get('sort_by', null);
            $sort_type = $request->get('sort_type', null);

            $client_request_id = $request->get('client_request_id');

            if($rows > 100) $rows = 100;
            if($rows < 1) $rows = 10;
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";

            $notes = NotesClientRequest::select([
                    'id',
                    'client_request_id',
                    'created_at',
                    'created_by',
                    'notes',
                ])
                ->with([
                    'clientrequestnoteuser:id,name',  // fetch actual status name
                ])->where('client_request_id', $client_request_id)->orderBy('created_at', 'DESC');
            $params = "?rows=$rows";
            if($keyword) $params = "$params&keyword=$keyword";
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";
            if ($client_request_id) $params .= "&client_request_id=$client_request_id";
            $notes = $notes->paginate($rows);
            $notes->withPath(env('APP_URL').'/getNotesByClientRequest'.$params);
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


