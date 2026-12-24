# p224.ps1 - bal. 224: ulozeni karty podniku u nas = 99 Kc/mesic bez DPH (SK 3,90 EUR) - doplnit do a153 a p280923 (CZ+SK)
# Pouziti: v editoru 1. popisu (a153 = novinka, p280923 = produkt) Ctrl+A, Ctrl+C, pak:  .\p224.ps1 a153 cz   (a153|p280923, cz|sk)
# Kazdy hledany text musi byt v editoru prave 1x, jinak STOP a nic se nemeni. Vysledek je ve schrance + out-224-<target>-<lang>.txt
param([string]$target,[string]$lang)
$ErrorActionPreference='Stop'
function D($s){[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($s))}
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
$R=$null
if($target -eq 'a153' -and $lang -eq 'cz'){$R=New-Object System.Collections.ArrayList; [void]$R.Add(@('cHJvdm96IERvd25sb2FkIEJveCBSZW1vdGUgMTUwJm5ic3A7S8SNIGJleiBEUEggemEgdm96aWRsbyBhIG3Em3PDrWMuPC9saT4=','cHJvdm96IERvd25sb2FkIEJveCBSZW1vdGUgMTUwJm5ic3A7S8SNIGJleiBEUEggemEgdm96aWRsbyBhIG3Em3PDrWMsIHVsb8W+ZW7DrSBrYXJ0eSBwb2RuaWt1IHUgbsOhcyA5OSZuYnNwO0vEjSBiZXogRFBIIG3Em3PDrcSNbsSbLjwvbGk+')); [void]$R.Add(@('PHAgY2xhc3M9ImJjLWRlc2MiPmJleiBEUEggemEgdm96aWRsbyDigJMgaG90b3bDqSB2w71rYXp5IGEgcMWZZWhsZWQgcMWZZXN0dXBrxa8uPC9wPg==','PHAgY2xhc3M9ImJjLWRlc2MiPmJleiBEUEggemEgdm96aWRsbyDigJMgaG90b3bDqSB2w71rYXp5IGEgcMWZZWhsZWQgcMWZZXN0dXBrxa8uPC9wPgogICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzPSJiYy1wcmljZS1ub3RlIj5LIHRvbXUgdWxvxb5lbsOtIGthcnR5IHBvZG5pa3UgdSBuw6FzIDk5Jm5ic3A7S8SNIC8gbcSbc8OtYyBiZXogRFBILjwvcD4=')); [void]$R.Add(@('U2x1xb5iYSB2eWhvZG5vY2Vuw60gc3RvasOtIG9kIDI1MCZuYnNwO0vEjSBiZXogRFBIIHphIHZvemlkbG8gYSBtxJtzw61jLjwvcD4=','U2x1xb5iYSB2eWhvZG5vY2Vuw60gc3RvasOtIG9kIDI1MCZuYnNwO0vEjSBiZXogRFBIIHphIHZvemlkbG8gYSBtxJtzw61jLiBVbG/FvmVuw60ga2FydHkgcG9kbmlrdSB1IG7DoXMgc3RvasOtIDk5Jm5ic3A7S8SNIGJleiBEUEggbcSbc8OtxI1uxJsuPC9wPg==')); [void]$R.Add(@('U2x1xb5iYSB2eWhvZG5vY2Vuw60gc3RvasOtIG9kIDI1MCBLxI0gYmV6IERQSCB6YSB2b3ppZGxvIGEgbcSbc8OtYy4i','U2x1xb5iYSB2eWhvZG5vY2Vuw60gc3RvasOtIG9kIDI1MCBLxI0gYmV6IERQSCB6YSB2b3ppZGxvIGEgbcSbc8OtYy4gVWxvxb5lbsOtIGthcnR5IHBvZG5pa3UgdSBuw6FzIHN0b2rDrSA5OSBLxI0gYmV6IERQSCBtxJtzw63EjW7Emy4i'));}
if($target -eq 'a153' -and $lang -eq 'sk'){$R=New-Object System.Collections.ArrayList; [void]$R.Add(@('cHJldsOhZHprYSBEb3dubG9hZCBCb3ggUmVtb3RlIDUsOTAmbmJzcDvigqwgYmV6IERQSCB6YSB2b3ppZGxvIGEgbWVzaWFjLjwvbGk+','cHJldsOhZHprYSBEb3dubG9hZCBCb3ggUmVtb3RlIDUsOTAmbmJzcDvigqwgYmV6IERQSCB6YSB2b3ppZGxvIGEgbWVzaWFjLCB1bG/FvmVuaWUga2FydHkgcG9kbmlrdSB1IG7DoXMgMyw5MCZuYnNwO+KCrCBiZXogRFBIIG1lc2HEjW5lLjwvbGk+')); [void]$R.Add(@('PHAgY2xhc3M9ImJjLWRlc2MiPmJleiBEUEggemEgdm96aWRsbyDigJMgaG90b3bDqSB2w71rYXp5IGEgcHJlaMS+YWQgcHJpZXN0dXBrb3YuPC9wPg==','PHAgY2xhc3M9ImJjLWRlc2MiPmJleiBEUEggemEgdm96aWRsbyDigJMgaG90b3bDqSB2w71rYXp5IGEgcHJlaMS+YWQgcHJpZXN0dXBrb3YuPC9wPgogICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzPSJiYy1wcmljZS1ub3RlIj5LIHRvbXUgdWxvxb5lbmllIGthcnR5IHBvZG5pa3UgdSBuw6FzIDMsOTAmbmJzcDvigqwgLyBtZXNpYWMgYmV6IERQSC48L3A+')); [void]$R.Add(@('U2x1xb5iYSB2eWhvZG5vdGVuaWEgc3RvasOtIG9kIDksOTAmbmJzcDvigqwgYmV6IERQSCB6YSB2b3ppZGxvIGEgbWVzaWFjLjwvcD4=','U2x1xb5iYSB2eWhvZG5vdGVuaWEgc3RvasOtIG9kIDksOTAmbmJzcDvigqwgYmV6IERQSCB6YSB2b3ppZGxvIGEgbWVzaWFjLiBVbG/FvmVuaWUga2FydHkgcG9kbmlrdSB1IG7DoXMgc3RvasOtIDMsOTAmbmJzcDvigqwgYmV6IERQSCBtZXNhxI1uZS48L3A+')); [void]$R.Add(@('U2x1xb5iYSB2eWhvZG5vdGVuaWEgc3RvasOtIG9kIDksOTAg4oKsIGJleiBEUEggemEgdm96aWRsbyBhIG1lc2lhYy4i','U2x1xb5iYSB2eWhvZG5vdGVuaWEgc3RvasOtIG9kIDksOTAg4oKsIGJleiBEUEggemEgdm96aWRsbyBhIG1lc2lhYy4gVWxvxb5lbmllIGthcnR5IHBvZG5pa3UgdSBuw6FzIHN0b2rDrSAzLDkwIOKCrCBiZXogRFBIIG1lc2HEjW5lLiI='));}
if($target -eq 'p280923' -and $lang -eq 'cz'){$R=New-Object System.Collections.ArrayList; [void]$R.Add(@('S2FydHUgcG9kbmlrdSBtw6F0ZSB1bG/FvmVub3UgdSBuw6FzLiA8YQ==','S2FydHUgcG9kbmlrdSBtw6F0ZSB1bG/FvmVub3UgdSBuw6FzIHphIDk5Jm5ic3A7S8SNIGJleiBEUEggbcSbc8OtxI1uxJsuIDxh'));}
if($target -eq 'p280923' -and $lang -eq 'sk'){$R=New-Object System.Collections.ArrayList; [void]$R.Add(@('S2FydHUgcG9kbmlrdSBtw6F0ZSB1bG/FvmVuw7ogdSBuw6FzLiA8YQ==','S2FydHUgcG9kbmlrdSBtw6F0ZSB1bG/FvmVuw7ogdSBuw6FzIHphIDMsOTAmbmJzcDvigqwgYmV6IERQSCBtZXNhxI1uZS4gPGE='));}
if(-not $R){'STOP: pouziti .\p224.ps1 a153|p280923 cz|sk';exit 1}
$cur=Get-Clipboard -Raw
if(-not $cur){'STOP: schranka je prazdna';exit 1}
if(-not $cur.TrimStart().StartsWith('<!--EXPERTMODE-->')){'STOP: obsah nezacina EXPERTMODE (neni to cely 1. popis?)';exit 1}
if($cur.Contains('K tomu ulo') -or $cur.Contains('za 99&nbsp;K') -or $cur.Contains('za 3,90&nbsp;') -or $cur.Contains('stoj'+[char]0x00ED+' 99')){'STOP: zmena uz je v editoru (nasazeno driv?) - nic nevkladat';exit 1}
$nl="`n"; if($cur.Contains("`r`n")){$nl="`r`n"}
$out=$cur
foreach($p in $R){
  $o=(D $p[0]).Replace("`n",$nl); $n=(D $p[1]).Replace("`n",$nl)
  $k=C $out $o
  if($k -ne 1){'STOP: text nenalezen presne 1x ('+$k+'x): '+$o.Substring(0,[Math]::Min(60,$o.Length));exit 1}
  $i=$out.IndexOf($o); $out=$out.Substring(0,$i)+$n+$out.Substring($i+$o.Length)
}
foreach($t in 'div','section','a','p','span','li','ul','details','script','style'){
  $d1=(C $cur ('<'+$t+'>'))+(C $cur ('<'+$t+' '))-(C $cur ('</'+$t+'>'))
  $d2=(C $out ('<'+$t+'>'))+(C $out ('<'+$t+' '))-(C $out ('</'+$t+'>'))
  if($d1 -ne $d2){'STOP: bilance '+$t+' se zmenila';exit 1}
}
if($lang -eq 'sk'){ foreach($ch in [char]0x0159,[char]0x0158,[char]0x011B,[char]0x011A,[char]0x016F,[char]0x016E){ if((C $out ([string]$ch)) -ne (C $cur ([string]$ch))){'STOP: SK gate - pribyl cesky znak';exit 1} } }
'IN '+$cur.Length+'  OUT '+$out.Length+'  zmen '+$R.Count+'  sha '+(Hx $out).Substring(0,12)
$utf8=New-Object Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $PWD ('out-224-'+$target+'-'+$lang+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - upraveny 1. popis je ve schrance (Ctrl+A, Ctrl+V v editoru, OK)'
