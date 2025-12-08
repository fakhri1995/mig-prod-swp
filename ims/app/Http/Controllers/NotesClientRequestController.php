<?php

namespace App\Http\Controllers;

use App\Services\NotesClientRequestService;
use Illuminate\Http\Request;

class NotesClientRequestController extends Controller
{
    public function __construct()
    {
        $this->notesClientRequest= new NotesClientRequestService;
    }

    public function addNotesClientRequest(Request $request){
        $route_name = "NOTES_CLIENT_REQUEST_ADD";

        $response = $this->notesClientRequest->addNotesClientRequest($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function getNotesByClientRequest(Request $request){
        $route_name = "NOTES_CLIENT_REQUEST_GET";

        $response = $this->notesClientRequest->getNotesByClientRequest($request, $route_name);
        return response()->json($response, $response['status']);
    }


}
