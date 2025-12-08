<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateServiceAgreementTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('service_agreement', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('client_id');
            $table->unsignedBigInteger('service_type_id');
            $table->string('service_name');
            $table->text('service_description');
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('pic_name');
            $table->string('phone_number');
            $table->string('email');
            $table->string('pks_name');
            $table->string('pks_client_number');

            $table->text('address_location');
            // Change to integer
            $table->integer('cut_off_date')->nullable();
            $table->integer('billable_date')->nullable();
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
        Schema::dropIfExists('service_agreement');
    }
}
