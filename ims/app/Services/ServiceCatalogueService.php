<?php

namespace App\Services;

use App\ServiceCatalogue;
use Exception;
use App\Services\GlobalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ServiceCatalogueService
{

    protected $globalService;

    public function __construct()
    {
        $this->globalService = new GlobalService;
    }


    public function addServiceCatalogue(Request $request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "service_agreement_id" => "required|numeric|nullable",
            "catalogue_name" => "required",
            "catalogue_description" => "required",
            "price" => "required",
            "pricing_scheme_id" => "required|numeric|nullable",
        ]);

        if ($validator->fails()) {
            $errors = $validator->errors()->all();
            return ["success" => false, "message" => $errors, "status" => 400];
        }

        try {
            // DB::beginTransaction();
            // Resume Basic Information
            $catalogue = new ServiceCatalogue();
            $catalogue->catalogue_name = $request->catalogue_name;
            $catalogue->service_agreement_id = $request->service_agreement_id;
            $catalogue->catalogue_description = $request->catalogue_description;
            $catalogue->price = $request->price;
            $catalogue->pricing_scheme_id = $request->pricing_scheme_id;
            $catalogue->created_at = Date('Y-m-d H:i:s');
            $catalogue->updated_at = Date('Y-m-d H:i:s');
             $catalogue->status = "Active";
            // $resume->created_by = auth()->user()->id;
            if (!$catalogue->save()) return ["success" => false, "message" => "Gagal Menambah Service Catalogue", "status" => 400];
            // DB::commit();
            return ["success" => true, "message" => "Data Berhasil Ditambahkan", "id" => $catalogue->id, "status" => 200];
        } catch (Exception $err) {
            // DB::rollBack();
            return ["success" => false, "message" => $err, "status" => 400];
        }
    }


    public function updateServiceCatalogue(Request $request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "id" => "required|exists:App\ServiceCatalogue,id",
            "service_agreement_id" => "required|numeric|nullable",
            "catalogue_name" => "required",
            "catalogue_description" => "required",
            "price" => "required",
            "pricing_scheme_id" => "required|numeric|nullable",
        ]);


        if ($validator->fails()) {
            $errors = $validator->errors()->all();
            return ["success" => false, "message" => $errors, "status" => 400];
        }

        $service_catalogue_id = $request->id;
        $catalogue = ServiceCatalogue::find($service_catalogue_id);
        if (!$catalogue) return ["success" => false, "message" => "Data Tidak Ditemukan", "status" => 400];
        if ($catalogue) {
            $catalogue->catalogue_name = $request->catalogue_name;
            $catalogue->service_agreement_id = $request->service_agreement_id;
            $catalogue->catalogue_description = $request->catalogue_description;
            $catalogue->price = $request->price;
            $catalogue->pricing_scheme_id = $request->pricing_scheme_id;
            $catalogue->updated_at = Date('Y-m-d H:i:s');
            $catalogue->save();
        }
         try{
            return ["success" => true, "message" => "Service Catalogue berhasil diupdate", "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err->getLine(), "status" => 400];
        }
    }

    public function archiveServiceCatalogue(Request $request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if ($access["success"] === false) return $access;

        $validator = Validator::make($request->all(), [
            "id" => "exists:App\ServiceCatalogue,id|numeric|required"
        ]);

        if ($validator->fails()) {
            $errors = $validator->errors()->all();
            return ["success" => false, "message" => $errors, "status" => 400];
        }

        $id = $request->get('id');
        $catalogue = ServiceCatalogue::find($id);
        if (!$catalogue) return ["success" => false, "message" => "Data Tidak Ditemukan", "status" => 400];

        try {
            $catalogue->delete();
            return ["success" => true, "message" => "Data Berhasil Diarchive", "data" => $catalogue, "status" => 200];
        } catch (Exception $err) {
            return ["success" => false, "message" => $err, "status" => 400];
        }
    }

     public function getServiceCatalogueByAgreement($request, $route_name)
    {
        $access = $this->globalService->checkRoute($route_name);
        if (!$access["success"]) return $access;

        try {
            $rows = $request->get('rows', 10);
            $keyword = $request->get('keyword', null);
            $sort_by = $request->get('sort_by', null);
            $sort_type = $request->get('sort_type', null);

            $service_agreement_id = $request->get('service_agreement_id');
            $service_type_id = $request->get('service_type_id');

            if($rows > 100) $rows = 100;
            if($rows < 1) $rows = 10;
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";

            $agreements = ServiceCatalogue::select([
                    'id',
                    'service_agreement_id',
                    'catalogue_name',
                    'catalogue_description',
                    'price',
                    'pricing_scheme_id',
                ])
                ->with([
                    'cataloguepricingscheme:id,name',  // fetch actual status name
                ])
                ->when($keyword, function ($q) use ($keyword) {
                $q->where(function($query) use ($keyword) {
                    $query->where('catalogue_name', 'like', "%$keyword%")
                        ->orWhere('catalogue_description', 'like', "%$keyword%");
                });
            })
            ->when($service_agreement_id, function ($q) use ($service_agreement_id) {
                $q->where('service_agreement_id', $service_agreement_id);
            })
            ->when($sort_by && $sort_type, function($q) use ($sort_by, $sort_type) {
                $q->orderBy($sort_by, $sort_type);
            });
            $params = "?rows=$rows";
            if($keyword) $params = "$params&keyword=$keyword";
            if($sort_by) $params = "$params&sort_by=$sort_by";
            if($sort_type) $params = "$params&sort_type=$sort_type";
            if ($service_agreement_id) $params .= "&service_agreement_id=$service_type_id";
            $agreements = $agreements->paginate($rows);
            $agreements->withPath(env('APP_URL').'/getServiceCatalogueByAgreement'.$params);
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

      public function getAllServiceCatalogue($request, $route_name){
        $access = $this->globalService->checkRoute($route_name);
        if($access["success"] === false) return $access;
         try{
            $service_agreement_id = $request->get('service_agreement_id');
            $catalogueName = ServiceCatalogue::where('service_agreement_id', $service_agreement_id)
                ->select('id', 'catalogue_name as name')
                ->get();
            return ["success" => true, "message" => "Data berhasil diambil", "data" => $catalogueName, "status" => 200];
        }catch(Exception $err){
            return ["success" => false, "message" => $err, "status" => 400];
        }

    }

}
