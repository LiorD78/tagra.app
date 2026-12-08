# Jen cteni: co smi login 'shoptet' (serverove role, opravneni, mapovani ve VSECH databazich).
$c = New-Object System.Data.SqlClient.SqlConnection 'Server=TDT0003\POHODA;Integrated Security=True;Connect Timeout=10'; $c.Open()
function Rows($sql){ $m=$c.CreateCommand(); $m.CommandText=$sql; $r=$m.ExecuteReader(); $o=@(); while($r.Read()){ $v=@(); for($i=0;$i -lt $r.FieldCount;$i++){ $v+= [string]$r[$i] }; $o += ($v -join ' | ') }; $r.Close(); $o }
'== serverove role shoptet =='
Rows "SELECT g.name FROM sys.server_role_members r JOIN sys.server_principals m ON m.principal_id=r.member_principal_id JOIN sys.server_principals g ON g.principal_id=r.role_principal_id WHERE m.name='shoptet'"
'== serverova opravneni shoptet =='
Rows "SELECT p.permission_name, p.state_desc FROM sys.server_permissions p JOIN sys.server_principals s ON s.principal_id=p.grantee_principal_id WHERE s.name='shoptet'"
'== mapovani v databazich (vsechny ONLINE) =='
$dbs = Rows "SELECT name FROM sys.databases WHERE state_desc='ONLINE'"
foreach($d in $dbs){ $x = Rows "SELECT dp.name + ' role:' + ISNULL((SELECT STRING_AGG(rp.name, ',') FROM [$d].sys.database_role_members rm JOIN [$d].sys.database_principals rp ON rp.principal_id=rm.role_principal_id WHERE rm.member_principal_id=dp.principal_id),'-') FROM [$d].sys.database_principals dp JOIN sys.server_principals sp ON sp.sid=dp.sid WHERE sp.name='shoptet'"; if($x){ "$d : $x" } }
'== hotovo =='
$c.Close()
