# Jen cteni: vsechny databaze TDT CZ (StwPh_27381269*) s datem vytvoreni + kdo ma pristup (uzivatele v DB) pro loginy shoptet/bssql/usrStwPh.
$cs = 'Server=TDT0003\POHODA;Integrated Security=True;Connect Timeout=10'
$c = New-Object System.Data.SqlClient.SqlConnection $cs; $c.Open()
function Q($sql){ $m=$c.CreateCommand(); $m.CommandText=$sql; $t=New-Object System.Data.DataTable; $t.Load($m.ExecuteReader()); $t | Format-Table -AutoSize | Out-String -Width 200 }
'== databaze (nejnovejsi) =='
Q "SELECT TOP 8 name, CONVERT(varchar(10),create_date,120) AS vytvorena, state_desc FROM sys.databases WHERE name LIKE 'StwPh%' ORDER BY create_date DESC"
'== kam ma pristup login shoptet (po databazich StwPh, 2025+) =='
$dbs = @(); $m=$c.CreateCommand(); $m.CommandText="SELECT name FROM sys.databases WHERE name LIKE 'StwPh%' AND create_date >= '2025-01-01' AND state_desc='ONLINE'"; $r=$m.ExecuteReader(); while($r.Read()){ $dbs += $r[0] }; $r.Close()
foreach($d in $dbs){ $m=$c.CreateCommand(); $m.CommandText="SELECT dp.name FROM [$d].sys.database_principals dp JOIN sys.server_principals sp ON sp.sid=dp.sid WHERE sp.name IN ('shoptet','bssql','usrStwPh')"; $r=$m.ExecuteReader(); $n=@(); while($r.Read()){ $n+=$r[0] }; $r.Close(); "$d : " + ($n -join ', ') }
$c.Close()
