<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceAgreement extends Model
{
    protected $table = 'service_agreement';
    public $timestamps = true;

    protected $fillable = [
        'client_id',
        'service_type_id',
        'service_name',
        'service_description',
        'start_date',
        'end_date',
        'pic_name',
        'phone_number',
        'email',
        'address_location',
        'cut_off_date',
        'billable_date',
        'pks_name',
        'pks_client_number'
    ];
    use SoftDeletes;


    public function companyclient()
    {
        return $this->belongsTo(Company::class, 'client_id');
    }

    public function servicetype()
    {
        return $this->belongsTo(ServiceType::class, 'service_type_id');
    }

     public function servicecatalogue()
    {
        return $this->hasMany(ServiceCatalogue::class, 'service_agreement_id', 'id');
    }

      public function notesserviceagreement()
    {
        return $this->hasMany(NotesServiceAgreement::class, 'service_agreement_id', 'id');
    }

    public function servicestatushistory()
    {
        return $this->hasMany(ServiceStatusHistory::class, 'service_agreement_id', 'id')
                    ->orderBy('changed_at', 'desc');

    }

    public function chargecodeserviceagreement()
    {
        return $this->hasMany(ChargeCodeServiceAgreement::class, 'service_agreement_id', 'id');
    }

    public function latestStatus()
    {
        return $this->hasOne(ServiceStatusHistory::class)
            ->latest('changed_at');
    }

    public function chargecodes()
    {
        return $this->belongsToMany(
            AttendanceCode::class,
            'charge_code_service_agreement',
            'service_agreement_id',
            'charge_code_id'
        )
        ->using(ChargeCodeServiceAgreement::class)   // 🔥 tell Eloquent to use your pivot model
        ->withPivot('deleted_at')                    // important: include deleted_at so filter works
        ->wherePivotNull('deleted_at');              // only active pivots
    }


    public function pksfile()
    {
        return $this->morphMany('App\File', 'fileable');
    }
    public function clientRequests()
    {
        return $this->hasMany(ClientRequest::class);
    }
}
