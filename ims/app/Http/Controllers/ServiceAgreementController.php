<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\ServiceAgreementService;

class ServiceAgreementController extends Controller
{
    /**
     * Create a new controller instance.
     *
     * @return void
    */

    protected $client;
    
    public function __construct()
    {
        $this->serviceAgreementService = new ServiceAgreementService;
    }

    // General Company

    public function getAllServiceStatus(Request $request)
    {
        $route_name = "SERVICE_STATUS_GET";
        $response = $this->serviceAgreementService->getAllServiceStatus($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function getAllServiceType(Request $request)
    {
        $route_name = "SERVICE_TYPE_GET";
        $response = $this->serviceAgreementService->getAllServiceType($request, $route_name);
        return response()->json($response, $response['status']);
    }
     public function getAllPricingScheme(Request $request)
    {
        $route_name = "PRICING_SCHEME_GET";
        $response = $this->serviceAgreementService->getAllPricingScheme($request, $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | CREATE SERVICE AGREEMENT
    ============================================================*/
    public function createServiceAgreement(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_CREATE";
        $response   = $this->serviceAgreementService->createServiceAgreement($request, $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | GET DETAIL
    ============================================================*/
    public function getServiceAgreementDetail(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_DETAIL";
        $response   = $this->serviceAgreementService->getServiceAgreementDetail($request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | GET LIST
    ============================================================*/
    public function getServiceAgreementList(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_LIST";
        $response   = $this->serviceAgreementService->getAllServiceAgreements($request, $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | UPDATE
    ============================================================*/
    public function updateServiceAgreement(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_UPDATE";
        $response   = $this->serviceAgreementService->updateServiceAgreement($request, $request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | UPDATE
    ============================================================*/
    public function updateStatusServiceAgreement(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_UPDATE_STATUS";
        $response   = $this->serviceAgreementService->updateStatusOnly($request, $request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | DELETE
    ============================================================*/
    public function deleteServiceAgreement(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_DELETE";
        $response   = $this->serviceAgreementService->deleteServiceAgreement($request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }

    /*===========================================================
    | ATTENDANCE CODES BY COMPANY
    ============================================================*/
    public function getAttendanceCodesByCompany(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_ATTENDANCE_CODES_BY_COMPANY";
        $response   = $this->serviceAgreementService->getAttendanceCodesByCompany($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function getServiceAgreementStatusHistory(Request $request)
    {
        $route_name = "SERVICE_AGREEMENT_STATUS_HISTORY";
        $response   = $this->serviceAgreementService->getStatusHistory($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function getAllServiceName(Request $request)
    {
        $route_name = "SERVICE_NAME_GET";
        $response   = $this->serviceAgreementService->getAllServiceName($request, $route_name);
        return response()->json($response, $response['status']);
    }

}