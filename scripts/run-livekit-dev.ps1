$ErrorActionPreference = "Stop"

# LiveKit linking (Windows PowerShell) - EDIT THESE VALUES LOCALLY, DO NOT COMMIT
if (-not $env:LIVEKIT_WS_URL) { $env:LIVEKIT_WS_URL = "wss://your-livekit-host" }
if (-not $env:LIVEKIT_API_KEY) { $env:LIVEKIT_API_KEY = "<your_livekit_api_key>" }
if (-not $env:LIVEKIT_API_SECRET) { $env:LIVEKIT_API_SECRET = "<your_livekit_api_secret>" }

# Required app envs (edit as needed)
$env:PORT = "4000"
$env:MONGO_URI = $env:MONGO_URI -or "mongodb://127.0.0.1:27017/genz_live"
$env:MONGO_DB = $env:MONGO_DB -or "genz_live"
$env:JWT_SECRET = $env:JWT_SECRET -or "replace_me_secure"
$env:ADMIN_EMAIL = "wilsonwaigwa@gmail.com"
$env:CORS_ORIGIN = "http://localhost:8081,http://localhost:19006"
$env:PLATFORM_COMMISSION = $env:PLATFORM_COMMISSION -or "0.3"
$env:USD_TO_KES = $env:USD_TO_KES -or "129.0"

Write-Host "Starting backend with LiveKit env..."
npm run dev

