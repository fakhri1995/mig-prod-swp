<?php

namespace App;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\SoftDeletes;

class ChargeCodeClientRequest extends Pivot
{
    protected $table = 'charge_code_client_request';

    protected $fillable = [
        'client_request_id',
        'charge_code_id',
    ];

    use SoftDeletes;

    public function clientrequests()
    {
        return $this->belongsTo(ClientRequest::class, 'client_request_id');
    }

    public function attendancecode()
    {
        return $this->belongsTo(AttendanceCode::class, 'charge_code_id');
    }
}
