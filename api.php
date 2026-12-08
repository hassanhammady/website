<?php
// Attendance Tracker - server storage. Upload this file next to attendance-app.html.
// It creates a "data" folder beside itself and keeps all attendance data there.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// SHA-256 of "att|<password>". Password is currently: Hmdy@123
const PW_HASH = '9d87f3ec6f3d5b0c91fee4c579d346b73cdc00c0a22bead6ef8ae2e5df7a23f9';

function out($code, $arr) {
    http_response_code($code);
    echo json_encode($arr, JSON_UNESCAPED_UNICODE);
    exit;
}
function okid($s) { return is_string($s) && preg_match('/^[A-Za-z0-9_-]{1,40}$/', $s); }
function cleanEmp($e) {
    if (!is_array($e) || !okid($e['id'] ?? null) || !is_string($e['name'] ?? null)) return null;
    $name = trim($e['name']);
    if ($name === '') return null;
    $days = [];
    foreach ((is_array($e['days'] ?? null) ? $e['days'] : []) as $x) {
        if (is_int($x) && $x >= 0 && $x <= 6) $days[] = $x;
    }
    return ['id' => $e['id'], 'name' => mb_substr($name, 0, 100), 'days' => array_values(array_unique($days))];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') out(200, ['ok' => true, 'message' => 'api.php is working']);
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) out(400, ['error' => 'bad request']);
if (!hash_equals(PW_HASH, hash('sha256', 'att|' . (string)($in['pw'] ?? '')))) {
    sleep(1);
    out(401, ['error' => 'auth']);
}

$op = is_array($in['op'] ?? null) ? $in['op'] : [];
$t = $op['t'] ?? 'load';

$dir = __DIR__ . '/data';
if (!is_dir($dir) && !@mkdir($dir, 0755, true)) out(500, ['error' => 'cannot create data folder']);
if (!file_exists($dir . '/.htaccess')) {
    @file_put_contents($dir . '/.htaccess', "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
}
if (!file_exists($dir . '/index.html')) @file_put_contents($dir . '/index.html', '');

$HDR = "<?php http_response_code(403); exit; ?>\n";   // data files cannot be read through the web
$file = $dir . '/attendance-data.php';
$fh = @fopen($file, 'c+');
if (!$fh) out(500, ['error' => 'cannot open data file']);
flock($fh, LOCK_EX);

$raw = stream_get_contents($fh);
$nl = strpos($raw, "\n");
$S = json_decode($nl === false ? '' : substr($raw, $nl + 1), true);
if (!is_array($S)) $S = [];
$S['emps'] = (isset($S['emps']) && is_array($S['emps'])) ? array_values($S['emps']) : [];
$S['rec'] = (isset($S['rec']) && is_array($S['rec'])) ? $S['rec'] : [];
$changed = false;

switch ($t) {
    case 'mark':
        $d = $op['date'] ?? ''; $id = $op['id'] ?? ''; $v = $op['v'] ?? null;
        if (!is_string($d) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) || !okid($id)) break;
        if ($v === 'P' || $v === 'A') {
            if (!isset($S['rec'][$d]) || !is_array($S['rec'][$d])) $S['rec'][$d] = [];
            $S['rec'][$d][$id] = $v;
        } else {
            if (isset($S['rec'][$d])) {
                unset($S['rec'][$d][$id]);
                if (empty($S['rec'][$d])) unset($S['rec'][$d]);
            }
        }
        $changed = true;
        break;

    case 'emp_set':
        $e = cleanEmp($op['emp'] ?? null);
        if (!$e) break;
        $found = false;
        foreach ($S['emps'] as $i => $x) {
            if (($x['id'] ?? '') === $e['id']) { $S['emps'][$i] = $e; $found = true; }
        }
        if (!$found) $S['emps'][] = $e;
        $changed = true;
        break;

    case 'emp_del':
        $id = $op['id'] ?? '';
        if (!okid($id)) break;
        $S['emps'] = array_values(array_filter($S['emps'], function ($x) use ($id) { return ($x['id'] ?? '') !== $id; }));
        foreach (array_keys($S['rec']) as $d) {
            unset($S['rec'][$d][$id]);
            if (empty($S['rec'][$d])) unset($S['rec'][$d]);
        }
        $changed = true;
        break;

    case 'del_months':
        $months = [];
        foreach ((is_array($op['months'] ?? null) ? $op['months'] : []) as $m) {
            if (is_string($m) && preg_match('/^\d{4}-\d{2}$/', $m)) $months[] = $m;
        }
        foreach (array_keys($S['rec']) as $d) {
            if (in_array(substr($d, 0, 7), $months, true)) unset($S['rec'][$d]);
        }
        $changed = true;
        break;

    case 'restore':
        $data = $op['data'] ?? null;
        if (!is_array($data)) break;
        $emps = [];
        foreach ((is_array($data['emps'] ?? null) ? $data['emps'] : []) as $e) {
            $c = cleanEmp($e);
            if ($c) $emps[] = $c;
        }
        $rec = [];
        foreach ((is_array($data['rec'] ?? null) ? $data['rec'] : []) as $d => $m) {
            if (!is_string($d) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) || !is_array($m)) continue;
            foreach ($m as $id => $v) {
                if (okid((string)$id) && ($v === 'P' || $v === 'A')) $rec[$d][(string)$id] = $v;
            }
        }
        $S['emps'] = $emps;
        $S['rec'] = $rec;
        $changed = true;
        break;

    default: // 'load'
        break;
}

if ($changed) {
    // one safety copy per day, before the first change of that day
    $bk = $dir . '/backup-' . date('Y-m-d') . '.php';
    if ($raw !== '' && !file_exists($bk)) @file_put_contents($bk, $raw);
    foreach ((array)glob($dir . '/backup-*.php') as $old) {
        if (filemtime($old) < time() - 90 * 86400) @unlink($old);
    }
    $S['ts'] = (int)round(microtime(true) * 1000);
    $body = $HDR . json_encode([
        'emps' => $S['emps'],
        'rec' => empty($S['rec']) ? new stdClass() : $S['rec'],
        'ts' => $S['ts'],
    ], JSON_UNESCAPED_UNICODE);
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, $body);
    fflush($fh);
}
flock($fh, LOCK_UN);
fclose($fh);

out(200, ['state' => [
    'emps' => $S['emps'],
    'rec' => empty($S['rec']) ? new stdClass() : $S['rec'],
    'ts' => (int)($S['ts'] ?? 0),
]]);
