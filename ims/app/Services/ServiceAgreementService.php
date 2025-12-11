<?php

namespace App\Services;
use App\ServiceStatus;
use App\ServiceType;
use App\ServiceCatalogue;
use App\ServiceAgreement;
use App\NotesServiceAgreement;
use App\ChargeCodeServiceAgreement;
use App\ServiceStatusHistory;
use App\PricingScheme;
use App\AttendanceCode;

use App\File;
use Exception;
use App\Services\LogService;
use App\Services\GlobalService;
use App\Services\FileService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ServiceAgreementService{
    public function __construct()
    {
        $this->globalService = new GlobalService;
    }

     public function getAllServiceStatus($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{


            $serviceStatusLists = ServiceStatus::get();
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $serviceStatusLists, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
        }

    }

    public function getAllPricingScheme($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{


            $pricingSchemeLists = PricingScheme::get();
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $pricingSchemeLists, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
        }

    }

     public function getAllServiceType($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{


            $serviceTypeLists = ServiceType::get();
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $serviceTypeLists, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
        }

    }

    /*===========================================================
    | CREATE SERVICE AGREEMENT
    ============================================================*/
    public function createServiceAgreement($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        $validate = $this->validateServiceAgreement($request);

        if(!$validate['success']) {
            return $validate;
        }

        // Validate service type
        if (!ServiceType::find($request->service_type_id)) {
            return ["success" => false, "message" => "Invalid service_type_id", "status" => 422];
        }

        DB::beginTransaction();
        try {
            // CREATE MAIN RECORD
            $agreement = ServiceAgreement::create([
                'client_id'        => $request->client_id,
                'service_type_id'  => $request->service_type_id,
                'service_name'     => $request->service_name,
                'service_description' => $request->service_description,
                'pic_name'         => $request->pic_name,
                'phone_number'     => $request->phone_number,
                'email'            => $request->email,
                'address_location' => $request->address_location,
                'pks_name'          => $request->pks_name,
                'pks_client_number' => $request->pks_client_number,

                // 🔥 Normalize all dates to Y-m-d
                'start_date'       => $this->normalizeDate($request->start_date),

                'end_date'         => $this->normalizeDate($request->end_date),

                'cut_off_date'     => $request->cut_off_date,

                'billable_date'    => $request->billable_date
            ]);

            /*--------------------------------------
            | INSERT STATUS HISTORY (status=1)
            --------------------------------------*/
            ServiceStatusHistory::create([
                'service_agreement_id' => $agreement->id,
                'service_status_id'    => 1,
                'changed_by'           => auth()->id(),
                'changed_at'           => date('Y-m-d H:i:s'),
            ]);

            /*--------------------------------------
            | INSERT CHARGE CODES
            --------------------------------------*/
            if (!empty($request->charge_codes)) {
                foreach ($request->charge_codes as $code) {
                    ChargeCodeServiceAgreement::create([
                        'service_agreement_id' => $agreement->id,
                        'charge_code_id'        => $code
                    ]);
                }
            }

            /*--------------------------------------
            | INSERT CATALOGUES
            --------------------------------------*/
            if (!empty($request->service_catalogues)) {
                foreach ($request->service_catalogues as $cat) {
                    ServiceCatalogue::create([
                        'service_agreement_id' => $agreement->id,
                        'catalogue_name'       => $cat['catalogue_name'],
                        'catalogue_description'          => $cat['description'] ?? null,
                        'price'                => $cat['price'] ?? 0,
                        'pricing_scheme_id'    => $cat['pricing_scheme_id'] ?? null,
                    ]);
                }
            }

            /*--------------------------------------
            | INSERT NOTES
            --------------------------------------*/
            if (!empty($request->notes)) {
                foreach ($request->notes as $note) {
                    NotesServiceAgreement::create([
                        'service_agreement_id' => $agreement->id,
                        'notes'                 => $note['notes'],
                        'created_by'           => auth()->id()
                    ]);
                }
            }

            $this->addFiles($agreement->id, $request->file('files'));
            DB::commit();

            return ["success" => true, "message" => "Service Agreement created", "data" => $agreement, "status" => 200];

        } catch (Exception $err) {
            DB::rollback();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    /*===========================================================
    | READ DETAILS
    ============================================================*/
    public function getServiceAgreementDetail($id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $agreement = ServiceAgreement::with([
                'companyclient',
                'servicetype',
                'servicecatalogue',
                'notesserviceagreement',
                'notesserviceagreement.agreementnoteuser',
                'chargecodes',
                'servicestatushistory.servicestatus',
                'servicestatushistory.changedBy',
                'pksfile',
                'latestStatus.servicestatus'
            ])->find($id);

            if (!$agreement) {
                return ["success" => false, "message" => "Not found", "status" => 404];
            }

            return ["success" => true, "message" => "Data found", "data" => $agreement, "status" => 200];

        } catch (Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    /*===========================================================
    | UPDATE SERVICE AGREEMENT
    ============================================================*/
    public function updateServiceAgreement($request, $id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        $validate = $this->validateServiceAgreement($request);

        if(!$validate['success']) {
            return $validate;
        }

        // Validate service type
        if (!ServiceType::find($request->service_type_id)) {
            return ["success" => false, "message" => "Invalid service_type_id", "status" => 422];
        }

        DB::beginTransaction();
        try {
            $agreement = ServiceAgreement::with([
                    'latestStatus.servicestatus:id,name' // fetch actual status name
                ])->find($id);
            if (!$agreement) {
                return ["success" => false, "message" => "Not found", "status" => 404];
            }

            $oldStatus = $agreement->latestStatus->servicestatus->id;

            // Cek apakah status berubah
            if ($oldStatus != $request->status) {
                // Make sure status exists
                if (!ServiceStatus::find($request->status)) {
                    DB::rollBack();
                    return ["success" => false, "message" => "Invalid status", "status" => 422];
                }

                ServiceStatusHistory::create([
                    'service_agreement_id' => $agreement->id,
                    'service_status_id'    => $request->status,
                    'changed_by'           => auth()->id(),
                    'changed_at'           => date('Y-m-d H:i:s'),
                ]);

            }


            // UPDATE MAIN FIELDS
            $agreement->update([
                'client_id'        => $request->client_id,
                'service_type_id'  => $request->service_type_id,
                'service_name'     => $request->service_name,
                'service_description' => $request->service_description,
                'start_date'       => $this->normalizeDate($request->start_date),
                'end_date'         => $this->normalizeDate($request->end_date),
                'pic_name'         => $request->pic_name,
                'phone_number'     => $request->phone_number,
                'email'            => $request->email,
                'address_location' => $request->address_location,
                'cut_off_date'     => $request->cut_off_date,
                'billable_date'    => $request->billable_date,
                'status'           => $request->status
            ]);


            /*--------------------------------------
            | UPDATE CHARGE CODES
            --------------------------------------*/
            ChargeCodeServiceAgreement::where('service_agreement_id', $id)->delete();
            if (!empty($request->charge_codes)) {
                foreach ($request->charge_codes as $code) {
                    ChargeCodeServiceAgreement::create([
                        'service_agreement_id' => $id,
                        'charge_code_id'        => $code
                    ]);
                }
            }

            /*--------------------------------------
            | UPDATE CATALOGUES
            --------------------------------------*/
            ServiceCatalogue::where('service_agreement_id', $id)->delete();
            if (!empty($request->service_catalogues)) {
                foreach ($request->service_catalogues as $cat) {
                    ServiceCatalogue::create([
                        'service_agreement_id' => $id,
                        'catalogue_name'       => $cat['catalogue_name'],
                        'catalogue_description'          => $cat['description'] ?? null,
                        'price'                => $cat['price'] ?? 0,
                        'pricing_scheme_id'    => $cat['pricing_scheme_id'] ?? null,

                    ]);
                }
            }

            $this->replaceFiles($agreement->id, $request->file('files'), $request->delete_file_ids ?? []);

            DB::commit();
            return ["success" => true, "message" => "Service Agreement updated", "data" => $agreement, "status" => 200];

        } catch (Exception $err) {
            DB::rollback();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }


    /*===========================================================
    | UPDATE STATUS ONLY
    ===========================================================*/
    public function updateStatusOnly($request, $id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        if (!ServiceStatus::find($request->status)) {
            return ["success" => false, "message" => "Invalid status", "status" => 422];
        }

        DB::beginTransaction();
        try {
            $agreement = ServiceAgreement::with([
                    'latestStatus.servicestatus:id,name' // fetch actual status name
                ])->find($id);
            if (!$agreement) {
                return ["success" => false, "message" => "Not found", "status" => 404];
            }

            $oldStatus = $agreement->latestStatus->servicestatus->id;

            // Cek apakah status berubah
            if ($oldStatus == $request->status) {
                return ["success" => false, "message" => "Status is the same, no change", "status" => 422];
            }

            // UPDATE STATUS
            $agreement->update([
                'status' => $request->status
            ]);

            // INSERT INTO HISTORY
            ServiceStatusHistory::create([
                'service_agreement_id' => $agreement->id,
                'service_status_id'    => $request->status,
                'changed_by'           => auth()->id(),
                'changed_at'           => date('Y-m-d H:i:s'),
            ]);

            DB::commit();

            return ["success" => true, "message" => "Status updated", "data" => $agreement, "status" => 200];

        } catch (Exception $err) {
            DB::rollBack();
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }


    /*===========================================================
    | DELETE SERVICE AGREEMENT
    ============================================================*/
    public function deleteServiceAgreement($id, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        DB::beginTransaction();
        try {
            $agreement = ServiceAgreement::find($id);
            if (!$agreement) return ["success" => false, "message" => "Not found", "status" => 404];

            // DELETE RELATED TABLES
            ChargeCodeServiceAgreement::where('service_agreement_id', $id)->delete();
            ServiceCatalogue::where('service_agreement_id', $id)->delete();
            NotesServiceAgreement::where('service_agreement_id', $id)->delete();
            ServiceStatusHistory::where('service_agreement_id', $id)->delete();

            // DELETE MAIN RECORD
            $agreement->delete();

            DB::commit();
            return ["success" => true, "message" => "Service Agreement deleted", "status" => 200];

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
                                ->where('fileable_type', ServiceAgreement::class)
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
                    ServiceAgreement::class,
                    'Service Agreement File',
                    'service-agreements',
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
                ServiceAgreement::class,
                'Service Agreement File',
                'service-agreements',
                true
            );
        }
    }

    private function validateServiceAgreement($request)
    {
        $serviceAgreementId = $request->id; // null jika create

        $validator = Validator::make($request->all(), [
            'client_id'         => 'required|exists:companies,id',
            'service_type_id'   => 'required|exists:service_type,id',

            'service_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('service_agreement')
                    ->where(function ($q) use ($request) {
                        return $q->where('client_id', $request->client_id);
                    })
                    ->ignore($serviceAgreementId),  // <-- penting untuk update
            ],

            'service_description' => 'required|string',
            'pic_name'          => 'required|string|max:255',
            'phone_number'      => 'required|string|max:50',

            'email'             => 'nullable|email',
            'address_location'  => 'nullable|string',

            'start_date'        => 'nullable|date',
            'end_date'          => 'nullable|date',
            'cut_off_date'      => 'nullable|integer',
            'billable_date'     => 'nullable|integer',

            'charge_codes'      => 'nullable|array',
            'charge_codes.*'    => 'integer|exists:attendance_codes,id',

            'service_catalogues' => 'required|array|min:1',
            'service_catalogues.*.catalogue_name' => 'required|string',
            'service_catalogues.*.description'    => 'nullable|string',
            'service_catalogues.*.price'          => 'required|numeric',
            'service_catalogues.*.pricing_scheme_id' => 'required|exists:pricing_scheme,id',

            'notes'              => 'nullable|array',
            'notes.*.notes'      => 'required_with:notes|string',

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

        return [
            'success' => true,
        ];
    }

    public function getAllServiceAgreements($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $rows = $request->get('rows', 10);
            $keyword = $request->get('keyword', null);
            $sort_by = $request->get('sort_by', null);
            $sort_type = $request->get('sort_type', null);

            $client_id = $request->get('client_id');
            $service_type_id = $request->get('service_type_id');
            $status_id = $request->get('status_id');

            if($rows > 100) $rows = 100;
            if($rows < 1) $rows = 10;

            $agreements = ServiceAgreement::select([
                    'id',
                    'client_id',
                    'service_name',
                    'service_description',
                    'service_type_id',
                    'start_date',
                    'end_date',
                ])
                ->with([
                    'companyclient:id,name',  // adjust field based on your table
                    'latestStatus:id,service_agreement_id,service_status_id,changed_at',
                    'servicetype:id,name',
                    'latestStatus.servicestatus:id,name', // fetch actual status name
                    'servicestatushistory.servicestatus',
                    'servicestatushistory.changedBy',
                ])
                ->when($keyword, function ($q) use ($keyword) {
                $q->where(function($query) use ($keyword) {
                    $query->where('service_name', 'like', "%$keyword%")
                        ->orWhere('service_description', 'like', "%$keyword%");
                });
            })
            ->when($client_id, function ($q) use ($client_id) {
                $q->where('client_id', $client_id);
            })
            ->when($service_type_id, function ($q) use ($service_type_id) {
                $q->where('service_type_id', $service_type_id);
            })
            ->when($sort_by && $sort_type, function($q) use ($sort_by, $sort_type) {
                $q->orderBy($sort_by, $sort_type);
            })
            // Filter status terbaru
            ->when($status_id, function ($q) use ($status_id) {
                $q->whereHas('latestStatus', function ($q2) use ($status_id) {
                    $q2->where('service_status_id', $status_id);
                });
            });
            $params = "?rows=$rows";
            if($keyword) $params = "$params&keyword=$keyword";
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";
            if ($client_id) $params .= "&client_id=$client_id";
            if ($service_type_id) $params .= "&service_type_id=$service_type_id";
            if ($status_id) $params .= "&status_id=$status_id";
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";

            $agreements = $agreements->paginate($rows);
            $agreements->withPath(env('APP_URL').'/getAllServiceAgreements'.$params);
                // ->orderBy('id', 'DESC')
                // ->get();

            return [
                "success" => true,
                "message" => "Data berhasil diambil",
                "data"    => $agreements,
                "status"  => 200
            ];

        } catch (Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function getAttendanceCodesByCompany($request)
    {
        $companyId = $request->get('company_id');

        $codes = AttendanceCode::where('company_id', $companyId)
                    ->get();

        return [
            'success' => true,
            'data' => $codes,
            'status' => 200
        ];
    }

    public function getStatusHistory($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $agreementId = $request->get('id');
            $rows        = $request->get('rows', 10);

            if (!$agreementId) {
                return ["success" => false, "message" => "service_agreement_id is required", "status" => 422];
            }

            if ($rows > 100) $rows = 100;
            if ($rows < 1) $rows = 10;

            $history = ServiceStatusHistory::with([
                    'servicestatus:id,name',
                    'changedBy:id,name' // adjust field based on user table
                ])
                ->where('service_agreement_id', $agreementId)
                ->orderBy('changed_at', 'DESC') // newest first
                ->paginate($rows);

            $history->withPath(env('APP_URL')."/getServiceStatusHistory?service_agreement_id=$agreementId&rows=$rows");

            return [
                "success" => true,
                "message" => "Status history retrieved",
                "data"    => $history,
                "status"  => 200
            ];

        } catch (Exception $err) {
            return ["success" => false, "message" => $err->getMessage(), "status" => 400];
        }
    }

    public function getAllServiceName($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{
            $client_id = $request->get('client_id');
            $serviceName = ServiceAgreement::where('client_id', $client_id)
                ->select('id', 'service_name as name')
                ->get();
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $serviceName, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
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


}
