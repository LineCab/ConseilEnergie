<?php
/**
 * Conseil Énergie — traitement du formulaire de contact.
 *
 * Déposé à la racine du site sur l'hébergement OVH (copié tel quel par `npm run build`).
 * - envoie la demande à contact@conseilenergie.pro (Reply-To = le client) ;
 * - envoie un accusé de réception au client ;
 * - anti-spam : champ piège invisible, délai minimum de remplissage, limite d'envois par adresse IP ;
 * - répond en JSON si la page l'envoie en arrière-plan, sinon redirige vers /merci/.
 *
 * Aucune donnée n'est conservée sur le serveur (hors compteur anti-abus anonymisé, effacé après 1 h).
 */

declare(strict_types=1);

date_default_timezone_set('Europe/Paris');

// ---- Réglages --------------------------------------------------------------
// Les variables d'environnement CONTACT_TO / CONTACT_FROM (Docker) remplacent ces valeurs.
define('TO_EMAIL', getenv('CONTACT_TO') ?: 'contact@conseilenergie.pro');
// L'expéditeur doit être une adresse du domaine pour que les e-mails ne finissent pas en spam.
define('FROM_EMAIL', getenv('CONTACT_FROM') ?: 'contact@conseilenergie.pro');
const FROM_NAME     = 'Conseil Énergie';
const PHONE         = '07 84 16 65 75';
const MIN_SECONDS   = 3;        // remplissage plus rapide = robot
const MAX_SECONDS   = 86400;    // page ouverte depuis plus de 24 h
const RATE_LIMIT    = 5;        // envois maximum…
const RATE_WINDOW   = 3600;     // …par heure et par adresse IP

const TYPES_PROJET = [
    'Installation dans le neuf',
    'Installation en rénovation',
    'Entretien',
    'Dépannage d’une installation existante',
];
const EQUIPEMENTS = [
    'Climatisation réversible',
    'Pompe à chaleur',
    'Ballon thermodynamique',
    'Panneaux photovoltaïques',
    'Panneaux / kits solaires',
    'Borne de recharge',
    'Adoucisseur',
    'VMC',
    'Froid / ventilation pro',
    'Je ne sais pas encore',
];
const ECHEANCES = ['', 'Dès que possible', 'Dans les 3 prochains mois', 'Dans les 6 prochains mois', 'Plus tard, je me renseigne'];

// ---- Réponse ---------------------------------------------------------------
$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, string $error = '', int $status = 200): never
{
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($ok ? 200 : $status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'error' => $error], JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Location: ' . ($ok ? '/merci/' : '/contact/?erreur=1'), true, 303);
    exit;
}

/** Réponse « réussie » donnée aux robots, pour ne pas les renseigner. */
function silentSuccess(): never
{
    respond(true);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Méthode non autorisée.', 405);
}

// ---- Anti-spam -------------------------------------------------------------
if (trim((string) ($_POST['site_web'] ?? '')) !== '') {
    silentSuccess();
}
$t = (int) ($_POST['t'] ?? 0);
$elapsed = time() - $t;
// Sans JavaScript, l'horodatage est vide : on accepte, les autres protections s'appliquent.
if ($t > 0 && ($elapsed < MIN_SECONDS || $elapsed > MAX_SECONDS)) {
    silentSuccess();
}

function rateLimited(): bool
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    // Docker : dossier persistant (volume) ; OVH : dossier temporaire du serveur.
    $base = (string) ($_SERVER['CE_DATA_DIR'] ?? getenv('CE_DATA_DIR') ?: sys_get_temp_dir());
    $dir = rtrim($base, '/') . '/ce-contact';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) {
        return false;
    }
    $file = $dir . '/' . hash('sha256', $ip . '|conseil-energie') . '.json';
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $hits = json_decode((string) @file_get_contents($file), true) ?: [];
        $hits = array_values(array_filter($hits, fn ($h) => is_int($h) && $h > $now - RATE_WINDOW));
    }
    if (count($hits) >= RATE_LIMIT) {
        return true;
    }
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
    // Ménage des anciens compteurs
    foreach (glob($dir . '/*.json') ?: [] as $f) {
        if (@filemtime($f) < $now - RATE_WINDOW) {
            @unlink($f);
        }
    }
    return false;
}

// ---- Lecture et validation -------------------------------------------------
function field(string $name, int $max = 200): string
{
    $v = (string) ($_POST[$name] ?? '');
    $v = str_replace(["\r", "\n", "\0"], ' ', $v);
    $v = trim(preg_replace('/\s+/u', ' ', $v) ?? '');
    return mb_substr($v, 0, $max);
}

