# s340 - obrazky 69ao (galerie + FTP) a 319 (ikony): galerie na sdilenou slozku BSSHOP, zbytek do %TEMP%\s340u, kontrola sha256, vysledek do schranky
try {
$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
$d='\\tdt0003\BSSHOP\Obrazky\trucky-v1'
$z=Join-Path $env:TEMP 's340.zip'; $u=Join-Path $env:TEMP 's340u'
iwr 'https://tagra.app/tools/bsadmin/s340/s340-obr.zip' -OutFile $z -UseBasicParsing
Expand-Archive $z $u -Force
if(-not (Test-Path $d)){ md $d | Out-Null }
$n=0; $g=0
foreach($l in gc (Join-Path $u 'sha256.txt')){ $p=$l.Trim() -split '\s+',2; if($p.Count -lt 2){continue}
 $f=Join-Path $u ($p[1] -replace '/','\')
 if((Get-FileHash $f).Hash.ToLower() -ne $p[0]){ throw ('sha ' + $p[1]) }
 $n++
 if($p[1] -like 'gal/*'){ $t=Join-Path $d (Split-Path $f -Leaf)
  if(Test-Path $t){ if((Get-FileHash $t).Hash.ToLower() -ne $p[0]){ throw ('uz existuje jiny ' + $t) } } else { Copy-Item $f $d }
  $g++ } }
if($n -ne 86 -or $g -ne 32){ throw ('pocet ' + $n + '/' + $g) }
Set-Clipboard ('OK s340 ' + $n + ' sha, galerie ' + $g + ' -> ' + $d + ' | ftp+ico: ' + $u)
} catch { Set-Clipboard ('CHYBA s340: ' + $_) }
