<?php

namespace App;

use Illuminate\Database\Eloquent\Model;

class ActivityLogClientRequest extends Model
{
    protected $table = 'activity_log_client_requests';

    protected $fillable = [
        'log_type',
        'type',
        'previous_value',
        'current_value',
        'properties',
        'subject_id',
        'causer_id',
    ];

    protected $casts = [
        'properties' => 'array',
    ];

    /**
     * Subject: The Client Request being modified
     */
    public function subject()
    {
        return $this->belongsTo(ClientRequest::class, 'subject_id')->withDefault();
    }

    /**
     * Causer: User who made the change
     */
    public function causer()
    {
        return $this->belongsTo(User::class, 'causer_id')->withDefault();
    }
}
