# Simple local preview server for the portfolio.
# Run: powershell -ExecutionPolicy Bypass -File .\serve.ps1
# Open: http://127.0.0.1:8799/

$root = $PSScriptRoot
$port = 8799
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
$listener.Start()

Write-Host ""
Write-Host "  Portfolio preview is running:" -ForegroundColor Green
Write-Host "  http://127.0.0.1:$port/" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Stop: Ctrl+C" -ForegroundColor DarkGray

function Get-Mime([string]$path) {
  switch ([System.IO.Path]::GetExtension($path).ToLowerInvariant()) {
    ".html"  { "text/html; charset=utf-8" }
    ".css"   { "text/css; charset=utf-8" }
    ".js"    { "application/javascript; charset=utf-8" }
    ".svg"   { "image/svg+xml" }
    ".png"   { "image/png" }
    ".jpg"   { "image/jpeg" }
    ".jpeg"  { "image/jpeg" }
    ".webp"  { "image/webp" }
    ".woff2" { "font/woff2" }
    ".xml"   { "application/xml; charset=utf-8" }
    ".txt"   { "text/plain; charset=utf-8" }
    default  { "application/octet-stream" }
  }
}

while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
    $requestLine = $reader.ReadLine()
    if ([string]::IsNullOrWhiteSpace($requestLine)) { $client.Close(); continue }

    while ($true) {
      $line = $reader.ReadLine()
      if ([string]::IsNullOrEmpty($line)) { break }
    }

    $parts = $requestLine -split " "
    $urlPath = if ($parts.Length -ge 2) { $parts[1] } else { "/" }
    $urlPath = $urlPath.Split("?")[0]
    $urlPath = [System.Uri]::UnescapeDataString($urlPath)
    if ($urlPath -eq "/") { $urlPath = "/index.html" }

    $relative = $urlPath.TrimStart("/") -replace "/", "\"
    $file = Join-Path $root $relative

    $status = "200 OK"
    if (-not (Test-Path $file -PathType Leaf)) {
      $status = "404 Not Found"
      $file = Join-Path $root "404.html"
    }

    if (Test-Path $file -PathType Leaf) {
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $mime = Get-Mime $file
    } else {
      $bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
      $mime = "text/plain; charset=utf-8"
      $status = "404 Not Found"
    }

    $header = "HTTP/1.1 $status`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
    $stream.Write($headerBytes, 0, $headerBytes.Length)
    $stream.Write($bytes, 0, $bytes.Length)
    $stream.Flush()
  } catch {
    # ignore and continue
  } finally {
    $client.Close()
  }
}
