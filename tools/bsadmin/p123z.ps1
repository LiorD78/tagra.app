# p123z.ps1 - bal. 123 (fanfary zvuk): vlozi komponentu Play v1 do HERO popisu (za stitky) CZ/SK
# Pouziti: v editoru 1. popisu produktu Ctrl+A, Ctrl+C, pak:  powershell -ep bypass -f .\p123z.ps1 <cz|sk> <id>   napr. cz 223806
# Vlozi .tmx-snd do HERO za div.chips (crew 3:0 B). Jinak STOP a schranka beze zmeny.
param([string]$lang,[string]$id)
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
function U($s){[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($s))}
if($lang -ne 'cz' -and $lang -ne 'sk'){'STOP: jazyk cz nebo sk';exit 1}
$ok=@('223806','285269','285270','347910','230951')
if($ok -notcontains $id){'STOP: id '+$id+' neni v seznamu 123 (223806 285269 285270 347910 230951)';exit 1}
$utf8=New-Object Text.UTF8Encoding($false)
$in=Get-Clipboard -Raw
if(-not $in){'STOP: schranka je prazdna';exit 1}
'IN  delka '+$in.Length+' sha '+(Hx $in).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('zaloha-123z-'+$lang+'-'+$id+'.txt')),$in,$utf8)
if(-not $in.TrimStart().StartsWith('<!--EXPERTMODE-->')){'STOP: nezacina EXPERTMODE';exit 1}
if((C $in 'tmx-snd') -ne 0){'STOP: komponenta tmx-snd uz v popisu je';exit 1}
# texty (UTF-8 base64 kvuli diakritice v PS 5.1)
if($lang -eq 'cz'){
 $k=U 'WnZ1ayBmYW5mw6FyeQ=='            # Zvuk fanfary
 $t=U 'UG9zbGVjaG7Em3RlIHNpLCBqYWsgdHJvdWLDrQ=='   # Poslechnete si, jak troubi
 $ap=U 'UMWZZWhyw6F0IHp2dWsgZmFuZsOhcnk='   # Prehrat zvuk fanfary
 $as=U 'WmFzdGF2aXQgenZ1ayBmYW5mw6FyeQ=='   # Zastavit zvuk fanfary
 $cdn='https://cdn.truckmall.cz'
}else{
 $k=U 'WnZ1ayBmYW5mw6FyeQ=='            # Zvuk fanfary
 $t=U 'Vnlwb8SNdWp0ZSBzaSwgYWtvIHRyw7piaQ=='       # Vypocujte si, ako trubi
 $ap=U 'UHJlaHJhxaUgenZ1ayBmYW5mw6FyeQ=='   # Prehrat zvuk fanfary
 $as=U 'WmFzdGF2acWlIHp2dWsgZmFuZsOhcnk='   # Zastavit zvuk fanfary
 $cdn='https://cdn.truckmall.sk'
}
$src=$cdn+'/data/user-content/zvuky/zvuk-fanfara-p'+$id+'-v1.mp3'
# misto: HERO pod stitky (div.chips) - crew 3:0 B, 30.11.2026
$wr='<div id="tmxP'+$id+'"'
if((C $in $wr) -ne 1){'STOP: wrapper tmxP'+$id+' nenalezen 1x';exit 1}
if((C $in '<div class="chips">') -ne 1){'STOP: div.chips nenalezen prave 1x';exit 1}
$c0=$in.IndexOf('<div class="chips">')
$c1=$in.IndexOf('</div>',$c0)
if($c1 -lt 0){'STOP: chips bez </div>';exit 1}
$chips=$in.Substring($c0,$c1-$c0)
if($chips.IndexOf('<div',5) -ge 0){'STOP: v chips je vnoreny div';exit 1}
if($c0 -lt $in.IndexOf($wr) -or $in.IndexOf('class="xp"') -lt $c0){'STOP: chips neni v hero (pred .xp)';exit 1}
$ins=$c1+6
$ls=$in.LastIndexOf("`n",$c0)+1; $ind=$in.Substring($ls,$c0-$ls); if($ind.Trim() -ne ''){$ind=''}
$h2txt='hero (za chips)'; $stag='hero'
$comp=@"
<!-- bal. 123 (30.11.2026): zvuk fanfary - komponenta Play v1, MP3 na FTP user-content/zvuky -->
<style type="text/css">
.tmx-snd{--b1:#0b2c4a;--b2:#134a8e;--b3:#1f5fa6;--bg:linear-gradient(180deg,#f5f9fc 0%,#eaf3f8 35%,#dcecf6 70%,#eef5f9 100%);display:flex;align-items:center;gap:22px;max-width:560px;margin:18px 0 0;padding:20px 24px;border-radius:24px;background:var(--bg);font-family:'PT Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;box-shadow:0 6px 24px rgba(11,44,74,.10);}
.tmx-snd-btn{position:relative;flex:0 0 auto;width:96px;height:96px;border:0;border-radius:50%;cursor:pointer;background:linear-gradient(140deg,var(--b3) 0%,var(--b2) 55%,var(--b1) 100%);box-shadow:0 10px 26px rgba(19,74,142,.38);display:flex;align-items:center;justify-content:center;transition:transform .15s ease;}
.tmx-snd-btn:hover{transform:scale(1.05);}
.tmx-snd-btn:focus-visible{outline:3px solid #6E9B12;outline-offset:4px;}
.tmx-snd-btn svg.ic{width:38px;height:38px;fill:#fff;position:relative;z-index:2;}
.tmx-snd-btn .ic-stop{display:none;}
.tmx-snd.is-on .tmx-snd-btn .ic-play{display:none;}
.tmx-snd.is-on .tmx-snd-btn .ic-stop{display:block;}
.tmx-snd-btn .ring{position:absolute;inset:-6px;width:108px;height:108px;transform:rotate(-90deg);}
.tmx-snd-btn .ring circle{fill:none;stroke:#6E9B12;stroke-width:5;stroke-linecap:round;stroke-dasharray:320;stroke-dashoffset:320;}
.tmx-snd.is-on .tmx-snd-btn::after{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid rgba(31,95,166,.45);animation:tmxPulse 1.1s ease-out infinite;}
@keyframes tmxPulse{from{transform:scale(1);opacity:1}to{transform:scale(1.45);opacity:0}}
.tmx-snd-txt{flex:1 1 auto;min-width:0;}
.tmx-snd p.tmx-snd-k{font-size:13px!important;line-height:1.3!important;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--b3)!important;margin:0 0 4px!important;}
.tmx-snd p.tmx-snd-t{font-size:20px!important;font-weight:800;color:var(--b1)!important;margin:0 0 10px!important;line-height:1.2!important;}
.tmx-snd-eq{display:flex;align-items:flex-end;gap:4px;height:28px;}
.tmx-snd-eq i{display:block;width:6px;height:6px;border-radius:3px;background:var(--b2);opacity:.35;}
.tmx-snd.is-on .tmx-snd-eq i{opacity:1;animation:tmxEq .6s ease-in-out infinite alternate;}
.tmx-snd-eq i:nth-child(2n){animation-delay:.15s}.tmx-snd-eq i:nth-child(3n){animation-delay:.3s}.tmx-snd-eq i:nth-child(5n){animation-delay:.45s}
@keyframes tmxEq{from{height:6px}to{height:28px}}
@media (max-width:600px){.tmx-snd{gap:16px;padding:16px;margin:16px 0 0;}.tmx-snd-btn{width:80px;height:80px;}.tmx-snd-btn .ring{width:92px;height:92px;}.tmx-snd p.tmx-snd-t{font-size:17px!important;}}
@media (prefers-reduced-motion:reduce){.tmx-snd *{animation:none!important;transition:none!important;}}
</style>
<div class="tmx-snd" data-src="$src" data-l-play="$ap" data-l-stop="$as">
	<button type="button" class="tmx-snd-btn" aria-label="$ap" onclick="tmxSnd(this)">
		<svg class="ring" viewBox="0 0 108 108" aria-hidden="true"><circle cx="54" cy="54" r="51"></circle></svg>
		<svg class="ic ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"></path></svg>
		<svg class="ic ic-stop" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"></rect></svg>
	</button>
	<div class="tmx-snd-txt">
		<p class="tmx-snd-k">$k</p>
		<p class="tmx-snd-t">$t</p>
		<div class="tmx-snd-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
	</div>
</div>
<script type="text/javascript">
function tmxSnd(btn){var box=btn.closest('.tmx-snd');var a=box._a;var lp=box.getAttribute('data-l-play'),ls=box.getAttribute('data-l-stop');if(!a){a=box._a=new Audio(box.getAttribute('data-src'));a.preload='none';var c=btn.querySelector('.ring circle');a.ontimeupdate=function(){if(a.duration){c.style.strokeDashoffset=320-320*(a.currentTime/a.duration);}};a.onended=function(){box.classList.remove('is-on');c.style.strokeDashoffset=320;btn.setAttribute('aria-label',lp);};}
if(box.classList.contains('is-on')){a.pause();a.currentTime=0;a.onended();return;}
var all=document.querySelectorAll('.tmx-snd.is-on');for(var i=0;i<all.length;i++){if(all[i]._a){all[i]._a.pause();all[i]._a.currentTime=0;all[i]._a.onended();}}
box.classList.add('is-on');btn.setAttribute('aria-label',ls);var p=a.play();if(p&&p.catch){p.catch(function(){a.onended();});}}
</script>

"@
$comp=$comp -replace "`r`n","`n"
if($in.Contains("`r`n")){$comp=$comp -replace "`n","`r`n"}
$nl="`n"; if($in.Contains("`r`n")){$nl="`r`n"}
$out=$in.Substring(0,$ins)+$nl+$comp.TrimEnd()+$in.Substring($ins)
foreach($tg in 'div','section','a','p','span','h2','h3','ul','li','details','table','button','svg'){
  $d1=([regex]::Matches($in,'<'+$tg+'[\s>]')).Count-(C $in ('</'+$tg+'>'))
  $d2=([regex]::Matches($out,'<'+$tg+'[\s>]')).Count-(C $out ('</'+$tg+'>'))
  if($d1 -ne $d2){'STOP: bilance '+$tg+' se zmenila';exit 1}
}
if(((C $out '<script')-(C $out '</script>')) -ne ((C $in '<script')-(C $in '</script>'))){'STOP: bilance script';exit 1}
if(((C $out '<style')-(C $out '</style>')) -ne ((C $in '<style')-(C $in '</style>'))){'STOP: bilance style';exit 1}
if((C $out 'tmx-snd-btn') -lt 1 -or (C $out $src) -ne 1){'STOP: komponenta';exit 1}
if($lang -eq 'sk'){ foreach($ch in [char]0x0159,[char]0x011B,[char]0x016F){ if($comp.IndexOf($ch) -ge 0){'STOP: SK gate r/e/u v komponente';exit 1} } }
'sekce: '+$stag+'  h2: '+$h2txt
'SRC '+$src
'OUT delka '+$out.Length+' (+'+($out.Length-$in.Length)+') sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-123z-'+$lang+'-'+$id+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - vysledek je ve schrance'
