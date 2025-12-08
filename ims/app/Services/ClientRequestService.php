<?php

namespace App\Services;
use App\ServiceStatus;
use App\ServiceType;
use App\PriorityClientRequest;
use App\ServiceCatalogue;
use App\ServiceAgreement;
use App\ClientRequest;
use App\Company;
use App\NotesClientRequest;
use App\ChargeCodeServiceAgreement;
use App\ChargeCodeClientRequest;
use App\ClientRequestStatusHistory;
use App\ClientRequestStatus;
use App\PricingScheme;
use App\AttendanceCode;
use App\ActivityLogClientRequest;

use App\File;
use Exception;
use App\Services\LogService;
use App\Services\GlobalService;
use App\Services\FileService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ClientRequestService{
    public function __construct()
    {
        $this->globalService = new GlobalService;
    }

     public function getAllClientRequestStatus($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{


            $serviceStatusLists = ClientRequestStatus::get();
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $serviceStatusLists, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
        }

    }

    public function createClientRequest($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        $validate = $this->validateClientRequest($request);

        $companyClient = Company::find($request->client_id);

        if(!$validate['success']) {
            return $validate;
        }

        // Validate priority
        if (!PriorityClientRequest::find($request->priority_id)) {
            return ["success" => false, "message" => "Invalid priority_id", "status" => 422];
        }

        DB::beginTransaction();
        try {
            // CREATE MAIN RECORD
            $agreement = ClientRequest::create([
                'client_id'        => $request->client_id,
                'client_request_code' => $this->generateClientRequestCode($companyClient, $request->client_id),
                'service_agreement_id'  => $request->service_agreement_id,
                'service_catalogue_id'     => $request->service_catalogue_id,
                'priority_id'     => $request->priority_id,
                'quantity' => $request->quantity,
                'quantity_fulfilled' => $request->quantity_fulfilled ?? 0,
                'pic_name'         => $request->pic_name,
                'internal_pic_id'         => $request->internal_pic_id,
                'requirement_details' => $request->requirement_details,
                'phone_number'     => $request->phone_number,
                'email'            => $request->email,
                'created_by'      => auth()->id(),
                'updated_by'      => auth()->id(),


                // 🔥 Normalize all dates to Y-m-d
                'request_date'       => $request->request_date
                                        ? Carbon::parse($request->request_date)->format('Y-m-d')
                                        : null,

                'deadline_date'         => $request->deadline_date
                                        ? Carbon::parse($request->deadline_date)->format('Y-m-d')
                                        : null,
            ]);

            /*--------------------------------------
            | INSERT STATUS HISTORY (status=1)
            --------------------------------------*/
            ClientRequestStatusHistory::create([
                'client_request_id' => $agreement->id,
                'client_request_status_id'    => 1,
                'changed_by'           => auth()->id(),
                'changed_at'           => date('Y-m-d H:i:s'),
            ]);

            /*--------------------------------------
            | INSERT CHARGE CODES
            --------------------------------------*/
            if (!empty($request->charge_codes)) {
                foreach ($request->charge_codes as $code) {
                    ChargeCodeClientRequest::create([
                        'client_request_id' => $agreement->id,
                        'charge_code_id'        => $code
                    ]);
                }
            }


            $this->addFiles($agreement->id, $request->file('files'));



            DB::commit();
            $clientRequestCreated = $this->getCompleteClientRequest($agreement->id);


            $this->logClientRequestAction($clientRequestCreated, 'create', null);

            return ["success" => true, "message" => "Client Request created", "data" => $agreement, "status" => 200];

        } catch (Exception $err) {
            DB::rollback();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }


    private function replaceFiles($agreementId, $files, $deleteFileIds = [])
    {
        $fileService = new FileService;

        /*---------------------------------------------------------
        | STEP 1 — DELETE FILES using FileService->deleteFile($id)
        ---------------------------------------------------------*/
        if (!empty($deleteFileIds) && is_array($deleteFileIds)) {

            // Only delete files that belong to this agreement
            $filesToDelete = File::where('fileable_id', $agreementId)
                                ->where('fileable_type', ClientRequest::class)
                                ->whereIn('id', $deleteFileIds)
                                ->get();

            foreach ($filesToDelete as $file) {
                $fileService->deleteFile($file->id);
            }
        }

        /*---------------------------------------------------------
        | STEP 2 — ADD NEW FILES
        ---------------------------------------------------------*/
        if (!empty($files) && is_array($files)) {

            foreach ($files as $file) {
                $fileService->addFile(
                    $agreementId,
                    $file,
                    ClientRequest::class,
                    'Client Request File',
                    'client-requests',
                    true
                );
            }
        }
    }



    private function addFiles($agreementId, $files)
    {
        $fileService = new FileService;
        if (empty($files) || !is_array($files)) {
            return; // nothing to upload
        }

        // Add new files
        foreach ($files as $file) {
            $fileService->addFile(
                $agreementId,
                $file,
                ClientRequest::class,
                'Client Request File',
                'client-requests',
                true
            );
        }
    }

    private function validateClientRequest($request)
    {
        $validator = Validator::make($request->all(), [
            'client_id'         => 'required|exists:companies,id',
            'priority_id'   => 'required|exists:client_request_priority,id',
            'service_agreement_id' => 'required|exists:service_agreement,id',
            'service_catalogue_id'      => 'required|exists:service_catalogue,id',
            'internal_pic_id'     => 'required|exists:users,id',
            'quantity' => 'required|numeric',
            'pic_name'          => 'required|string|max:255',
            'phone_number'      => 'required|string|max:50',

            // Optional
            'email'             => 'nullable|email',

            // Dates
            'request_date'        => 'nullable|date',
            'deadline_date'          => 'nullable|date',
            'requirement_details'  => 'required|string',

            // Charge codes
            'charge_codes'      => 'nullable|array',
            'charge_codes.*'    => 'integer|exists:attendance_codes,id',

            // Notes
            'notes'              => 'nullable|array',
            'notes.*.notes'      => 'required_with:notes|string',

            // Files
            'files'              => 'nullable|array',
            'files.*'            => 'nullable|file|max:5120',
        ]);

        if ($validator->fails()) {
            return [
                'success' => false,
                'errors'  => $validator->errors(),
                'status'  => 422
            ];
        }

        // return null if success
        return [
                'success' => true,
            ];
    }


    public function getClientRequestList($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $rows      = $request->get('rows', 10);
            $keyword   = $request->get('keyword');
            $sort_by   = $request->get('sort_by');
            $sort_type = $request->get('sort_type');

            $client_id           = $request->get('client_id');
            $service_agreement_id = $request->get('service_agreement_id');
            $catalogue_id         = $request->get('service_catalogue_id');
            $priority_id          = $request->get('priority_id');
            $status_id            = $request->get('status_id');

            if ($rows > 100) $rows = 100;
            if ($rows < 1)   $rows = 10;

            $requests = ClientRequest::select([
                    'id',
                    'client_id',
                    'service_agreement_id',
                    'service_catalogue_id',
                    'quantity',
                    'quantity_fulfilled',
                    'priority_id',
                    'internal_pic_id',
                    'pic_name',
                    'phone_number',
                    'email',
                    'requirement_details',
                    'request_date',
                    'deadline_date',
                    'client_request_code',
                    'created_at',
                    'updated_at',
                    'created_by',
                    'updated_by'
                ])

                ->with([
                    'companyclientrequest:id,name',  // Nama Klien
                    'serviceAgreement:id,service_name',  // Nama Service Agreement
                    'serviceCatalogue:id,catalogue_name', // Nama Katalog
                    'clientrequestpriority:id,name', // Level Prioritas

                    // Status Terbaru + Nama Status
                    'latestStatus:id,client_request_id,client_request_status_id,changed_at',
                    'latestStatus.clientrequeststatus:id,name',
                    //internal pic name
                    'internalPIC:id,name',
                    // Created by + Updated by (user)
                    'createdByUser:id,name',
                    'updatedByUser:id,name'
                ])

                ->when($keyword, function ($q) use ($keyword) {
                    $q->where(function ($x) use ($keyword) {
                        $x->where('requirement_details', 'like', "%$keyword%")
                        ->orWhere('pic_name', 'like', "%$keyword%")
                        ->orWhere('phone_number', 'like', "%$keyword%");
                    });
                })

                ->when($client_id, fn($q) => $q->where('client_id', $client_id))
                ->when($service_agreement_id, fn($q) => $q->where('service_agreement_id', $service_agreement_id))
                ->when($catalogue_id, fn($q) => $q->where('service_catalogue_id', $catalogue_id))
                ->when($priority_id, fn($q) => $q->where('priority_id', $priority_id))

                // Filter by latest Status
                ->when($status_id, function ($q) use ($status_id) {
                    $q->whereHas('latestStatus', function ($q2) use ($status_id) {
                        $q2->where('client_request_status_id', $status_id);
                    });
                })

                ->when($sort_by && $sort_type, fn($q) => $q->orderBy($sort_by, $sort_type));

            /** Build pagination URL */
            $params = http_build_query([
                'rows' => $rows,
                'keyword' => $keyword,
                'sort_by' => $sort_by,
                'sort_type' => $sort_type,
                'client_id' => $client_id,
                'service_agreement_id' => $service_agreement_id,
                'service_catalogue_id' => $catalogue_id,
                'priority_id' => $priority_id,
                'status_id' => $status_id,
            ]);

            $requests = $requests->paginate($rows);
            $requests->withPath(env('APP_URL') . '/getAllClientRequests?' . $params);

            return [
                "success" => true,
                "message" => "Data berhasil diambil",
                "data" => $requests,
                "status" => 200
            ];

        } catch (Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function getClientRequestDetail($id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $agreement = $this->getCompleteClientRequest($id);

            if (!$agreement) {
                return ["success" => false, "message" => "Not found", "status" => 404];
            }

            return ["success" => true, "message" => "Data found", "data" => $agreement, "status" => 200];

        } catch (Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function updateClientRequest($request, $id, $route_name)
    {

        $originalClientRequest = $this->getCompleteClientRequest($id);
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        // -----------------------
        // VALIDATION
        // -----------------------
        $validator = Validator::make($request->all(), [
            'quantity_fulfilled'  => 'required|numeric|min:0',
            'priority_id'         => 'required|exists:client_request_priority,id',
            'status_id'           => 'required|exists:client_request_status,id',
            'requirement_details' => 'required|string',
        ]);

        if ($validator->fails()) {
            return [
                'success' => false,
                'errors' => $validator->errors(),
                'status' => 422
            ];
        }

        DB::beginTransaction();
        try {

            $clientRequest = ClientRequest::with([
                'latestStatus.clientrequeststatus',
            ])->find($id);

            if (!$clientRequest) {
                return ["success" => false, "message" => "Client Request not found", "status" => 404];
            }

            // -----------------------
            // UPDATE MAIN TABLE
            // -----------------------
            $clientRequest->update([
                'quantity_fulfilled'  => $request->quantity_fulfilled,
                'priority_id'         => $request->priority_id,
                'requirement_details' => $request->requirement_details,
                'updated_by'          => auth()->id(),
            ]);

            // -----------------------
            // INSERT NEW STATUS HISTORY
            // -----------------------
            if($request->status_id != $clientRequest->latestStatus->client_request_status_id) {
                ClientRequestStatusHistory::create([
                    'client_request_id'       => $clientRequest->id,
                    'client_request_status_id' => $request->status_id,
                    'changed_by'              => auth()->id(),
                    'changed_at'              => date('Y-m-d H:i:s'),
                ]);
            }

            DB::commit();

            $updatedClientRequest = $this->getCompleteClientRequest($id);
            $this->logClientRequestAction($originalClientRequest, 'update', $updatedClientRequest);

            $agreement = ClientRequest::with([
                'companyclientrequest',
                'serviceAgreement',
                'serviceCatalogue',
                'clientrequestpriority',
                'notesclientrequest',
                'clientrequeststatushistory.clientrequeststatus',
                'latestStatus.clientrequeststatus',
                'chargecodesclientrequest',
                'clientrequestfile',
            ])->find($id);

            return [
                "success" => true,
                "message" => "Client Request updated successfully",
                "data" => $agreement,
                "status" => 200
            ];

        } catch (Exception $err) {
            DB::rollback();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }
    public function updateAllClientRequest($request, $id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        $validate = $this->validateClientRequest($request);

        if(!$validate['success']) {
            return $validate;
        }

        // Validate service type
         if (!PriorityClientRequest::find($request->priority_id)) {
            return ["success" => false, "message" => "Invalid priority_id", "status" => 422];
        }

        DB::beginTransaction();
        try {
            $clientrequest = ClientRequest::with([
                    'latestStatus.clientrequeststatus:id,name' // fetch actual status name
                ])->find($id);
            if (!$clientrequest) {
                return ["success" => false, "message" => "Not found", "status" => 404];
            }

            $oldClientRequest = $this->getCompleteClientRequest($id);

            $oldStatus = $clientrequest->latestStatus->clientrequeststatus->id;

            // Cek apakah status berubah
            if ($oldStatus != $request->status) {
                // Make sure status exists
                if (!ClientRequestStatus::find($request->status)) {
                    DB::rollBack();
                    return ["success" => false, "message" => "Invalid status", "status" => 422];
                }

                ClientRequestStatusHistory::create([
                    'client_request_id' => $clientrequest->id,
                    'client_request_status_id'    => $request->status,
                    'changed_by'           => auth()->id(),
                    'changed_at'           => date('Y-m-d H:i:s'),
                ]);

            }


            // UPDATE MAIN FIELDS
            $clientrequest->update([
                'client_id'        => $request->client_id,
                'service_agreement_id'  => $request->service_agreement_id,
                'service_catalogue_id'     => $request->service_catalogue_id,
                'priority_id'     => $request->priority_id,
                'quantity' => $request->quantity,
                'quantity_fulfilled' => $request->quantity_fulfilled ?? 0,
                'pic_name'         => $request->pic_name,
                'internal_pic_id'         => $request->internal_pic_id,
                'requirement_details' => $request->requirement_details,
                'phone_number'     => $request->phone_number,
                'email'            => $request->email,
                // 'created_by'      => auth()->id(),
                'updated_by'      => auth()->id(),


                // 🔥 Normalize all dates to Y-m-d
                'request_date'       => $request->request_date
                                        ? Carbon::parse($request->request_date)->format('Y-m-d')
                                        : null,

                'deadline_date'         => $request->deadline_date
                                        ? Carbon::parse($request->deadline_date)->format('Y-m-d')
                                        : null,
            ]);


            /*--------------------------------------
            | UPDATE CHARGE CODES
            --------------------------------------*/
            ChargeCodeClientRequest::where('client_request_id', $id)->delete();
            if (!empty($request->charge_codes)) {
                foreach ($request->charge_codes as $code) {
                    ChargeCodeClientRequest::create([
                        'client_request_id' => $id,
                        'charge_code_id'        => $code
                    ]);
                }
            }

            $this->replaceFiles($clientrequest->id, $request->file('files'), $request->delete_file_ids ?? []);


            DB::commit();

            $newClientRequest = $this->getCompleteClientRequest($id);
            $this->logClientRequestAction($oldClientRequest, 'update', $newClientRequest);

            return ["success" => true, "message" => "Client Request updated", "data" => $clientrequest, "status" => 200];

        } catch (Exception $err) {
            DB::rollback();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function getAllActivityLog($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {

            // ---- PARAMETERS ----
            $rows      = $request->get('rows', 10);
            $type      = $request->get('type');      // FILTER BY type
            $keyword   = $request->get('keyword');   // OPTIONAL search on properties
            $sort_by   = $request->get('sort_by') ? $request->get('sort_by') : 'created_at';
            $sort_type = $request->get('sort_type') ? $request->get('sort_type') : 'desc';

            if ($rows > 100) $rows = 100;
            if ($rows < 1)   $rows = 10;

            $logs = ActivityLogClientRequest::with([
                    'causer:id,name',     // who changed
                    'subject:id,pic_name' // which client request
                ])
                ->when($type, function ($q) use ($type) {
                    $q->where('type', $type);   // filter type
                })
                ->when($keyword, function ($q) use ($keyword) {
                    $q->where(function ($x) use ($keyword) {
                        $x->where('previous_value', 'like', "%$keyword%")
                        ->orWhere('current_value', 'like', "%$keyword%")
                        ->orWhere('log_type', 'like', "%$keyword%");
                    });
                })
                ->orderBy($sort_by, $sort_type)
                ->paginate($rows);

            return [
                "success" => true,
                "message" => "Activity Log fetched",
                "data" => $logs,
                "status" => 200
            ];

        } catch (\Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    private function getCompleteClientRequest($id) {
        return ClientRequest::with([
                'companyclientrequest',
                'serviceAgreement',
                'serviceCatalogue',
                'clientrequestpriority',
                'notesclientrequest',
                'latestStatus:id,client_request_id,client_request_status_id,changed_at',
                'latestStatus.clientrequeststatus:id,name',
                'clientrequeststatushistory.clientrequeststatus',
                'clientrequeststatushistory.clientrequestchangedBy',
                'chargecodesclientrequest',
                'clientrequestfile',
                'internalPIC:id,name',
            ])->find($id);
    }

    public function deleteClientRequest($id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        DB::beginTransaction();
        try {
            $clientRequestLog = $this->getCompleteClientRequest($id);
            $clientrequest = ClientRequest::find($id);
            if (!$clientrequest) return ["success" => false, "message" => "Not found", "status" => 404];

            // DELETE RELATED TABLES
            ChargeCodeClientRequest::where('client_request_id', $id)->delete();
            NotesClientRequest::where('client_request_id', $id)->delete();
            ClientRequestStatusHistory::where('client_request_id', $id)->delete();

            // DELETE MAIN RECORD
            $clientrequest->delete();

            $this->logClientRequestAction( $clientRequestLog, 'delete', null);


            DB::commit();
            return ["success" => true, "message" => "Client Request success deleted", "status" => 200];

        } catch (Exception $err) {
            DB::rollback();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

     private function normalizeDate($value)
    {
        // Empty, null, or "0000-00-00"
        if (empty($value) || $value === "0000-00-00") {
            return null;
        }

        try {
            return Carbon::parse($value)->format('Y-m-d H:i:s');
        } catch (\Exception $e) {
            return null;
        }
    }

    private function logClientRequestAction($clientRequest, $action = 'update', $changes)
    {

        $old = $clientRequest->toArray();
        $new = $changes ? $changes->toArray() : [];
        \Log::info('Client Request Old:', $old);
        \Log::info('Client Request New:', $new);

        if ($action !== 'update') {
            ActivityLogClientRequest::create([
                'log_type'      => $action,
                'type'          => null,
                'previous_value'=> null,
                'current_value' => null,
                'properties'    => $old,
                'subject_id'    => $clientRequest['id'],
                'causer_id'     => auth()->id(),
            ]);
            return;
        }

        $diff = $this->deepDiff($old, $new);
        \Log::info('Client Request Diff:', $diff);
        if (empty($diff)) return;

        // SPECIAL KEYS
        $specialKeys = [
            "latest_status.clientrequeststatus.name" => "STATUS_CHANGED",
            "quantity_fulfilled"                    => "QUANTITY_FULFILLED_CHANGED",
            "clientrequestpriority.name"            => "PRIORITY_CHANGED"
        ];

        $generalDiff = [];

        foreach ($diff as $key => $change) {
            if (array_key_exists($key, $specialKeys)) {

                ActivityLogClientRequest::create([
                    'log_type'      => 'update',
                    'type'          => $specialKeys[$key],
                    'previous_value'=> $change['old'],
                    'current_value' => $change['new'],
                    'properties'    => null,
                    'subject_id'    => $clientRequest['id'],
                    'causer_id'     => auth()->id(),
                ]);

            } else {
                $generalDiff[$key] = $change;
            }
        }

        // If other changes exist → log them together
        if (!empty($generalDiff)) {
            ActivityLogClientRequest::create([
                'log_type'      => 'update',
                'type'          => 'GENERAL_UPDATE',
                'previous_value'=> null,
                'current_value' => null,
                'properties'    => $generalDiff,
                'subject_id'    => $clientRequest['id'],
                'causer_id'     => auth()->id(),
            ]);
        }
    }


    // =====================================================
    // HELPERS
    // =====================================================
    private function deepDiff($old, $new, $prefix = '')
    {

        // Both must be arrays to compare
        if (!is_array($old) || !is_array($new)) {
            return ($old === $new) ? [] : [
                $prefix => ['old' => $old, 'new' => $new]
            ];
        }

        $diff = [];

        foreach ($new as $key => $newVal) {

            if (!array_key_exists($key, $old)) {
                $fullKey = $prefix === '' ? $key : "$prefix.$key";
                $diff[$fullKey] = ['old' => null, 'new' => $newVal];
                continue;
            }

            $oldVal = $old[$key];
            $fullKey = $prefix === '' ? $key : "$prefix.$key";

            // Normalize nested objects
            if (is_object($oldVal)) $oldVal = (array) $oldVal;
            if (is_object($newVal)) $newVal = (array) $newVal;

            // ================================
            // CASE 1: Both values are arrays
            // ================================
            if (is_array($oldVal) && is_array($newVal)) {

                // 🚩 SEQUENTIAL ARRAY (lowest-level list)
                if ($this->isSequentialArray($oldVal) && $this->isSequentialArray($newVal)) {

                    $oldStr = json_encode($oldVal);
                    $newStr = json_encode($newVal);

                    if ($oldStr !== $newStr) {
                        $diff[$fullKey] = [
                            'old' => $oldVal,
                            'new' => $newVal
                        ];
                    }

                    continue;
                }

                // 🚩 ASSOCIATIVE ARRAY → go deeper
                if ($this->isAssocArray($oldVal) && $this->isAssocArray($newVal)) {

                    $nested = $this->deepDiff($oldVal, $newVal, $fullKey);

                    if (!empty($nested)) {
                        foreach ($nested as $nkey => $nval) {
                            $diff[$nkey] = $nval;
                        }
                    }

                    continue;
                }

                // 🚩 Mixed type array structures (rare)
                // treat as changed
                if (json_encode($oldVal) !== json_encode($newVal)) {
                    $diff[$fullKey] = [
                        'old' => $oldVal,
                        'new' => $newVal
                    ];
                }

                continue;
            }

            // ================================
            // CASE 2: Scalar values
            // ================================
            if ($oldVal !== $newVal) {
                $diff[$fullKey] = [
                    'old' => $oldVal,
                    'new' => $newVal
                ];
            }
        }

        return $diff;
    }

    private function isAssocArray(array $arr): bool
    {
        return !$this->isSequentialArray($arr);
    }

    function isSequentialArray($array)
    {
        if (is_object($array)) {
            $array = (array) $array;
        }
        if (!is_array($array)) return false;
        return array_keys($array) === range(0, count($array) - 1);
    }

    public function generateClientRequestCode($company, $clientId)
    {
        // 1. Use singkatan unless "-"
        $prefix = $company->singkatan && $company->singkatan !== '-'
                    ? $company->singkatan
                    : $company->name;

        // 2. Uppercase + remove spaces
        $prefix = strtoupper(str_replace(' ', '', $prefix));

        // 3. Start with current count + 1
        $sequenceNumber = ClientRequest::where('client_id', $clientId)->count() + 1;

        // 4. Ensure sequence is unique
        do {
            $sequence = str_pad($sequenceNumber, 3, '0', STR_PAD_LEFT);
            $candidateCode = $prefix . $sequence;

            $exists = ClientRequest::where('client_request_code', $candidateCode)->exists();

            if ($exists) {
                $sequenceNumber++;
            }

        } while ($exists);

        return $candidateCode;
    }

     public function getAllClientRequest($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{
            $client_id = $request->get('client_id');
            $clientRequestName = ClientRequest::with([
        'serviceAgreement:id,service_name',
        'serviceCatalogue:id,catalogue_name'
    ])
    ->where('client_id', $client_id)
    ->select('id', 'client_request_code as name', 'service_agreement_id', 'service_catalogue_id')
    ->get()
    ->map(function ($item) {
        return [
            'id' => $item->id,
            'name' => $item->name,
            'service_name' => $item->serviceAgreement->service_name,
            'catalogue_name' => $item->serviceCatalogue->catalogue_name,
        ];
    });
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $clientRequestName, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
        }

    }


    

    


}