$nom        = field('nom', 80);
$prenom     = field('prenom', 80);
$email      = field('email', 160);
$telephone  = field('telephone', 30);
$typeProjet = field('type_projet', 80);
$equipement = field('equipement', 80);
$codePostal = field('code_postal', 5);
$echeance   = field('echeance', 80);
$message    = trim(mb_substr(str_replace("\0", '', (string) ($_POST['message'] ?? '')), 0, 4000));
$consent    = ($_POST['consentement'] ?? '') === '1';

$errors = [];
if ($nom === '' || $prenom === '') $errors[] = 'Indiquez votre nom et votre prénom.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Votre adresse e-mail semble incorrecte.';
if (strlen(preg_replace('/\D/', '', $telephone) ?? '') < 10) $errors[] = 'Votre numéro de téléphone semble incorrect.';
if (!in_array($typeProjet, TYPES_PROJET, true)) $errors[] = 'Choisissez le type de projet.';
if (!in_array($equipement, EQUIPEMENTS, true)) $errors[] = 'Choisissez l’équipement concerné.';
if (!preg_match('/^\d{5}$/', $codePostal)) $errors[] = 'Le code postal doit compter 5 chiffres.';
if (!in_array($echeance, ECHEANCES, true)) $echeance = '';
if (!$consent) $errors[] = 'Merci d’accepter d’être recontacté au sujet de votre demande.';
// Trop de liens dans le message : très probablement du spam
if (preg_match_all('#https?://#i', $message) > 2) silentSuccess();

if ($errors) {
    respond(false, implode(' ', $errors), 422);
}
if (rateLimited()) {
    respond(false, 'Vous avez déjà envoyé plusieurs demandes. Appelez-nous au ' . PHONE . ' si c’est urgent.', 429);
}

// ---- Envoi -----------------------------------------------------------------
function encodeHeader(string $s): string
{
    return '=?UTF-8?B?' . base64_encode($s) . '?=';
}

