<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ClientRequestStatusHistory extends Model
{
    public $timestamps = false;
    protected $table = 'client_request_status_history';
     protected $fillable = [
        'client_request_id',
        'client_request_status_id',
        'changed_by',
        'changed_at'
    ];
    use SoftDeletes;

     public function clientrequeststatus()
    {
        return $this->belongsTo(ClientRequestStatus::class, 'client_request_status_id');
    }
     public function historyclientrequest()
    {
        return $this->belongsTo(ClientRequest::class, 'client_request_id');
    }
    public function clientrequestchangedBy()
    {
        return $this->belongsTo(User::class, 'changed_by', 'id');
    }
}
