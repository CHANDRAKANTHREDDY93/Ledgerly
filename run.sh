#!/bin/bash
# Ledgerly — start/stop everything from repo root
# Usage: ./run.sh        start all
#        ./run.sh stop   stop all
set -u
cd "$(dirname "$0")"
mkdir -p logs

SERVICES=(discovery-server auth-service account-service transaction-service api-gateway)
PORTS=(8761 8081 8082 8083 8080)

stop_all() {
  echo "Stopping Ledgerly services..."
  pkill -f "spring-boot:run" 2>/dev/null
  pkill -f "vite" 2>/dev/null
  sleep 2
  for p in "${PORTS[@]}" 5173; do
    pid=$(lsof -ti tcp:$p 2>/dev/null)
    [ -n "$pid" ] && kill $pid 2>/dev/null && echo "  freed port $p"
  done
  echo "Stopped. Postgres still running (docker-compose down to stop it)."
}

if [ "${1:-}" = "stop" ]; then stop_all; exit 0; fi

echo "1/4 Colima + Postgres + Kafka..."
colima status >/dev/null 2>&1 || colima start --cpu 4 --memory 8
docker-compose up -d postgres kafka
sleep 3

echo "2/4 Java services..."
for i in "${!SERVICES[@]}"; do
  svc="${SERVICES[$i]}"; port="${PORTS[$i]}"
  if lsof -ti tcp:$port >/dev/null 2>&1; then
    echo "  $svc already running on $port, skipping"
    continue
  fi
  echo "  starting $svc ($port) -> logs/$svc.log"
  (cd "$svc" && nohup mvn spring-boot:run > "../logs/$svc.log" 2>&1 &)
  # wait for health, max 90s
  for n in $(seq 1 45); do
    if curl -s "http://localhost:$port/actuator/health" 2>/dev/null | grep -q UP; then
      echo "  $svc UP"
      break
    fi
    sleep 2
    [ "$n" = "45" ] && echo "  $svc not UP yet — check logs/$svc.log"
  done
done

echo "3/4 Eureka check: http://localhost:8761"
echo "4/4 React web (5173) — Ctrl+C stops web only; ./run.sh stop stops all"
cd ledgerly-web && npm run dev