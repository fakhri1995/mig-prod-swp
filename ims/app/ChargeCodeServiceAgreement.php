<?php

namespace App;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\SoftDeletes;

class ChargeCodeServiceAgreement extends Pivot
{
    protected $table = 'charge_code_service_agreement';

    protected $fillable = [
        'service_agreement_id',
        'charge_code_id',
    ];

    use SoftDeletes;

    public function serviceagreement()
    {
        return $this->belongsTo(ServiceAgreement::class, 'service_agreement_id');
    }

    public function attendancecode()
    {
        return $this->belongsTo(AttendanceCode::class, 'charge_code_id');
    }
}
