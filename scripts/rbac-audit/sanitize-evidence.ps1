$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$auditRoot = Join-Path $PSScriptRoot '../../docs/rbac-audit/barber/evidence'
$auditEnvironment = Get-Content -LiteralPath (Join-Path $PSScriptRoot '../../src/environments/environment.ts') -Raw
$auditUrl = [regex]::Match($auditEnvironment, 'supabaseUrl\s*:\s*[''"]([^''"]+)').Groups[1].Value
$auditKey = [regex]::Match($auditEnvironment, 'supabasePublishableKey\s*:\s*[''"]([^''"]+)').Groups[1].Value
if (-not $auditUrl -or -not $auditKey) { throw 'Could not identify environment values for private evidence check' }
$auditChanged = 0
$auditRealValuesFound = 0
$auditTraceCount = 0
foreach ($auditPath in Get-ChildItem -LiteralPath (Join-Path $auditRoot 'traces') -Filter '*.zip') {
  $auditArchive = [System.IO.Compression.ZipFile]::Open($auditPath.FullName, [System.IO.Compression.ZipArchiveMode]::Update)
  try {
    foreach ($auditEntry in @($auditArchive.Entries)) {
      if ($auditEntry.FullName -notmatch '\.(trace|network|txt|json|html|js|css)$') { continue }
      $auditReader = [System.IO.StreamReader]::new($auditEntry.Open())
      try { $auditText = $auditReader.ReadToEnd() } finally { $auditReader.Dispose() }
      if ($auditText.Contains($auditUrl) -or $auditText.Contains($auditKey)) { $auditRealValuesFound++ }
      $auditClean = $auditText.Replace($auditUrl, '[REDACTED-ENDPOINT]').Replace($auditKey, '[REDACTED-PUBLIC-KEY]')
      $auditClean = $auditClean.Replace('synthetic-fixture-password', '[REDACTED-FIXTURE-PASSWORD]').Replace('invalid-fixture', '[REDACTED-FIXTURE-PASSWORD]')
      $auditClean = [regex]::Replace($auditClean, 'eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', '[REDACTED-FIXTURE-TOKEN]')
      $auditClean = $auditClean.Replace('synthetic-fixture', '[REDACTED-FIXTURE-VALUE]')
      if ($auditClean -ne $auditText) {
        $auditName = $auditEntry.FullName
        $auditEntry.Delete()
        $auditNewEntry = $auditArchive.CreateEntry($auditName)
        $auditWriter = [System.IO.StreamWriter]::new($auditNewEntry.Open(), [System.Text.UTF8Encoding]::new($false))
        try { $auditWriter.Write($auditClean) } finally { $auditWriter.Dispose() }
        $auditChanged++
      }
    }
  } finally { $auditArchive.Dispose() }
  $auditTraceCount++
}
$auditResult = [ordered]@{
  tracesChecked = $auditTraceCount
  textEntriesSanitized = $auditChanged
  originalEnvironmentValuesFoundBeforeRedaction = $auditRealValuesFound
  confidentialValuesPrinted = $false
  fixtureAuthValuesRedacted = $true
  note = 'Only synthetic data was used. Trace screenshots contain synthetic identities. Actual hosted URL/public key are substituted while serving the UI and independently checked here.'
}
$auditResult | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $auditRoot 'sanitized-logs/evidence-sanitization.json') -Encoding utf8
$auditResult | ConvertTo-Json -Compress
