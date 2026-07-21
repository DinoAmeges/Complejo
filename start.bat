@echo off
echo ==========================================
echo   Complejo Alfa - Iniciando servicios
echo ==========================================
echo.

echo [1/4] Iniciando PostgreSQL y Redis...
docker-compose up -d
echo.

echo [2/4] Esperando a que PostgreSQL este listo...
:wait_pg
timeout /t 2 /nobreak >nul
docker exec complejo-alfa-db pg_isready -U complejoalfa -d complejo_alfa >nul 2>&1
if %errorlevel% neq 0 goto wait_pg
echo PostgreSQL listo!
echo.

echo [3/4] Esperando a que Redis este listo...
:wait_redis
timeout /t 2 /nobreak >nul
docker exec complejo-alfa-redis redis-cli -a redis_password_123 ping >nul 2>&1
if %errorlevel% neq 0 goto wait_redis
echo Redis listo!
echo.

echo [4/4] Semillando base de datos...
cd backend
call npm run seed 2>nul
echo.

echo ==========================================
echo   Todo listo! Iniciando backend...
echo ==========================================
call npm run start:dev
