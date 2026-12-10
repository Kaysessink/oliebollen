# Save as: convert-qr.ps1 in your project folder
# Run: .\convert-qr.ps1

$inputFolder = ".\QR-codes"
$outputFile  = ".\qr-codes.json"

# Structure: 1.10 has 1-10, 1.20 has 1-9 + custom
$structure = @{
  "1.10" = 1..10
  "1.20" = @(1..9, "custom")
}

$result = @{}

foreach ($price in $structure.Keys) {
    $result[$price] = @{}
    foreach ($qty in $structure[$price]) {
        $fileName = "$price-$qty.jpeg"
        $filePath = Join-Path $inputFolder $fileName

        if (Test-Path $filePath) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $base64 = [Convert]::ToBase64String($bytes)
            $dataUrl = "data:image/jpeg;base64,$base64"
            $result[$price][$qty.ToString()] = $dataUrl
            Write-Host "✅ $fileName → base64 ($($dataUrl.Length) chars)"
        } else {
            $result[$price][$qty.ToString()] = "MISSING: $fileName"
            Write-Warning "❌ Missing: $fileName"
        }
    }
}

# Convert to JSON with proper formatting
$json = $result | ConvertTo-Json -Depth 4
$json | Set-Content -Path $outputFile -Encoding UTF8

Write-Host "`n🎉 Done! Written to $outputFile"
Write-Host "File size: $([System.IO.FileInfo]::new($outputFile).Length) bytes"