function sendMail(string $to, string $subject, string $body, string $replyTo = '', string $html = ''): bool
{
    $headers = [
        'From: ' . encodeHeader(FROM_NAME) . ' <' . FROM_EMAIL . '>',
        'MIME-Version: 1.0',
        'X-Mailer: conseilenergie.pro',
    ];
    if ($replyTo !== '') {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    // Texte seul, ou texte + HTML (les messageries choisissent la version qu'elles savent afficher).
    // Base64 : aucune ligne trop longue pour SMTP, quels que soient les accents ou la longueur du message.
    $b64 = fn (string $t): string => rtrim(chunk_split(base64_encode($t), 76, "\r\n"));
    if ($html === '') {
        $headers[] = 'Content-Type: text/plain; charset=UTF-8';
        $headers[] = 'Content-Transfer-Encoding: base64';
        $body = $b64($body);
    } else {
        $boundary = 'ce-' . bin2hex(random_bytes(12));
        $headers[] = 'Content-Type: multipart/alternative; boundary="' . $boundary . '"';
        $body = implode("\r\n", [
            'This is a multi-part message in MIME format.',
            '',
            '--' . $boundary,
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            '',
            $b64($body),
            '--' . $boundary,
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            '',
            $b64($html),
            '--' . $boundary . '--',
            '',
        ]);
    }
    // Docker : envoi par un serveur SMTP (variables SMTP_*). OVH : fonction mail() de l'hébergement.
    if ((string) getenv('SMTP_HOST') !== '') {
        $error = '';
        $ok = smtpSend($to, encodeHeader($subject), $body, $headers, $error);
        mailLog($ok ? 'envoyé' : 'ÉCHEC ' . ($error !== '' ? $error : 'raison inconnue'), $to);
        return $ok;
    }
    return mail($to, encodeHeader($subject), $body, implode("\r\n", $headers), '-f' . FROM_EMAIL);
}

/** Journal des envois (sans le contenu des messages), dans le volume de logs Docker. */
function mailLog(string $status, string $to): void
{
    $dir = (string) getenv('CE_LOG_DIR');
    if ($dir === '' || !is_dir($dir)) {
        return;
    }
    $domain = substr((string) strrchr($to, '@'), 1);
    @file_put_contents(
        rtrim($dir, '/') . '/mail.log',
        date('Y-m-d H:i:s') . ' ' . $status . ' → *@' . $domain . "\n",
        FILE_APPEND | LOCK_EX
    );
}

/**
 * Client SMTP minimal : STARTTLS (587), TLS direct (465) ou sans chiffrement, authentification LOGIN.
 * @param string[] $headers
 */
function smtpSend(string $to, string $subject, string $body, array $headers, ?string &$error = null): bool
{
    $host     = (string) getenv('SMTP_HOST');
    $security = strtolower(trim((string) getenv('SMTP_SECURITY')));
    $port     = (int) getenv('SMTP_PORT');
    // « ssl », « tls », « smtps » : TLS dès la connexion (port 465). « starttls » : port 587. « none » : sans chiffrement.
    if (in_array($security, ['ssl', 'tls', 'smtps', 'implicit'], true)) {
        $security = 'tls';
    } elseif (!in_array($security, ['starttls', 'none'], true)) {
        $security = $port === 465 ? 'tls' : ($port === 25 ? 'none' : 'starttls');
    }
    if ($port === 0) {
        $port = $security === 'tls' ? 465 : ($security === 'none' ? 25 : 587);
    }
    $user     = (string) getenv('SMTP_USER');
    $pass     = (string) getenv('SMTP_PASSWORD');
    $error    = '';

    $remote = ($security === 'tls' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host]]);
    $fp = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) {
        $detail = trim($errstr) !== '' ? "$errno $errstr" : (string) (error_get_last()['message'] ?? 'raison inconnue');
        $error = "connexion impossible à $remote ($detail)";
        return false;
    }
    stream_set_timeout($fp, 20);

    $read = function () use ($fp): array {
        $data = '';
        while (($line = fgets($fp, 1024)) !== false) {
            $data .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        if ($data === '') {
            $meta = stream_get_meta_data($fp);
            $data = !empty($meta['timed_out']) ? '(pas de réponse du serveur, délai dépassé)' : '(connexion fermée par le serveur)';
        }
        return [(int) substr($data, 0, 3), $data];
    };
    $cmd = function (string $line, array $expect, ?string $label = null) use ($fp, $read, &$error): bool {
        if (@fwrite($fp, $line . "\r\n") === false) {
            $error = ($label ?? strtok($line, ' ')) . ' → écriture impossible (connexion coupée)';
            return false;
        }
        [$code, $data] = $read();
        if (!in_array($code, $expect, true)) {
            // Jamais d'identifiant, de mot de passe ni de contenu de message dans le journal
            $shown = $label ?? (strlen($line) > 60 ? strtok($line, ' ') . ' …' : $line);
            $error = trim("$shown → $data");
            return false;
        }
        return true;
    };

    $ehlo = 'EHLO ' . substr((string) strrchr(FROM_EMAIL, '@'), 1);
    [$code, $greeting] = $read();
    if ($code !== 220) {
        $error = "accueil du serveur ($remote, sécurité $security) → " . trim($greeting);
        $ok = false;
    } else {
        $ok = $cmd($ehlo, [250]);
    }
    if ($ok && $security === 'starttls') {
        $ok = $cmd('STARTTLS', [220]);
        if ($ok && !@stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) {
            $error = 'STARTTLS → échec de la négociation TLS';
            $ok = false;
        }
        $ok = $ok && $cmd($ehlo, [250]);
    }
    if ($ok && $user !== '') {
        $ok = $cmd('AUTH LOGIN', [334]) && $cmd(base64_encode($user), [334], 'identifiant SMTP')
            && $cmd(base64_encode($pass), [235], 'mot de passe SMTP');
    }
    if ($ok) {
        $message = array_merge($headers, [
            'To: ' . $to,
            'Subject: ' . $subject,
            'Date: ' . date('r'),
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . substr(strrchr(FROM_EMAIL, '@'), 1) . '>',
        ]);
        $data = implode("\r\n", $message) . "\r\n\r\n"
            . preg_replace('/^\./m', '..', preg_replace('/\r\n|\r|\n/', "\r\n", $body));
        $ok = $cmd('MAIL FROM:<' . FROM_EMAIL . '>', [250])
            && $cmd('RCPT TO:<' . $to . '>', [250, 251], 'RCPT TO')
            && $cmd('DATA', [354])
            && $cmd($data . "\r\n.", [250], 'contenu du message');
    }
    @fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return $ok;
}

$fullName = $prenom . ' ' . $nom;
$echeanceTxt = $echeance !== '' ? $echeance : 'Non précisée';
$telHref = 'tel:' . preg_replace('/[^0-9+]/', '', $telephone);

