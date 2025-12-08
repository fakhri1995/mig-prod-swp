<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;


class ServiceCatalogue extends Model
{
    protected $table = 'service_catalogue';
    protected $fillable = [
        'service_agreement_id',
        'catalogue_name',
        'catalogue_description',
        'price',
        'pricing_scheme_id'
    ];
    public $timestamps = false;
    use SoftDeletes;



    public function catalogueagreement()
    {
        return $this->belongsTo(ServiceAgreement::class, 'service_agreement_id');
    }
    public function cataloguepricingscheme()
    {
        return $this->belongsTo(PricingScheme::class, 'pricing_scheme_id');
    }
    public function clientRequests()
    {
        return $this->hasMany(ClientRequest::class);
    }

}
