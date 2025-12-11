<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class ActivityLogClientRequestsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('activity_log_client_requests', function (Blueprint $table) {
            $table->id();

            $table->string('log_type');

            // Log type: status change, quantity_fulfilled change, priority change
            $table->string('type')->nullable();

            // Previous & current values
            $table->string('previous_value')->nullable();
            $table->string('current_value')->nullable();

            // JSON properties (string column or json column)
            $table->json('properties')->nullable();

            // Foreign keys
            $table->unsignedBigInteger('subject_id')->nullable(); // client_requests.id
            $table->unsignedBigInteger('causer_id')->nullable();  // users.id

            $table->foreign('subject_id')
                  ->references('id')->on('client_requests')
                  ->onDelete('set null');

            $table->foreign('causer_id')
                  ->references('id')->on('users')
                  ->onDelete('set null');

            $table->timestamps(); // includes created_at and updated_at
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('activity_log_client_requests');
    }
}
