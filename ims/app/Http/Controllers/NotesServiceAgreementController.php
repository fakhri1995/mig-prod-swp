<?php

namespace App\Http\Controllers;

use App\Services\NotesServiceAgreementService;
use Illuminate\Http\Request;

class NotesServiceAgreementController extends Controller
{
    public function __construct()
    {
        $this->notesServiceAgreement = new NotesServiceAgreementService;
    }

    public function addNotesServiceAgreement(Request $request){
        $route_name = "NOTES_SERVICE_ADD";

        $response = $this->notesServiceAgreement->addNotesServiceAgreement($request, $route_name);
        return response()->json($response, $response['status']);
    }

    public function getNotesByAgreement(Request $request){
        $route_name = "NOTES_SERVICE_GET";

        $response = $this->notesServiceAgreement->getNotesByAgreement($request, $route_name);
        return response()->json($response, $response['status']);
    }

    
}
