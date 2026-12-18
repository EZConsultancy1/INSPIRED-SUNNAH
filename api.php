<?php
// Taught to Teach: live-room endpoint for ordinary PHP hosting (PHP 7.0 or later).
// Upload this file next to index.html. Rooms are kept as small JSON files in a temporary folder.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$MEMBER_TTL = 30;        // seconds before a silent phone counts as offline
$ROOM_TTL   = 3 * 3600;  // empty rooms are deleted after 3 hours
$MAX_MEMBERS = 300;

function out($code, $data) { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['error' => 'POST only']);
$room = isset($_GET['room']) ? $_GET['room'] : '';
if (!preg_match('/^[a-z0-9_.-]{1,48}$/', $room)) out(400, ['error' => 'bad room']);
$raw = file_get_contents('php://input', false, null, 0, 12 * 1024);
$d = json_decode($raw ? $raw : '{}', true);
if (!is_array($d)) out(400, ['error' => 'bad json']);
$key = isset($d['key']) ? substr((string)$d['key'], 0, 40) : '';
if (!preg_match('/^[A-Za-z0-9_-]{1,40}$/', $key)) out(400, ['error' => 'bad key']);
$meta = (isset($d['meta']) && is_array($d['meta'])) ? $d['meta'] : null;

$dir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'taught-to-teach-rooms';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$path = $dir . DIRECTORY_SEPARATOR . $room . '.json';

$fh = fopen($path, 'c+');
if (!$fh) out(500, ['error' => 'storage']);
flock($fh, LOCK_EX);
$json = stream_get_contents($fh);
$members = $json ? json_decode($json, true) : [];
if (!is_array($members)) $members = [];
$now = time();
foreach ($members as $k => $m) if ($now - $m['t'] > $MEMBER_TTL) unset($members[$k]);
if (!isset($members[$key]) && count($members) >= $MAX_MEMBERS) { flock($fh, LOCK_UN); fclose($fh); out(429, ['error' => 'room full']); }
$prev = isset($members[$key]) ? $members[$key]['meta'] : null;
$members[$key] = ['meta' => $meta !== null ? $meta : $prev, 't' => $now];
ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($members, JSON_UNESCAPED_UNICODE)); fflush($fh);
flock($fh, LOCK_UN); fclose($fh);

$me = $members[$key]['meta'];
$asHost = is_array($me) && isset($me['role']) && $me['role'] === 'h';
$list = [];
foreach ($members as $k => $m) {
  $mm = $m['meta'];
  if (!is_array($mm)) continue;
  if ($asHost || (isset($mm['role']) && $mm['role'] === 'h')) $list[] = ['key' => $k, 'meta' => $mm];
  else $list[] = ['key' => $k, 'meta' => ['role' => isset($mm['role']) ? $mm['role'] : '', 'pid' => isset($mm['pid']) ? $mm['pid'] : '', 'team' => isset($mm['team']) ? $mm['team'] : '']];
}

// tidy old rooms now and then
if (mt_rand(1, 50) === 1) foreach (glob($dir . DIRECTORY_SEPARATOR . '*.json') as $f) if ($now - filemtime($f) > $ROOM_TTL) @unlink($f);

out(200, ['members' => $list, 'now' => $now * 1000]);
