<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ClientRequestStatus extends Model
{
    public $timestamps = false;
    protected $table = 'client_request_status';
    use SoftDeletes;

     public function clientrequeststatushistorys()
    {
        return $this->hasMany(ClientRequestStatusHistory::class, 'client_request_status_id', 'id');
    }
}
