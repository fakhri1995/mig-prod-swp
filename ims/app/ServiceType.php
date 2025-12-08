<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceType extends Model
{
    public $timestamps = false;
    protected $table = 'service_type';
    use SoftDeletes;
    protected $primaryKey = 'id';
    protected $fillable = [
        'id',
        'name',
    ];

    public function servicestatustypeagreement()
    {
        return $this->hasMany(ServiceAgreement::class, 'service_type_id', 'id');
    }
}
