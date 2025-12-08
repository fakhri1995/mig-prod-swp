<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PriorityClientRequest extends Model
{
    public $timestamps = false;
    protected $table = 'client_request_priority';
    use SoftDeletes;


     public function clientrequestpriority()
    {
        return $this->hasMany(ClientRequest::class, 'priority_id', 'id');
    }
}
