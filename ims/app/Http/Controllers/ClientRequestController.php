<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\ClientRequestService;

class ClientRequestController extends Controller
{
    /**
     * Create a new controller instance.
     *
     * @return void
    */

    protected $client;

    public function __construct()
    {
        $this->clientrequestService = new ClientRequestService;
    }



    public function getAllClientRequestStatus(Request $request)
    {
        $route_name = "CLIENT_REQUEST_STATUS_GET";
        $response   = $this->clientrequestService->getAllClientRequestStatus($request, $route_name);
        return response()->json($response, $response['status']);
    }
    public function createClientRequest(Request $request)
    {
        $route_name = "CLIENT_REQUEST_CREATE";
        $response   = $this->clientrequestService->createClientRequest($request, $route_name);
        return response()->json($response, $response['status']);
    }

     public function updateClientRequest(Request $request)
    {
        $route_name = "CLIENT_REQUEST_UPDATE";
        $response   = $this->clientrequestService->updateClientRequest($request, $request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }
     public function updateAllClientRequest(Request $request)
    {
        $route_name = "CLIENT_REQUEST_UPDATE";
        $response   = $this->clientrequestService->updateAllClientRequest($request, $request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }


    public function getClientRequestDetail(Request $request)
    {
        $route_name = "CLIENT_REQUEST_DETAIL";
        $response   = $this->clientrequestService->getClientRequestDetail($request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }

    public function getClientRequestList(Request $request)
    {
        $route_name = "CLIENT_REQUEST_LIST";
        $response   = $this->clientrequestService->getClientRequestList($request, $route_name);
        return response()->json($response, $response['status']);
    }

    //delete client request
    public function deleteClientRequest(Request $request)
    {
        $route_name = "CLIENT_REQUEST_DELETE";
        $response   = $this->clientrequestService->deleteClientRequest($request->get('id'), $route_name);
        return response()->json($response, $response['status']);
    }

    public function getAllActivityLog(Request $request)
    {
        $route_name = "CLIENT_REQUEST_GET_ACTIVITY_LOG";
        $response   = $this->clientrequestService->getAllActivityLog($request, $route_name);

        return response()->json($response, $response['status']);
    }

     public function getAllClientRequest(Request $request)
    {
        $route_name = "CLIENT_REQUEST_NAME_GET";
        $response   = $this->clientrequestService->getAllClientRequest($request, $route_name);
        return response()->json($response, $response['status']);
    }
}
