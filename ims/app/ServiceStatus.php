<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceStatus extends Model
{
    public $timestamps = false;
    protected $table = 'service_status';
    use SoftDeletes;

     public function servicestatushistorys()
    {
        return $this->hasMany(ServiceStatusHistory::class, 'service_status_id', 'id');
    }
}
