# v210.ps1 - bal. 210: vymena CZ videi za SK na truckmall.sk (ASCII only)
# v210.ps1 save <tag>  : schranka -> src-<tag>.html (doplni <!--EXPERTMODE--> na r.1, kdyz chybi), vypise pocty ID
# v210.ps1 fix <tag>   : src-<tag>.html -> out-<tag>.html: vymena ID, VideoObject (name/description/uploadDate/duration z meta-210.json), kontroly, do schranky
param([string]$mode, [string]$tag)
Set-Location $PSScriptRoot
$u8 = New-Object System.Text.UTF8Encoding($false)
$meta = [IO.File]::ReadAllText((Join-Path $PSScriptRoot "meta-210.json"), $u8) | ConvertFrom-Json
$ids = @("sBlhuauz84k", "ExwPEJfkJPw", "4iLykzriGAk", "_kCFmvGvOoA")
function Cnt($t) { ($ids | ForEach-Object { $_ + "=" + ([regex]::Matches($t, [regex]::Escape($_))).Count }) -join " " }
if ($mode -eq "save") {
  $c = Get-Clipboard -Raw
  if (-not $c) { Write-Host "CHYBA: schranka prazdna"; exit 1 }
  if (-not $c.StartsWith("<!--EXPERTMODE-->")) { $c = "<!--EXPERTMODE-->`n" + $c; Write-Host "EXPERTMODE doplnen" }
  [IO.File]::WriteAllText((Join-Path $PSScriptRoot ("src-" + $tag + ".html")), $c, $u8)
  Write-Host ("ULOZENO src-" + $tag + ".html " + $c.Length + " zn.; " + (Cnt $c) + "; VideoObject=" + ([regex]::Matches($c, 'VideoObject')).Count)
  exit 0
}
if ($mode -eq "fix") {
  $t = [IO.File]::ReadAllText((Join-Path $PSScriptRoot ("src-" + $tag + ".html")), $u8)
  $t = $t.Replace("sBlhuauz84k", $meta.old.sBlhuauz84k).Replace("ExwPEJfkJPw", $meta.old.ExwPEJfkJPw)
  $re = [regex]'(?s)(<script type="application/ld\+json">)(.*?)(</script>)'
  $nvo = 0
  foreach ($m in $re.Matches($t)) {
    $body = $m.Groups[2].Value
    if ($body -notmatch 'VideoObject') { continue }
    $j = $body.Replace([char]0xa0, ' ') | ConvertFrom-Json
    $stack = New-Object System.Collections.Stack; $stack.Push($j)
    while ($stack.Count -gt 0) {
      $o = $stack.Pop()
      if ($o -is [System.Array]) { foreach ($x in $o) { $stack.Push($x) }; continue }
      if ($o -isnot [System.Management.Automation.PSCustomObject]) { continue }
      if ($o.'@type' -eq 'VideoObject') {
        $o.name = $meta.name; $o.description = $meta.description; $o.uploadDate = $meta.uploadDate
        if ($o.PSObject.Properties['duration']) { $o.duration = $meta.duration } else { $o | Add-Member -NotePropertyName duration -NotePropertyValue $meta.duration }
        $nvo++
      }
      foreach ($p in $o.PSObject.Properties) { if ($p.Value -ne $null) { $stack.Push($p.Value) } }
    }
    $nb = $j | ConvertTo-Json -Depth 50
    $t = $t.Replace($m.Value, $m.Groups[1].Value + $nb + $m.Groups[3].Value)
  }
  Write-Host ("VideoObject upraveno: " + $nvo)
  $bad = 0
  foreach ($m in $re.Matches($t)) { try { $null = $m.Groups[2].Value.Replace([char]0xa0, ' ') | ConvertFrom-Json } catch { $bad++ } }
  Write-Host ("JSON-LD bloku: " + $re.Matches($t).Count + ", neparsuje: " + $bad)
  Write-Host ("ID: " + (Cnt $t))
  $old = ([regex]::Matches($t, 'sBlhuauz84k|ExwPEJfkJPw')).Count
  $cz = ([regex]::Matches($t, 'www\.truckmall\.cz')).Count
  Write-Host ("stara ID: " + $old + "; odkazy truckmall.cz: " + $cz + "; EXPERTMODE r1: " + $t.StartsWith("<!--EXPERTMODE-->"))
  if ($old -ne 0 -or $bad -ne 0 -or $nvo -lt 1) { Write-Host "CHYBA - schranka NEZMENENA"; exit 1 }
  $f = Join-Path $PSScriptRoot ("out-" + $tag + ".html")
  [IO.File]::WriteAllText($f, $t, $u8)
  Set-Clipboard -Value $t
  $sha = (Get-FileHash $f -Algorithm SHA256).Hash.Substring(0, 12)
  Write-Host ("OK out-" + $tag + ".html " + $t.Length + " zn., sha " + $sha + " -> VE SCHRANCE")
  exit 0
}
Write-Host "pouziti: v210.ps1 save|fix <tag>"
