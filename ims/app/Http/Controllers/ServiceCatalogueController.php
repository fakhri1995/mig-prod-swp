<?php

namespace App\Http\Controllers;

use App\Services\ServiceCatalogueService;
use Illuminate\Http\Request;

class ServiceCatalogueController extends Controller
{
    public function __construct()
    {
        $this->serviceCatalogue = new ServiceCatalogueService;
    }

    public function addServiceCatalogue(Request $request){
        $route_name = "SERVICE_CATALOGUE_ADD";

        $response = $this->serviceCatalogue->addServiceCatalogue($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function updateServiceCatalogue(Request $request){
        $route_name = "SERVICE_CATALOGUE_UPDATE";

        $response = $this->serviceCatalogue->updateServiceCatalogue($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function archiveServiceCatalogue(Request $request){
        $route_name = "SERVICE_CATALOGUE_ARCHIVE";

        $response = $this->serviceCatalogue->archiveServiceCatalogue($request, $route_name);
        return response()->json($response, $response['status']);
    }

     public function getServiceCatalogueByAgreement(Request $request){
        $route_name = "SERVICE_CATALOGUE_GET";

        $response = $this->serviceCatalogue->getServiceCatalogueByAgreement($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function getAllServiceCatalogue(Request $request){
        $route_name = "SERVICE_CATALOGUE_GET";

        $response = $this->serviceCatalogue->getAllServiceCatalogue($request, $route_name);
        return response()->json($response, $response['status']);
    }


    


}