// ---- Modèles d'e-mails ------------------------------------------------------
function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

/** Cadre commun : en-tête au logo texte, carte blanche, pied de page. Styles en ligne pour les messageries. */
function mailLayout(string $preheader, string $content): string
{
    $font = "font-family:Poppins,'Segoe UI',Helvetica,Arial,sans-serif;";
    return '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<meta name="color-scheme" content="light"><title>Conseil Énergie</title></head>'
        . '<body style="margin:0;padding:0;background:#F5F4EF;">'
        . '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">' . h($preheader) . '</div>'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F4EF;"><tr><td align="center" style="padding:32px 16px;">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">'
        // En-tête
        . '<tr><td style="padding:0 8px 20px;' . $font . '">'
        . '<table role="presentation" cellpadding="0" cellspacing="0"><tr>'
        . '<td style="width:34px;height:34px;border:5px solid #5CB650;border-radius:50%;"></td>'
        . '<td style="padding-left:12px;' . $font . 'font-size:15px;line-height:16px;font-weight:700;letter-spacing:.5px;color:#373737;">CONSEIL<br><span style="color:#5CB650;">ÉNERGIE</span></td>'
        . '</tr></table></td></tr>'
        // Carte
        . '<tr><td style="background:#FFFFFF;border-radius:20px;padding:36px 32px;' . $font . 'color:#242424;font-size:15px;line-height:24px;">'
        . $content
        . '</td></tr>'
        // Pied
        . '<tr><td style="padding:24px 8px 0;' . $font . 'font-size:12px;line-height:19px;color:#6b6b66;">'
        . 'Conseil Énergie · Climatisation, pompes à chaleur, eau chaude et solaire<br>'
        . 'Montech · Montauban · Toulouse · <a href="tel:+33784166575" style="color:#357A2D;text-decoration:none;">' . h(PHONE) . '</a> · '
        . '<a href="https://conseilenergie.pro" style="color:#357A2D;text-decoration:none;">conseilenergie.pro</a>'
        . '</td></tr>'
        . '</table></td></tr></table></body></html>';
}

/** Bouton « pilule » compatible messageries (table + lien). */
function mailButton(string $href, string $label, bool $primary = true): string
{
    $bg = $primary ? '#5CB650' : '#FFFFFF';
    $border = $primary ? '#5CB650' : '#D5D3CA';
    return '<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;margin:0 8px 8px 0;"><tr>'
        . '<td style="background:' . $bg . ';border:1px solid ' . $border . ';border-radius:999px;">'
        . '<a href="' . h($href) . '" style="display:inline-block;padding:12px 22px;font-family:Poppins,\'Segoe UI\',Helvetica,Arial,sans-serif;font-size:14px;font-weight:600;color:#242424;text-decoration:none;">'
        . h($label) . '</a></td></tr></table>';
}

/** Tableau libellé / valeur. @param array<string,string> $rows (valeurs déjà échappées) */
function mailRows(array $rows): string
{
    $out = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">';
    foreach ($rows as $label => $value) {
        $out .= '<tr><td style="padding:10px 0;border-bottom:1px solid #EDEBE4;width:38%;vertical-align:top;font-size:13px;color:#6b6b66;">' . h($label) . '</td>'
            . '<td style="padding:10px 0;border-bottom:1px solid #EDEBE4;vertical-align:top;font-size:14px;font-weight:600;color:#242424;">' . $value . '</td></tr>';
    }
    return $out . '</table>';
}

