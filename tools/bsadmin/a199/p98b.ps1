# p98b.ps1 - bal. 98b: Horni informacni lista - tmx-lista-<lang>.js ?v= -> 20261204a (skryti vyrobce Truck Shop)
# Pouziti: v editoru Horni informacni lista Ctrl+A, Ctrl+C, pak: b ps p98b cz   (nebo sk); vysledek je ve schrance
param([string]$lang)
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
if($lang -eq 'cz'){$old='tmx-lista-cz.js?v=20261117a'}elseif($lang -eq 'sk'){$old='tmx-lista-sk.js?v=20261130a'}else{'STOP: jazyk cz nebo sk';exit 1}
$new='tmx-lista-'+$lang+'.js?v=20261204a'
$utf8=New-Object Text.UTF8Encoding($false)
$in=Get-Clipboard -Raw
if(-not $in){'STOP: schranka je prazdna';exit 1}
'IN  delka '+$in.Length+' sha '+(Hx $in).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('zaloha-98b-'+$lang+'.txt')),$in,$utf8)
if((C $in 'tagra.app/assets/truckmall/') -lt 1){'STOP: ve schrance neni horni lista';exit 1}
$n=C $in $old; if($n -ne 1){'STOP: '+$old+' nalezeno '+$n+'x (ocekavano 1x)';exit 1}
$out=$in.Replace($old,$new)
if($in.Length -ne $out.Length){'STOP: delka';exit 1}
'  '+$old+' -> '+$new
'OUT delka '+$out.Length+' sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-98b-'+$lang+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - vysledek je ve schrance'
