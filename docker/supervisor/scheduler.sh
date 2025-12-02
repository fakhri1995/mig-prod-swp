#!/bin/bash

while true
do
  echo "[SCHEDULER] Running schedule at $(date)"
  php /var/www/html/artisan schedule:run >> /var/log/scheduler.log 2>&1
  sleep 60
done
