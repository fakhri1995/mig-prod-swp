<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Shift extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title',
        'company_id',
        'start_at',
        'end_at',
        'start_break',
        'end_break',
        'status'
    ];

    // protected $casts = [
    //     'start_at'     => 'datetime:H:i:s',
    //     'end_at'       => 'datetime:H:i:s',
    //     'start_break'  => 'datetime:H:i:s',
    //     'end_break'    => 'datetime:H:i:s',
    // ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}
