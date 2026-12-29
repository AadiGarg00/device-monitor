$base = "http://localhost:3000/api"

function Send($method, $path, $body, $token) {
  $p = @{ Method = $method; Uri = "$base$path" }
  if ($token) { $p.Headers = @{ Authorization = "Bearer $token" } }
  if ($body) { $p.Body = ($body | ConvertTo-Json); $p.ContentType = "application/json" }
  Invoke-RestMethod @p
}

$ErrorActionPreference = "Stop"

$owner = (Send Post "/auth/login" @{ email = "test2@example.com"; password = "test12345" }).accessToken
$ravi  = (Send Post "/auth/login" @{ email = "ravi@example.com"; password = "test12345" }).accessToken

$group  = Send Post "/groups" @{ name = "Sharma Transport" } $owner
$invite = Send Post "/groups/$($group.id)/invitations" $null $owner
$null   = Send Post "/groups/join" @{ code = $invite.code; consent = $true } $ravi

$device = Send Post "/devices" @{ groupId = $group.id; name = "Ravi phone"; os = "android"; model = "Galaxy A55"; consent = $true } $ravi
"Device added: $($device.deviceId)"

Send Get "/devices?groupId=$($group.id)" $null $owner | ConvertTo-Json -Depth 4