<?php

namespace App;

use Illuminate\Database\Eloquent\Model;

class AttendanceCode extends Model
{
    public function company(){
        return $this->belongsTo(Company::class);
    }

     public function chargecodeagreements()
    {
        return $this->hasMany(ChargeCodeServiceAgreement::class, 'charge_code_id', 'id');
    }

    public function serviceagreements()
    {
        return $this->belongsToMany(
            ServiceAgreement::class,
            'charge_code_service_agreement',
            'charge_code_id',
            'service_agreement_id'
        );
    }

}
