<?php
namespace App;
use Illuminate\Database\Eloquent\Model;

class AttendanceCorrection extends Model
{

    protected $table = 'attendance_corrections';

    protected $fillable = [
        'attendance_user_id',
        'type',
        'corrected_time',
        'requested_at',
        'status',
        'notes'
    ];

    protected $casts = [
        'corrected_time' => 'datetime',
        'requested_at' => 'datetime',
    ];

    // 🔗 Relationship to attendance_users
    public function attendanceUser()
    {
        return $this->belongsTo(AttendanceUser::class);
    }

    // 🔥 Access user through attendance
    public function user()
    {
        return $this->hasOneThrough(
            User::class,
            AttendanceUser::class,
            'id',        // Foreign key on attendance_users
            'id',        // Foreign key on users
            'attendance_user_id',
            'user_id'
        );
    }

    // ✅ Constants (recommended)
    const TYPE_CHECK_IN = 'check_in';
    const TYPE_CHECK_OUT = 'check_out';

    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';
    const STATUS_APPLIED = 'applied';
}