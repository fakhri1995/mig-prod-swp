<?php

namespace App;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class NotesClientRequest extends Model
{
    protected $table = 'notes_client_request';
    protected $fillable = [
        'service_agreement_id',
        'notes',
        'created_by',
    ];
    public $timestamps = false;
    use SoftDeletes;

    public function clientrequestnote()
    {
        return $this->belongsTo(ClientRequest::class);
    }

    public function clientrequestnoteuser()
    {
        return $this->belongsTo(User::class,'created_by');
    }

}
