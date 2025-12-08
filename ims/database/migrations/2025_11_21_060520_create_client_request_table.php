<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateClientRequestTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('client_requests', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('client_id');
            $table->unsignedBigInteger('service_agreement_id');
            $table->unsignedBigInteger('service_catalogue_id');
            $table->bigInteger('quantity');
            $table->unsignedBigInteger('priority_id');
            $table->unsignedBigInteger('internal_pic_id');
            $table->date('request_date')->nullable();
            $table->date('deadline_date')->nullable();
            $table->text('requirement_details');
            $table->string('pic_name');
            $table->string('phone_number');
            $table->string('email');
            $table->string('status');
            $table->string('client_request_code');
            $table->unsignedBigInteger('created_by');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('client_requests');
    }
}
