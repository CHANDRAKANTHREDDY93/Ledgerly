#!/usr/bin/env bash
set -u
cd "$(dirname "$0")"
mkdir -p logs

SERVICES=(discovery-server auth-service account-service transaction-service ledger-service notification-service job-apply-service api-gateway)
PORTS=(8761 8081 8082 8083 8084 8085 8087 8080)
DBS=(ledgerly_auth ledgerly_accounts ledgerly_transactions ledgerly_notifications ledgerly_jobs ledgerly_ledger)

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

echo "1/7 Colima + Postgres + Kafka..."
colima status >/dev/null 2>&1 || colima start --cpu 4 --memory 8
docker-compose up -d postgres kafka

# Wait until Postgres is accepting connections
until docker exec ledgerly-postgres sh -c 'pg_isready -U "$POSTGRES_USER"' >/dev/null 2>&1; do
  sleep 1
done

echo "  checking databases..."
for db in "${DBS[@]}"; do
  exists=$(docker exec ledgerly-postgres sh -c "psql -U \"\$POSTGRES_USER\" -d postgres -tAc \"SELECT 1 FROM pg_database WHERE datname='$db'\"")
  if [ "$exists" = "1" ]; then
    echo "  $db already exists"
  else
    docker exec ledgerly-postgres sh -c "psql -U \"\$POSTGRES_USER\" -d postgres -c \"CREATE DATABASE $db;\"" >/dev/null
    echo "  created $db"
  fi
done

echo "2/7 Java services..."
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

echo "3/7 Eureka check: http://localhost:8761"
echo "7/7 React web (5173) — Ctrl+C stops web only; ./run.sh stop stops all"
(cd apply-worker && DATABASE_URL='postgresql://ledgerly:ledgerly_password@localhost:5433/ledgerly_jobs' PLAYWRIGHT_CHANNEL=chrome nohup npm start > ../logs/apply-worker.log 2>&1 &)
cd ledgerly-web && npm run dev

