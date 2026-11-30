# p130.ps1 - bal. 130: Horni informacni lista - tmx-lista-<lang>.css ?v=20261130a -> 20261130b
# Pouziti: v editoru Horni informacni lista Ctrl+A, Ctrl+C, pak: powershell -ep bypass -f .\p130.ps1 cz   (nebo sk)
param([string]$lang)
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
if($lang -ne 'cz' -and $lang -ne 'sk'){'STOP: jazyk cz nebo sk';exit 1}
$old='tmx-lista-'+$lang+'.css?v=20261130a';$new='tmx-lista-'+$lang+'.css?v=20261130b'
$utf8=New-Object Text.UTF8Encoding($false)
$in=Get-Clipboard -Raw
if(-not $in){'STOP: schranka je prazdna';exit 1}
'IN  delka '+$in.Length+' sha '+(Hx $in).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('zaloha-130-'+$lang+'.txt')),$in,$utf8)
if((C $in 'tagra.app/assets/truckmall/') -lt 1){'STOP: ve schrance neni horni lista';exit 1}
$n=C $in $old; if($n -ne 1){'STOP: '+$old+' nalezeno '+$n+'x (ocekavano 1x)';exit 1}
$out=$in.Replace($old,$new)
if($in.Length -ne $out.Length){'STOP: delka';exit 1}
'  '+$old+' -> '+$new
'OUT delka '+$out.Length+' sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-130-'+$lang+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - vysledek je ve schrance'
