# tools\get_spotify_refresh_token.ps1
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$EnvPath     = Join-Path $ProjectRoot ".env"

if (-not (Test-Path $EnvPath)) {
    throw "Could not find .env file at $EnvPath"
}

# Parse KEY=VALUE pairs from .env (ignoring comments and blank lines)
$EnvMap = @{}
foreach ($Line in Get-Content -Path $EnvPath) {
    $Trimmed = $Line.Trim()
    if (-not $Trimmed -or $Trimmed.StartsWith("#")) { continue }

    $Parts = $Trimmed -split "=", 2
    if ($Parts.Count -eq 2) {
        $Key = $Parts[0].Trim()
        $Val = $Parts[1].Trim().Trim('"').Trim("'")
        $EnvMap[$Key] = $Val
    }
}

$ClientId     = $EnvMap["SPOTIFY_CLIENT_ID"]
$ClientSecret = $EnvMap["SPOTIFY_CLIENT_SECRET"]
$RedirectUri  = if ($EnvMap.ContainsKey("SPOTIFY_REDIRECT_URI") -and $EnvMap["SPOTIFY_REDIRECT_URI"]) {
    $EnvMap["SPOTIFY_REDIRECT_URI"]
} else {
    "http://127.0.0.1:4321/callback"
}

if (-not $ClientId -or -not $ClientSecret) {
    throw "SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET must be set in $EnvPath"
}

$AuthUrl = "https://accounts.spotify.com/authorize?client_id=$([Uri]::EscapeDataString($ClientId))&response_type=code&redirect_uri=$([Uri]::EscapeDataString($RedirectUri))&scope=$([Uri]::EscapeDataString('user-read-recently-played user-read-currently-playing user-library-read'))"

Write-Host ""
Write-Host "1. Open this URL in your browser and authorize:" -ForegroundColor Cyan
Write-Host $AuthUrl
Write-Host ""
Write-Host "2. After redirecting to ${RedirectUri}?code=..., copy the code value." -ForegroundColor Cyan
$AuthCode = (Read-Host "Paste authorization code").Trim()

# Handle case where user pastes the full callback URL instead of just the code
if ($AuthCode -match "[?&]code=([^&]+)") {
    $AuthCode = [Uri]::UnescapeDataString($Matches[1])
}

if (-not $AuthCode) {
    throw "No authorization code provided."
}

$BasicAuth = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("${ClientId}:${ClientSecret}"))

$Response = Invoke-RestMethod -Uri "https://accounts.spotify.com/api/token" -Method Post -Headers @{
    Authorization = "Basic $BasicAuth"
} -Body @{
    grant_type   = "authorization_code"
    code         = $AuthCode
    redirect_uri = $RedirectUri
}

if (-not $Response.refresh_token) {
    throw "Spotify did not return a refresh_token."
}

Write-Host ""
Write-Host "New SPOTIFY_REFRESH_TOKEN:" -ForegroundColor Green
Write-Output $Response.refresh_token
Write-Host ""
Write-Host "Update SPOTIFY_REFRESH_TOKEN in your .env / .dev.vars and Cloudflare secrets." -ForegroundColor Yellow