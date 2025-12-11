<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PricingScheme extends Model
{
    public $timestamps = false;
    protected $table = 'pricing_scheme';
    use SoftDeletes;

    
     public function pricingschemecatalogue()
    {
        return $this->hasMany(ServiceCatalogue::class, 'pricing_scheme_id', 'id');
    }
}
