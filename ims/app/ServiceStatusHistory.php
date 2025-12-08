<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceStatusHistory extends Model
{
    public $timestamps = false;
    protected $table = 'service_status_history';
    protected $fillable = [
        'service_agreement_id',
        'service_status_id',
        'changed_by',
        'changed_at'
    ];
    use SoftDeletes;

     public function servicestatus()
    {
        return $this->belongsTo(ServiceStatus::class, 'service_status_id');
    }
     public function historyserviceagreement()
    {
        return $this->belongsTo(ServiceAgreement::class, 'service_agreement_id');
    }
    // 🔥 Relasi ke User (changed_by)
    public function changedBy()
    {
        return $this->belongsTo(User::class, 'changed_by', 'id');
    }
}