// ---- Demande envoyée à l'entreprise ------------------------------------------
$lines = [
    'Nouvelle demande depuis le site conseilenergie.pro',
    '',
    'Nom : ' . $fullName,
    'E-mail : ' . $email,
    'Téléphone : ' . $telephone,
    'Code postal : ' . $codePostal,
    'Type de projet : ' . $typeProjet,
    'Équipement : ' . $equipement,
    'Échéance : ' . $echeanceTxt,
    '',
    'Message :',
    $message !== '' ? $message : '(aucun message)',
    '',
    '—',
    'Envoyé le ' . date('d/m/Y à H:i') . '. Répondez directement à cet e-mail pour écrire au client.',
];
$link = 'color:#357A2D;text-decoration:none;';
$htmlDemande = mailLayout(
    $fullName . ' · ' . $equipement . ' · ' . $codePostal,
    '<p style="margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#357A2D;">Nouvelle demande de devis</p>'
    . '<h1 style="margin:0 0 4px;font-size:24px;line-height:32px;font-weight:700;color:#242424;">' . h($fullName) . '</h1>'
    . '<p style="margin:0 0 24px;color:#6b6b66;">' . h($equipement) . ' · ' . h($typeProjet) . '</p>'
    . mailButton($telHref, 'Appeler ' . $prenom) . mailButton('mailto:' . $email, 'Répondre par e-mail', false)
    . '<div style="height:20px;"></div>'
    . mailRows([
        'Téléphone'      => '<a href="' . h($telHref) . '" style="' . $link . '">' . h($telephone) . '</a>',
        'E-mail'         => '<a href="mailto:' . h($email) . '" style="' . $link . '">' . h($email) . '</a>',
        'Code postal'    => h($codePostal),
        'Type de projet' => h($typeProjet),
        'Équipement'     => h($equipement),
        'Échéance'       => h($echeanceTxt),
    ])
    . '<p style="margin:24px 0 8px;font-size:13px;color:#6b6b66;">Message</p>'
    . '<div style="background:#F5F4EF;border-radius:14px;padding:16px 18px;font-size:14px;line-height:22px;color:#242424;">'
    . ($message !== '' ? nl2br(h($message)) : '<span style="color:#8a8a84;">Aucun message</span>')
    . '</div>'
    . '<p style="margin:24px 0 0;font-size:12px;color:#8a8a84;">Reçue le ' . date('d/m/Y à H:i') . ' depuis le formulaire du site. Répondre à cet e-mail écrit directement au client.</p>'
);

$sent = sendMail(
    TO_EMAIL,
    'Demande de devis : ' . $equipement . ' · ' . $fullName . ' (' . $codePostal . ')',
    implode("\n", $lines),
    $email,
    $htmlDemande
);

if (!$sent) {
    respond(false, 'L’envoi n’a pas fonctionné. Réessayez dans un instant, ou appelez-nous au ' . PHONE . '.', 500);
}

// ---- Accusé de réception au client -------------------------------------------
$ack = [
    'Bonjour ' . $prenom . ',',
    '',
    'Merci pour votre demande. Nous l’avons bien reçue et nous vous recontactons rapidement,',
    'du lundi au vendredi entre 8h et 18h.',
    '',
    'Récapitulatif :',
    '- Type de projet : ' . $typeProjet,
    '- Équipement : ' . $equipement,
    '- Code postal : ' . $codePostal,
    '',
    'Besoin urgent ? Appelez-nous au ' . PHONE . '.',
    '',
    'À bientôt,',
    'David et Mikhail',
    'Conseil Énergie · Montech',
    'https://conseilenergie.pro',
];
$htmlAck = mailLayout(
    'Nous avons bien reçu votre demande et vous recontactons rapidement.',
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr>'
    . '<td style="width:44px;height:44px;border-radius:50%;background:#5CB650;text-align:center;font-size:22px;font-weight:700;color:#242424;">✓</td></tr></table>'
    . '<h1 style="margin:0 0 12px;font-size:24px;line-height:32px;font-weight:700;color:#242424;">Merci ' . h($prenom) . ', votre demande est bien arrivée.</h1>'
    . '<p style="margin:0 0 24px;color:#373737;">Nous l’étudions et nous vous recontactons rapidement, du lundi au vendredi entre 8h et 18h. Le devis est gratuit et sans engagement.</p>'
    . '<p style="margin:0 0 4px;font-size:13px;color:#6b6b66;">Votre demande</p>'
    . mailRows([
        'Type de projet' => h($typeProjet),
        'Équipement'     => h($equipement),
        'Code postal'    => h($codePostal),
        'Échéance'       => h($echeanceTxt),
    ])
    . '<div style="margin:28px 0 0;padding:20px 22px;border-radius:16px;background:#373737;color:#C9C9C2;">'
    . '<p style="margin:0 0 4px;font-size:13px;">Besoin urgent ?</p>'
    . '<a href="tel:+33784166575" style="font-size:22px;font-weight:700;color:#FFFFFF;text-decoration:none;">' . h(PHONE) . '</a>'
    . '</div>'
    . '<p style="margin:28px 0 0;">À bientôt,<br><strong>David et Mikhail</strong><br><span style="color:#6b6b66;">Conseil Énergie, Montech</span></p>'
);
sendMail($email, 'Nous avons bien reçu votre demande', implode("\n", $ack), TO_EMAIL, $htmlAck);

respond(true);
