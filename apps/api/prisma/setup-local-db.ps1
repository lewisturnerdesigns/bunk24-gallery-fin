$ErrorActionPreference = 'Stop'

$securePassword = Read-Host 'Enter the local MySQL administrator password (input is hidden)' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
  $env:MYSQL_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  if (-not $env:MYSQL_ADMIN_USER) { $env:MYSQL_ADMIN_USER = 'root' }
  node (Join-Path $PSScriptRoot 'setup-local-database.cjs')
  if ($LASTEXITCODE -ne 0) { throw "Database setup exited with code $LASTEXITCODE" }
} finally {
  Remove-Item Env:\MYSQL_ADMIN_PASSWORD -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}
