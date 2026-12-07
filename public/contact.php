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
const TO_EMAIL      = 'contact@conseilenergie.pro';
// L'expéditeur doit être une adresse du domaine pour que les e-mails ne finissent pas en spam.
const FROM_EMAIL    = 'contact@conseilenergie.pro';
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
    $dir = rtrim(sys_get_temp_dir(), '/') . '/ce-contact';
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

function sendMail(string $to, string $subject, string $body, string $replyTo = ''): bool
{
    $headers = [
        'From: ' . encodeHeader(FROM_NAME) . ' <' . FROM_EMAIL . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        'X-Mailer: conseilenergie.pro',
    ];
    if ($replyTo !== '') {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    return mail($to, encodeHeader($subject), $body, implode("\r\n", $headers), '-f' . FROM_EMAIL);
}

$fullName = $prenom . ' ' . $nom;
$lines = [
    'Nouvelle demande depuis le site conseilenergie.pro',
    '',
    'Nom : ' . $fullName,
    'E-mail : ' . $email,
    'Téléphone : ' . $telephone,
    'Code postal : ' . $codePostal,
    'Type de projet : ' . $typeProjet,
    'Équipement : ' . $equipement,
    'Échéance : ' . ($echeance !== '' ? $echeance : 'non précisée'),
    '',
    'Message :',
    $message !== '' ? $message : '(aucun message)',
    '',
    '—',
    'Envoyé le ' . date('d/m/Y à H:i') . '. Répondez directement à cet e-mail pour écrire au client.',
];

$sent = sendMail(
    TO_EMAIL,
    'Demande de devis : ' . $equipement . ' · ' . $fullName . ' (' . $codePostal . ')',
    implode("\n", $lines),
    $email
);

if (!$sent) {
    respond(false, 'L’envoi n’a pas fonctionné. Réessayez dans un instant, ou appelez-nous au ' . PHONE . '.', 500);
}

// Accusé de réception au client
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
sendMail($email, 'Nous avons bien reçu votre demande', implode("\n", $ack), TO_EMAIL);

respond(true);
