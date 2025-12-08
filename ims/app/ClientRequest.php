<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ClientRequest extends Model
{
    protected $table = 'client_requests';
    public $timestamps = true;

    protected $fillable = [
        'client_id',
        'service_agreement_id',
        'service_catalogue_id',
        'quantity',
        'quantity_fulfilled',
        'priority_id',
        'internal_pic_id',
        'requirement_details',
        'request_date',
        'deadline_date',
        'pic_name',
        'phone_number',
        'email',
        'client_request_code',
        'created_by',
        'updated_by'
    ];
    use SoftDeletes;


    public function companyclientrequest()
    {
        return $this->belongsTo(Company::class, 'client_id');
    }

      // ClientRequest milik 1 ServiceAgreement
    public function serviceAgreement()
    {
        return $this->belongsTo(ServiceAgreement::class,'service_agreement_id');
    }

    // ClientRequest milik 1 ServiceCatalogue
    public function serviceCatalogue()
    {
        return $this->belongsTo(ServiceCatalogue::class,'service_catalogue_id');
    }

    public function clientrequestpriority()
    {
        return $this->belongsTo(PriorityClientRequest::class, 'priority_id');
    }


      public function notesclientrequest()
    {
        return $this->hasMany(NotesClientRequest::class, 'client_request_id', 'id');
    }

    public function clientrequeststatushistory()
    {
        return $this->hasMany(ClientRequestStatusHistory::class, 'client_request_id', 'id')
                    ->orderBy('changed_at', 'desc');

    }

    public function chargecodeclientrequest()
    {
        return $this->hasMany(ChargeCodeClientRequest::class, 'client_request_id', 'id');
    }

    public function latestStatus()
    {
        return $this->hasOne(ClientRequestStatusHistory::class)
            ->latest('changed_at');
    }

    public function chargecodesclientrequest()
    {
        return $this->belongsToMany(
            AttendanceCode::class,
            'charge_code_client_request',
            'client_request_id',
            'charge_code_id'
        )
        ->using(ChargeCodeClientRequest::class)   // 🔥 tell Eloquent to use your pivot model
        ->withPivot('deleted_at')                    // important: include deleted_at so filter works
        ->wherePivotNull('deleted_at');              // only active pivots
    }

    public function createdByUser()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedByUser()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function clientrequestfile()
    {
        return $this->morphMany('App\File', 'fileable');
    }

    public function internalPIC()
    {
        return $this->belongsTo(User::class, 'internal_pic_id');
    }
}
