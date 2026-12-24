# p199e.ps1 - c6535 CZ/SK: odkaz na clanek a154 Kniha jizd 2026 (Dalsi cteni + veta v sekci kniha jizd)
# Pouziti: powershell -ExecutionPolicy Bypass -File p199e.ps1 <cz|sk> <vstup-live.html> <vystup.html>
# ADD-only (zero-loss). STOP pri jakekoli neshode kotev.
param([string]$m,[string]$inp,[string]$out)
$ErrorActionPreference="Stop"
function D([string]$x){ [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($x)) }
function Hx([string]$p){ (Get-FileHash -Algorithm SHA256 $p).Hash.ToLower() }
function Cnt([string]$s,[string]$t){ $c=0;$i=0; while(($i=$s.IndexOf($t,$i,[StringComparison]::Ordinal)) -ge 0){$c++;$i+=$t.Length}; $c }
function Stop([string]$w){ Write-Host ("STOP: "+$w); exit 1 }
if($m -eq "cz"){
  $H=D "RGFsxaHDrSDEjXRlbsOt"
  $URL=D "aHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L2tuaWhhLWppemQtMjAyNi1rZG8tamktbXVzaS12ZXN0LWNvLW9ic2FodWplLWEtdnpvci1rZS1zdGF6ZW5pLWExNTQv"
  $T1A=D "S25paGEgasOtemQgMjAyNg=="
  $T1B=D "IOKAkyBrZG8gamkgbXVzw60gdsOpc3QsIGNvIG9ic2FodWplIGHCoHZ6b3IgdsKgRXhjZWx1IGtlIHN0YcW+ZW7DrS4="
  $BA=D "cMWZZWQgcMWZZWTDoW7DrW0gw7rEjWV0bsOtIHprb250cm9sdWp0ZQ=="
  $BE=D "cG9yYWRjZW0u"
  $T2A=D "IFZ6b3Iga25paHkgasOtemQgdsKgRXhjZWx1IHpkYXJtYSBhwqBwxZllaGxlZCwga2RvIGppIG11c8OtIHbDqXN0LCBuYWpkZXRlIHbCoMSNbMOhbmt1IA=="
  $T2L=D "S25paGEgasOtemQgMjAyNg=="
  $T2B=D "Lg=="
}
if($m -eq "sk"){
  $H=D "xI5hbMWhaWUgxI3DrXRhbmll"
  $URL=D "aHR0cHM6Ly93d3cudHJ1Y2ttYWxsLnNrL2tuaWhhLWphemQtMjAyNi1rdG8tanUtbXVzaS12aWVzdC1jby1vYnNhaHVqZS1hLXZ6b3ItbmEtc3RpYWhudXRpZS1hMTU0Lw=="
  $T1A=D "S25paGEgasOhemQgMjAyNg=="
  $T1B=D "IOKAkyBrdG8ganUgbXVzw60gdmllc8WlLCDEjW8gb2JzYWh1amUgYcKgdnpvciB2wqBFeGNlbGkgbmEgc3RpYWhudXRpZS4="
  $BA=D "UHJlZCBvZG92emRhbsOtbSBleHBvcnR1IFhMU1ggc2tvbnRyb2x1anRl"
  $BE=D "cG9yYWRjb20u"
  $T2A=D "IFZ6b3Iga25paHkgasOhemQgdsKgRXhjZWxpIHphZGFybW8gYcKgcHJlaMS+YWQsIGt0byBqdSBtdXPDrSB2aWVzxaUsIG7DoWpkZXRlIHbCoMSNbMOhbmt1IA=="
  $T2L=D "S25paGEgasOhemQgMjAyNg=="
  $T2B=D "Lg=="
}
if(-not $H){ Stop "mode musi byt cz nebo sk" }
$s=[IO.File]::ReadAllText($inp,[Text.Encoding]::UTF8)
Write-Host ("IN  sha256 "+(Hx $inp)+" znaku "+$s.Length)
if(-not $s.StartsWith("<!--EXPERTMODE-->")){ Stop "vstup nezacina <!--EXPERTMODE-->" }
if((Cnt $s "a154") -ne 0){ Stop "odkaz na a154 uz ve vstupu je" }
if((Cnt $s $H) -ne 1){ Stop ("nadpis Dalsi cteni pocet="+(Cnt $s $H)) }
$i=$s.IndexOf($H,[StringComparison]::Ordinal)
$li0=$s.IndexOf("<li",$i,[StringComparison]::Ordinal)
if($li0 -lt 0 -or ($li0-$i) -gt 3000){ Stop "za nadpisem neni <li do 3000 znaku" }
$liE=$s.IndexOf("</li>",$li0,[StringComparison]::Ordinal)
if($liE -lt 0){ Stop "chybi </li>" }
$liE+=5; $LI=$s.Substring($li0,$liE-$li0)
$liOpen=$LI.Substring(0,$LI.IndexOf(">")+1)
$aS=$LI.IndexOf("<a ",[StringComparison]::Ordinal)
if($aS -lt 0){ Stop "prvni polozka Dalsi cteni nema <a" }
$aOpen=$LI.Substring($aS,$LI.IndexOf(">",$aS)-$aS+1)
if($aOpen -notmatch 'href="[^"]*"'){ Stop "odkaz bez href" }
$aNew=[regex]::Replace($aOpen,'href="[^"]*"',('href="'+$URL+'"'))
$aNew=[regex]::Replace($aNew,'\s(target|rel)="[^"]*"','')
$newLI=$liOpen+$aNew+$T1A+"</a>"+$T1B+"</li>"
$s=$s.Substring(0,$liE)+$newLI+$s.Substring($liE)
if((Cnt $s $BA) -ne 1){ Stop ("kotva B pocet="+(Cnt $s $BA)) }
$k=$s.IndexOf($BA,[StringComparison]::Ordinal)
$p=$s.IndexOf($BE,$k,[StringComparison]::Ordinal)
if($p -lt 0 -or ($p-$k) -gt 300){ Stop "konec vety B neni do 300 znaku" }
$p+=$BE.Length
$ins=$T2A+'<a href="'+$URL+'">'+$T2L+"</a>"+$T2B
$s=$s.Substring(0,$p)+$ins+$s.Substring($p)
if((Cnt $s "a154") -ne 2){ Stop "vystup: a154 neni 2x" }
[IO.File]::WriteAllText($out,$s,(New-Object Text.UTF8Encoding($false)))
Write-Host ("OUT sha256 "+(Hx $out)+" znaku "+$s.Length+" | +li +veta OK")
Write-Host ("NOVA POLOZKA: "+$newLI)
