# Reintenta el envío al POS de los pedidos pagados que no llegaron (idempotente en el POS).
$envFile = Join-Path $PSScriptRoot "..\..\.env"
$line = Get-Content $envFile | Where-Object { $_ -match '^CRON_SECRET=' } | Select-Object -First 1
$secret = ($line -replace '^CRON_SECRET=', '').Trim().Trim('"').Trim("'")
try {
  $r = Invoke-WebRequest -Uri "http://127.0.0.1:3000/api/cron/pos-orders" -Headers @{ Authorization = "Bearer $secret" } -UseBasicParsing -TimeoutSec 120
  $resultado = "$($r.StatusCode) $($r.Content)"
} catch {
  $resultado = "ERROR $($_.Exception.Message)"
}
Add-Content -Path (Join-Path $PSScriptRoot "pos-orders.log") -Value ("{0} {1}" -f (Get-Date -Format s), $resultado)
