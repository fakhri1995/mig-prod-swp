<?php

namespace App;

use Illuminate\Database\Eloquent\Model;

class Schedule extends Model
{
    protected $guarded = ['id'];


    public function user()
    {
        return $this->hasOne(User::class, 'id', 'user_id');
    }

    // Schedule.php
    public function shift()
    {
        return $this->belongsTo(Shift::class, 'shift_id', 'id');
    }
}
