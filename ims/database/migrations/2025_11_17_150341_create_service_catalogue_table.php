<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateServiceCatalogueTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('service_catalogue', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('service_agreement_id');
            $table->string('catalogue_name');
            $table->text('catalogue_description');
            $table->bigInteger('price');
            $table->unsignedBigInteger('pricing_scheme_id');
            $table->string('status');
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
        Schema::dropIfExists('service_catalogue');
    }
}
