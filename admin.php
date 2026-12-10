
<?php
declare(strict_types=1);
session_start();

/*
 * B3XD00R Website File Manager
 * Root directory is restricted to this application's directory.
 */

const USERNAME = 'root';
const PASSWORD = 'root';

$root = realpath(__DIR__);
$base = $root . DIRECTORY_SEPARATOR . 'managed_files';

if (!is_dir($base)) {
    mkdir($base, 0750, true);
}

function h(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

function safePath(string $base, string $relative): string|false {
    $relative = str_replace('\\', '/', $relative);
    if (str_contains($relative, "\0")) return false;

    $parts = array_filter(explode('/', $relative), fn($p) =>
        $p !== '' && $p !== '.'
    );

    foreach ($parts as $part) {
        if ($part === '..') return false;
    }

    $path = $base . DIRECTORY_SEPARATOR .
        implode(DIRECTORY_SEPARATOR, $parts);

    $parent = realpath(dirname($path));
    $realBase = realpath($base);

    if ($parent === false || $realBase === false) return false;
    if ($parent !== $realBase &&
        !str_starts_with($parent, $realBase . DIRECTORY_SEPARATOR)) {
        return false;
    }

    if (is_link($path)) return false;

    return $path;
}

if (isset($_POST['login'])) {
    if (
        hash_equals(USERNAME, (string)($_POST['username'] ?? '')) &&
        hash_equals(PASSWORD, (string)($_POST['password'] ?? ''))
    ) {
        session_regenerate_id(true);
        $_SESSION['authenticated'] = true;
        header('Location: ?');
        exit;
    }

    $error = 'Invalid username or password.';
}

if (isset($_GET['logout'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: ?');
    exit;
}

$authenticated = $_SESSION['authenticated'] ?? false;
$message = '';

if ($authenticated && $_SERVER['REQUEST_METHOD'] === 'POST'
    && !isset($_POST['login'])) {

    $token = $_POST['csrf'] ?? '';

    if (!hash_equals($_SESSION['csrf'] ?? '', (string)$token)) {
        http_response_code(403);
        exit('Invalid security token.');
    }

    $action = $_POST['action'] ?? '';
    $relative = (string)($_POST['path'] ?? '');
    $path = safePath($base, $relative);

    if ($path === false) {
        $message = 'Invalid path.';
    } elseif ($action === 'upload' && isset($_FILES['file'])) {
        $file = $_FILES['file'];

        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed = ['txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'zip'];

        if ($file['error'] !== UPLOAD_ERR_OK ||
            !in_array($extension, $allowed, true)) {
            $message = 'Upload rejected.';
        } else {
            $name = bin2hex(random_bytes(16)) . '.' . $extension;
            if (move_uploaded_file($file['tmp_name'], $base . '/' . $name)) {
                $message = 'Upload successful.';
            } else {
                $message = 'Upload failed.';
            }
        }
    } elseif ($action === 'delete' && is_file($path)) {
        $message = unlink($path) ? 'File deleted.' : 'Delete failed.';
    } elseif ($action === 'rename' && file_exists($path)) {
        $newName = basename((string)($_POST['new_name'] ?? ''));
        $destination = safePath($base, dirname($relative) === '.'
            ? $newName
            : dirname($relative) . '/' . $newName);

        if ($destination !== false && !file_exists($destination)
            && rename($path, $destination)) {
            $message = 'Renamed successfully.';
        } else {
            $message = 'Rename failed.';
        }
    }
}

if ($authenticated && empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>B3XD00R | Admin</title>
<style>
*{box-sizing:border-box}
body{background:#080b0a;color:#00ff88;font-family:monospace;margin:0;padding:30px}
.panel{max-width:950px;margin:auto;background:#101513;border:1px solid #00ff88;padding:25px}
h1{letter-spacing:3px}
input,button{background:#080b0a;color:#00ff88;border:1px solid #00ff88;padding:10px;margin:5px}
button{cursor:pointer}
a{color:#00ff88}
table{width:100%;border-collapse:collapse;margin-top:20px}
td,th{border-bottom:1px solid #225c40;padding:12px;text-align:left}
.status{color:#fff}
.login{max-width:400px;margin:80px auto}
</style>
</head>
<body>
<div class="panel <?= empty($authenticated) ? 'login' : '' ?>">

<h1>B3XD00R</h1>
<p>WEBSITE ADMINISTRATION</p>
<hr>

<?php if (!$authenticated): ?>

<h2>Administrator Login</h2>
<?php if (!empty($error)): ?>
<p><?= h($error) ?></p>
<?php endif; ?>

<form method="POST">
<input name="username" placeholder="Username" required>
<br>
<input name="password" type="password" placeholder="Password" required>
<br>
<button name="login" value="1">LOGIN</button>
</form>

<?php else: ?>

<p>Authenticated administrator</p>
<a href="?logout=1">Logout</a>

<hr>
<h2>File Manager</h2>
<p>Managed directory: <?= h($base) ?></p>

<?php if ($message): ?>
<p class="status"><?= h($message) ?></p>
<?php endif; ?>

<h3>Upload File</h3>
<form method="POST" enctype="multipart/form-data">
<input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
<input type="hidden" name="action" value="upload">
<input type="file" name="file" required>
<button>UPLOAD</button>
</form>

<table>
<tr><th>Name</th><th>Type</th><th>Size</th><th>Actions</th></tr>

<?php
$entries = scandir($base) ?: [];

foreach ($entries as $entry):
    if ($entry === '.' || $entry === '..') continue;

    $full = safePath($base, $entry);
    if ($full === false || !file_exists($full)) continue;

    $isDirectory = is_dir($full);
?>
<tr>
<td><?= h($entry) ?></td>
<td><?= $isDirectory ? 'Directory' : 'File' ?></td>
<td><?= $isDirectory ? '-' : number_format(filesize($full)) . ' bytes' ?></td>
<td>
<?php if (!$isDirectory): ?>
<a href="?view=<?= urlencode($entry) ?>">View</a>

<form method="POST" style="display:inline">
<input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
<input type="hidden" name="action" value="delete">
<input type="hidden" name="path" value="<?= h($entry) ?>">
<button onclick="return confirm('Delete this file?')">Delete</button>
</form>
<?php endif; ?>
</td>
</tr>
<?php endforeach; ?>
</table>

<?php
if (isset($_GET['view'])):
    $viewPath = safePath($base, (string)$_GET['view']);
    if ($viewPath !== false && is_file($viewPath)
        && filesize($viewPath) <= 65536):
?>
<hr>
<h3>File Viewer</h3>
<pre><?= h(file_get_contents($viewPath)) ?></pre>
<?php endif; endif; ?>

<?php endif; ?>

<hr>
<p>B3XD00R ADMIN PANEL</p>
</div>
</body>
</html>
