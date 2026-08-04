[CmdletBinding()]
param(
    [string]$EnvironmentFile = ".env.local"
)

$ErrorActionPreference = "Stop"
$environmentPath = Join-Path $PSScriptRoot $EnvironmentFile

if (-not (Test-Path -LiteralPath $environmentPath -PathType Leaf)) {
    throw "Missing $EnvironmentFile. Copy .env.local.example to .env.local and add your Neon credentials."
}

$loadedKeys = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)

foreach ($rawLine in Get-Content -LiteralPath $environmentPath) {
    $line = $rawLine.Trim()
    if (-not $line -or $line.StartsWith("#")) {
        continue
    }

    $separator = $line.IndexOf("=")
    if ($separator -lt 1) {
        throw "Invalid entry in ${EnvironmentFile}: expected KEY=VALUE."
    }

    $key = $line.Substring(0, $separator).Trim()
    $value = $line.Substring($separator + 1).Trim()

    if (($value.StartsWith('"') -and $value.EndsWith('"')) -or
        ($value.StartsWith("'") -and $value.EndsWith("'"))) {
        $value = $value.Substring(1, $value.Length - 2)
    }

    [Environment]::SetEnvironmentVariable($key, $value, "Process")
    [void]$loadedKeys.Add($key)
}

$requiredKeys = @("SPRING_PROFILES_ACTIVE", "DB_URL", "DB_USERNAME", "DB_PASSWORD")
$missingKeys = @()
$placeholderKeys = @()

foreach ($key in $requiredKeys) {
    $value = [Environment]::GetEnvironmentVariable($key, "Process")
    if ([string]::IsNullOrWhiteSpace($value)) {
        $missingKeys += $key
    } elseif ($value -match "YOUR[_-]|PLACEHOLDER|example") {
        $placeholderKeys += $key
    }
}

if ($missingKeys.Count -gt 0) {
    throw "Missing required values in ${EnvironmentFile}: $($missingKeys -join ', ')."
}

if ($placeholderKeys.Count -gt 0) {
    throw "Replace placeholder values in ${EnvironmentFile}: $($placeholderKeys -join ', ')."
}

if ($env:SPRING_PROFILES_ACTIVE -ne "neon") {
    throw "SPRING_PROFILES_ACTIVE must be 'neon' for this launcher."
}

if ($env:DB_URL -notmatch '^jdbc:postgresql://') {
    throw "DB_URL must start with jdbc:postgresql://."
}

if ($env:DB_URL -notmatch '(^|[?&])sslmode=require(&|$)') {
    throw "DB_URL must include sslmode=require."
}

if ($env:DB_URL -match 'jdbc:postgresql://[^/]*@') {
    throw "Keep credentials out of DB_URL; use DB_USERNAME and DB_PASSWORD instead."
}

Write-Host "Starting Orbit API with the Neon profile on http://localhost:9090 ..." -ForegroundColor Cyan
Write-Host "Loaded $($loadedKeys.Count) environment variables from $EnvironmentFile (values hidden)." -ForegroundColor DarkGray

Push-Location $PSScriptRoot
try {
    & .\mvnw.cmd spring-boot:run
    exit $LASTEXITCODE
} finally {
    Pop-Location
}