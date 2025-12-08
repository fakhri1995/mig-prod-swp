<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class NotesServiceAgreement extends Model
{
    protected $table = 'notes_service_agreement';
    protected $fillable = [
        'service_agreement_id',
        'note',
        'created_by',
    ];
    public $timestamps = false;
    use SoftDeletes;

    public function serviceagreementnote()
    {
        return $this->belongsTo(ServiceAgreement::class);
    }

    public function agreementnoteuser()
    {
        return $this->belongsTo(User::class,'created_by');
    }

}
