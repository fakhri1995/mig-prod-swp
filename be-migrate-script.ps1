$source = "C:\Users\fin.sysadmin01\Documents\staging-code\ims"
$dest   = "C:\Users\fin.sysadmin01\Documents\lumen-prod\ims"

$files = @(
    "app/ActivityLogClientRequest.php",
    "app/AttendanceCode.php",
    "app/ChargeCodeClientRequest.php",
    "app/ChargeCodeServiceAgreement.php",
    "app/ClientRequest.php",
    "app/ClientRequestStatus.php",
    "app/ClientRequestStatusHistory.php",
    "app/Http/Controllers/ClientRequestController.php",
    "app/Http/Controllers/NotesClientRequestController.php",
    "app/Http/Controllers/NotesServiceAgreementController.php",
    "app/Http/Controllers/ServiceAgreementController.php",
    "app/Http/Controllers/ServiceCatalogueController.php",
    "app/NotesClientRequest.php",
    "app/NotesServiceAgreement.php",
    "app/PriorityClientRequest.php",
    "app/ServiceAgreement.php",
    "app/ServiceCatalogue.php",
    "app/ServiceStatusHistory.php",
    "app/ServiceType.php",
    "app/Services/ClientRequestService.php",
    "app/Services/NotesClientRequestService.php",
    "app/Services/NotesServiceAgreementService.php",
    "app/Services/ServiceAgreementService.php",
    "app/Services/ServiceCatalogueService.php",
    "app/User.php",
    "database/migrations/2025_11_17_145955_create_service_agreement_table.php",
    "database/migrations/2025_11_17_150311_create_notes_service_agreement_table.php",
    "database/migrations/2025_11_17_150341_create_service_catalogue_table.php",
    "database/migrations/2025_11_17_150424_create_service_status_history_table.php",
    "database/migrations/2025_11_21_060520_create_client_request_table.php",
    "database/migrations/2025_11_21_061920_create_notes_client_request_table.php",
    "database/migrations/2025_11_21_062124_create_client_request_status_history_table.php",
    "database/migrations/2025_11_21_062520_create_client_request_status_table.php",
    "database/migrations/2025_11_21_063020_create_client_request_priority_table.php",
    "database/migrations/2025_11_27_140505_create_charge_code_client_request.php",
    "database/migrations/2025_12_01_105232_activity_log_client_requests_table.php",
    "routes/web.php"
)

foreach ($file in $files) {
    $src = Join-Path $source $file
    $dst = Join-Path $dest   $file

    $dstDir = Split-Path $dst -Parent

    if (!(Test-Path $dstDir)) {
        New-Item -ItemType Directory -Force -Path $dstDir | Out-Null
    }

    Copy-Item -Path $src -Destination $dst -Force

    Write-Host "Copied: $file"
}
