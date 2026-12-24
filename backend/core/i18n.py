"""Backend error-string localization — in-process catalog + weighted Accept-Language resolver."""

from __future__ import annotations

from fastapi import Header

# Supported response languages. `zh-Hans` is the canonical Simplified-Chinese code;
# any `zh` subtag (zh-CN/zh-SG/zh-TW) normalizes to it in `resolve_lang`.
SUPPORTED = ("en", "de", "fr", "es", "it", "pt", "nl", "ru", "pl", "zh-Hans", "ja", "ko")
DEFAULT = "en"

# Catalog of the known static error literals (one code per literal) translated across all
# 12 supported languages. English values match the current route literals exactly so the
# fallback is an identity (D-15: AI-generated translations shipped final).
MESSAGES: dict[str, dict[str, str]] = {
    "server_not_found": {
        "en": "Server not found",
        "de": "Server nicht gefunden",
        "fr": "Serveur introuvable",
        "es": "Servidor no encontrado",
        "it": "Server non trovato",
        "pt": "Servidor não encontrado",
        "nl": "Server niet gevonden",
        "ru": "Сервер не найден",
        "pl": "Nie znaleziono serwera",
        "zh-Hans": "未找到服务器",
        "ja": "サーバーが見つかりません",
        "ko": "서버를 찾을 수 없습니다",
    },
    "power_too_soon": {
        "en": "Too soon after the last power command: wait a few seconds and try again",
        "de": "Zu kurz nach dem letzten Befehl: einige Sekunden warten und erneut versuchen",
        "fr": "Trop tôt après la dernière commande : attendez quelques secondes et réessayez",
        "es": "Demasiado pronto tras la última orden: espera unos segundos y vuelve a intentarlo",
        "it": "Troppo presto dopo l'ultimo comando: aspetta qualche secondo e riprova",
        "pt": "Demasiado cedo após o último comando: aguarde alguns segundos e tente de novo",
        "nl": "Te snel na de vorige opdracht: wacht enkele seconden en probeer het opnieuw",
        "ru": "Слишком рано после предыдущей команды: подождите несколько секунд и повторите",
        "pl": "Za wcześnie po ostatnim poleceniu: poczekaj kilka sekund i spróbuj ponownie",
        "zh-Hans": "距上一条电源命令时间太短：请等待几秒后重试",
        "ja": "前回の電源操作から間もないため、数秒待ってから再試行してください",
        "ko": "직전 전원 명령 후 너무 이릅니다. 몇 초 뒤 다시 시도하세요",
    },
    "credentials_unreadable": {
        "en": "Stored credentials could not be read",
        "de": "Gespeicherte Zugangsdaten konnten nicht gelesen werden",
        "fr": "Impossible de lire les identifiants enregistrés",
        "es": "No se pudieron leer las credenciales almacenadas",
        "it": "Impossibile leggere le credenziali salvate",
        "pt": "Não foi possível ler as credenciais armazenadas",
        "nl": "Opgeslagen inloggegevens konden niet worden gelezen",
        "ru": "Не удалось прочитать сохранённые учётные данные",
        "pl": "Nie można odczytać zapisanych poświadczeń",
        "zh-Hans": "无法读取已保存的凭据",
        "ja": "保存された認証情報を読み取れませんでした",
        "ko": "저장된 자격 증명을 읽을 수 없습니다",
    },
    "ipmitool_missing": {
        "en": "ipmitool is not installed on the machine running IPMIDeck",
        "de": "ipmitool ist auf dem Rechner, auf dem IPMIDeck läuft, nicht installiert",
        "fr": "ipmitool n'est pas installé sur la machine qui exécute IPMIDeck",
        "es": "ipmitool no está instalado en el equipo que ejecuta IPMIDeck",
        "it": "ipmitool non è installato sulla macchina che esegue IPMIDeck",
        "pt": "O ipmitool não está instalado na máquina que executa o IPMIDeck",
        "nl": "ipmitool is niet geïnstalleerd op de machine waarop IPMIDeck draait",
        "ru": "ipmitool не установлен на компьютере, где работает IPMIDeck",
        "pl": "ipmitool nie jest zainstalowany na komputerze, na którym działa IPMIDeck",
        "zh-Hans": "运行 IPMIDeck 的计算机上未安装 ipmitool",
        "ja": "IPMIDeck を実行しているマシンに ipmitool がインストールされていません",
        "ko": "IPMIDeck을 실행하는 컴퓨터에 ipmitool이 설치되어 있지 않습니다",
    },
    "invalid_host": {
        "en": "Invalid host address",
        "de": "Ungültige Hostadresse",
        "fr": "Adresse d'hôte invalide",
        "es": "Dirección de host no válida",
        "it": "Indirizzo host non valido",
        "pt": "Endereço de host inválido",
        "nl": "Ongeldig hostadres",
        "ru": "Недопустимый адрес узла",
        "pl": "Nieprawidłowy adres hosta",
        "zh-Hans": "主机地址无效",
        "ja": "ホストアドレスが無効です",
        "ko": "잘못된 호스트 주소",
    },
    "invalid_curve_values": {
        "en": "Fan curve values must be finite numbers",
        "de": "Werte der Lüfterkurve müssen endliche Zahlen sein",
        "fr": "Les valeurs de la courbe de ventilation doivent être des nombres finis",
        "es": "Los valores de la curva de ventiladores deben ser números finitos",
        "it": "I valori della curva delle ventole devono essere numeri finiti",
        "pt": "Os valores da curva das ventoinhas devem ser números finitos",
        "nl": "Waarden van de ventilatorcurve moeten eindige getallen zijn",
        "ru": "Значения кривой вентиляторов должны быть конечными числами",
        "pl": "Wartości krzywej wentylatorów muszą być liczbami skończonymi",
        "zh-Hans": "风扇曲线的数值必须是有限数字",
        "ja": "ファンカーブの値は有限の数値である必要があります",
        "ko": "팬 곡선 값은 유한한 숫자여야 합니다",
    },
    "profile_not_found": {
        "en": "Profile not found",
        "de": "Profil nicht gefunden",
        "fr": "Profil introuvable",
        "es": "Perfil no encontrado",
        "it": "Profilo non trovato",
        "pt": "Perfil não encontrado",
        "nl": "Profiel niet gevonden",
        "ru": "Профиль не найден",
        "pl": "Nie znaleziono profilu",
        "zh-Hans": "未找到配置文件",
        "ja": "プロファイルが見つかりません",
        "ko": "프로필을 찾을 수 없습니다",
    },
    "no_fields_to_update": {
        "en": "No fields to update",
        "de": "Keine Felder zum Aktualisieren",
        "fr": "Aucun champ à mettre à jour",
        "es": "No hay campos para actualizar",
        "it": "Nessun campo da aggiornare",
        "pt": "Nenhum campo para atualizar",
        "nl": "Geen velden om bij te werken",
        "ru": "Нет полей для обновления",
        "pl": "Brak pól do zaktualizowania",
        "zh-Hans": "没有要更新的字段",
        "ja": "更新するフィールドがありません",
        "ko": "업데이트할 필드가 없습니다",
    },
    "cannot_delete_preset": {
        "en": "Cannot delete preset profiles",
        "de": "Voreingestellte Profile können nicht gelöscht werden",
        "fr": "Impossible de supprimer les profils prédéfinis",
        "es": "No se pueden eliminar los perfiles predefinidos",
        "it": "Impossibile eliminare i profili predefiniti",
        "pt": "Não é possível excluir perfis predefinidos",
        "nl": "Voorinstellingsprofielen kunnen niet worden verwijderd",
        "ru": "Невозможно удалить предустановленные профили",
        "pl": "Nie można usunąć profili wstępnie ustawionych",
        "zh-Hans": "无法删除预设配置文件",
        "ja": "プリセットプロファイルは削除できません",
        "ko": "사전 설정 프로필은 삭제할 수 없습니다",
    },
    "profile_id_required": {
        "en": "profile_id required for fanpilot mode",
        "de": "profile_id für den FanPilot-Modus erforderlich",
        "fr": "profile_id requis pour le mode fanpilot",
        "es": "profile_id requerido para el modo fanpilot",
        "it": "profile_id richiesto per la modalità fanpilot",
        "pt": "profile_id necessário para o modo fanpilot",
        "nl": "profile_id vereist voor fanpilot-modus",
        "ru": "Для режима fanpilot требуется profile_id",
        "pl": "profile_id wymagane dla trybu fanpilot",
        "zh-Hans": "fanpilot 模式需要 profile_id",
        "ja": "fanpilot モードには profile_id が必要です",
        "ko": "fanpilot 모드에는 profile_id가 필요합니다",
    },
    "fan_write_rejected": {
        "en": "Fan command rejected by the BMC",
        "de": "Lüfterbefehl vom BMC abgelehnt",
        "fr": "Commande de ventilateur rejetée par le BMC",
        "es": "Comando de ventilador rechazado por el BMC",
        "it": "Comando ventola rifiutato dal BMC",
        "pt": "Comando de ventilador rejeitado pelo BMC",
        "nl": "Ventilatoropdracht geweigerd door de BMC",
        "ru": "Команда вентилятора отклонена BMC",
        "pl": "Polecenie wentylatora odrzucone przez BMC",
        "zh-Hans": "BMC 拒绝了风扇命令",
        "ja": "ファンコマンドが BMC によって拒否されました",
        "ko": "BMC가 팬 명령을 거부했습니다",
    },
    "fan_groups_unsupported": {
        "en": "This server gives every fan the same speed",
        "de": "Bei diesem Server haben alle Lüfter dieselbe Drehzahl",
        "fr": "Ce serveur donne la même vitesse à tous les ventilateurs",
        "es": "Este servidor da la misma velocidad a todos los ventiladores",
        "it": "Questo server dà la stessa velocità a tutte le ventole",
        "pt": "Este servidor dá a mesma velocidade a todos os ventiladores",
        "nl": "Deze server geeft alle ventilatoren dezelfde snelheid",
        "ru": "Этот сервер задаёт всем вентиляторам одну скорость",
        "pl": "Ten serwer ustawia wszystkim wentylatorom tę samą prędkość",
        "zh-Hans": "此服务器的所有风扇只能使用相同转速",
        "ja": "このサーバーではすべてのファンが同じ速度になります",
        "ko": "이 서버는 모든 팬에 같은 속도를 적용합니다",
    },
    "fan_detection_running": {
        "en": "The fans are being recognised: wait for it to finish, or stop it",
        "de": "Die Lüfter werden gerade erkannt: warten Sie, bis es fertig ist, oder brechen Sie ab",
        "fr": "La reconnaissance des ventilateurs est en cours : attendez la fin ou arrêtez-la",
        "es": "Se están reconociendo los ventiladores: espera a que termine o detenlo",
        "it": "Il riconoscimento delle ventole è in corso: aspetta che finisca o interrompilo",
        "pt": "Os ventiladores estão a ser reconhecidos: aguarde o fim ou interrompa",
        "nl": "De ventilatoren worden herkend: wacht tot het klaar is of stop het",
        "ru": "Идёт распознавание вентиляторов: дождитесь окончания или остановите его",
        "pl": "Trwa rozpoznawanie wentylatorów: poczekaj na koniec albo je zatrzymaj",
        "zh-Hans": "正在识别风扇：请等待完成或停止识别",
        "ja": "ファンを認識しています。完了を待つか、停止してください",
        "ko": "팬을 인식하는 중입니다. 끝날 때까지 기다리거나 중지하세요",
    },
    "fan_groups_invalid": {
        "en": "Every fan must be in exactly one group",
        "de": "Jeder Lüfter muss in genau einer Gruppe sein",
        "fr": "Chaque ventilateur doit être dans un seul groupe",
        "es": "Cada ventilador debe estar en un solo grupo",
        "it": "Ogni ventola deve stare in un solo gruppo",
        "pt": "Cada ventilador deve estar num único grupo",
        "nl": "Elke ventilator moet in precies één groep zitten",
        "ru": "Каждый вентилятор должен входить ровно в одну группу",
        "pl": "Każdy wentylator musi być dokładnie w jednej grupie",
        "zh-Hans": "每个风扇必须且只能属于一个分组",
        "ja": "各ファンは必ず 1 つのグループに入れてください",
        "ko": "모든 팬은 정확히 하나의 그룹에 속해야 합니다",
    },
    "profile_in_use": {
        "en": "This profile is driving a server's fans: choose another one there first",
        "de": "Dieses Profil steuert gerade die Lüfter eines Servers: wählen Sie dort zuerst ein anderes",
        "fr": "Ce profil pilote les ventilateurs d'un serveur : choisissez-en d'abord un autre",
        "es": "Este perfil controla los ventiladores de un servidor: elige antes otro",
        "it": "Questo profilo sta regolando le ventole di un server: prima scegline un altro",
        "pt": "Este perfil controla os ventiladores de um servidor: escolha primeiro outro",
        "nl": "Dit profiel regelt de ventilatoren van een server: kies daar eerst een ander",
        "ru": "Этот профиль управляет вентиляторами сервера: сначала выберите там другой",
        "pl": "Ten profil steruje wentylatorami serwera: najpierw wybierz tam inny",
        "zh-Hans": "此配置文件正在控制某台服务器的风扇：请先为其选择其他配置文件",
        "ja": "このプロファイルはサーバーのファンを制御中です。先に別のものを選んでください",
        "ko": "이 프로필이 서버의 팬을 제어하고 있습니다. 먼저 다른 프로필을 선택하세요",
    },
    "module_not_found": {
        "en": "Module not found",
        "de": "Modul nicht gefunden",
        "fr": "Module introuvable",
        "es": "Módulo no encontrado",
        "it": "Modulo non trovato",
        "pt": "Módulo não encontrado",
        "nl": "Module niet gevonden",
        "ru": "Модуль не найден",
        "pl": "Nie znaleziono modułu",
        "zh-Hans": "未找到模块",
        "ja": "モジュールが見つかりません",
        "ko": "모듈을 찾을 수 없습니다",
    },
    "invalid_credentials": {
        "en": "Invalid credentials",
        "de": "Ungültige Anmeldedaten",
        "fr": "Identifiants invalides",
        "es": "Credenciales no válidas",
        "it": "Credenziali non valide",
        "pt": "Credenciais inválidas",
        "nl": "Ongeldige inloggegevens",
        "ru": "Неверные учётные данные",
        "pl": "Nieprawidłowe dane logowania",
        "zh-Hans": "凭据无效",
        "ja": "資格情報が無効です",
        "ko": "잘못된 자격 증명",
    },
    "user_already_exists": {
        "en": "User already exists",
        "de": "Benutzer existiert bereits",
        "fr": "L'utilisateur existe déjà",
        "es": "El usuario ya existe",
        "it": "L'utente esiste già",
        "pt": "O usuário já existe",
        "nl": "Gebruiker bestaat al",
        "ru": "Пользователь уже существует",
        "pl": "Użytkownik już istnieje",
        "zh-Hans": "用户已存在",
        "ja": "ユーザーはすでに存在します",
        "ko": "사용자가 이미 존재합니다",
    },
    "incorrect_password": {
        "en": "Incorrect password",
        "de": "Falsches Passwort",
        "fr": "Mot de passe incorrect",
        "es": "Contraseña incorrecta",
        "it": "Password errata",
        "pt": "Senha incorreta",
        "nl": "Onjuist wachtwoord",
        "ru": "Неверный пароль",
        "pl": "Nieprawidłowe hasło",
        "zh-Hans": "密码不正确",
        "ja": "パスワードが正しくありません",
        "ko": "비밀번호가 올바르지 않습니다",
    },
    "current_password_required": {
        "en": "Enter the current password",
        "de": "Geben Sie das aktuelle Passwort ein",
        "fr": "Saisissez le mot de passe actuel",
        "es": "Introduzca la contraseña actual",
        "it": "Inserisci la password attuale",
        "pt": "Digite a senha atual",
        "nl": "Voer het huidige wachtwoord in",
        "ru": "Введите текущий пароль",
        "pl": "Wprowadź obecne hasło",
        "zh-Hans": "请输入当前密码",
        "ja": "現在のパスワードを入力してください",
        "ko": "현재 비밀번호를 입력하세요",
    },
    "too_many_attempts": {
        "en": "Too many failed attempts. Try again later.",
        "de": "Zu viele fehlgeschlagene Versuche. Versuchen Sie es später erneut.",
        "fr": "Trop de tentatives échouées. Réessayez plus tard.",
        "es": "Demasiados intentos fallidos. Inténtelo de nuevo más tarde.",
        "it": "Troppi tentativi falliti. Riprova più tardi.",
        "pt": "Muitas tentativas falhadas. Tente novamente mais tarde.",
        "nl": "Te veel mislukte pogingen. Probeer het later opnieuw.",
        "ru": "Слишком много неудачных попыток. Повторите попытку позже.",
        "pl": "Zbyt wiele nieudanych prób. Spróbuj ponownie później.",
        "zh-Hans": "失败尝试次数过多。请稍后再试。",
        "ja": "失敗した試行が多すぎます。後でもう一度お試しください。",
        "ko": "실패한 시도가 너무 많습니다. 나중에 다시 시도하세요.",
    },
    "unsupported_port": {
        "en": "Only IPMI port 623 is supported",
        "de": "Nur der IPMI-Port 623 wird unterstützt",
        "fr": "Seul le port IPMI 623 est pris en charge",
        "es": "Solo se admite el puerto IPMI 623",
        "it": "È supportata solo la porta IPMI 623",
        "pt": "Apenas a porta IPMI 623 é suportada",
        "nl": "Alleen IPMI-poort 623 wordt ondersteund",
        "ru": "Поддерживается только порт IPMI 623",
        "pl": "Obsługiwany jest tylko port IPMI 623",
        "zh-Hans": "仅支持 IPMI 端口 623",
        "ja": "IPMI ポート 623 のみがサポートされています",
        "ko": "IPMI 포트 623만 지원됩니다",
    },
    "credentials_required_for_host_change": {
        "en": "Re-enter the BMC username and password to change the host address",
        "de": "Geben Sie den BMC-Benutzernamen und das Passwort erneut ein, um die Hostadresse zu ändern",
        "fr": "Saisissez à nouveau le nom d'utilisateur et le mot de passe BMC pour changer l'adresse de l'hôte",
        "es": "Vuelva a introducir el usuario y la contraseña del BMC para cambiar la dirección del host",
        "it": "Reinserisci nome utente e password del BMC per cambiare l'indirizzo host",
        "pt": "Introduza novamente o utilizador e a palavra-passe do BMC para alterar o endereço do host",
        "nl": "Voer de BMC-gebruikersnaam en het wachtwoord opnieuw in om het hostadres te wijzigen",
        "ru": "Введите имя пользователя и пароль BMC заново, чтобы изменить адрес узла",
        "pl": "Wprowadź ponownie nazwę użytkownika i hasło BMC, aby zmienić adres hosta",
        "zh-Hans": "请重新输入 BMC 用户名和密码以更改主机地址",
        "ja": "ホストアドレスを変更するには、BMC のユーザー名とパスワードを再入力してください",
        "ko": "호스트 주소를 변경하려면 BMC 사용자 이름과 비밀번호를 다시 입력하세요",
    },
    "use_configure_to_enable": {
        "en": "Use /api/auth/configure to enable authentication",
        "de": "Verwenden Sie /api/auth/configure, um die Authentifizierung zu aktivieren",
        "fr": "Utilisez /api/auth/configure pour activer l'authentification",
        "es": "Use /api/auth/configure para habilitar la autenticación",
        "it": "Usa /api/auth/configure per abilitare l'autenticazione",
        "pt": "Use /api/auth/configure para ativar a autenticação",
        "nl": "Gebruik /api/auth/configure om authenticatie in te schakelen",
        "ru": "Используйте /api/auth/configure для включения аутентификации",
        "pl": "Użyj /api/auth/configure, aby włączyć uwierzytelnianie",
        "zh-Hans": "使用 /api/auth/configure 启用身份验证",
        "ja": "認証を有効にするには /api/auth/configure を使用してください",
        "ko": "인증을 활성화하려면 /api/auth/configure를 사용하세요",
    },
}


def _match(tag: str) -> str | None:
    """Map a single Accept-Language tag to a SUPPORTED code, or None if unsupported.

    Exact matches win; otherwise the primary subtag is used — any `zh` primary
    normalizes to `zh-Hans` (zh-CN/zh-SG/zh-TW all resolve here).
    """
    tag = tag.strip()
    if not tag or tag == "*":
        return None
    if tag in SUPPORTED:
        return tag
    primary = tag.split("-")[0].lower()
    if primary == "zh":
        return "zh-Hans"
    if primary in SUPPORTED:
        return primary
    return None


def resolve_lang(accept_language: str | None) -> str:
    """Resolve a response language from an Accept-Language header (q-weighted).

    Honors `q=` quality values: among all entries that map to a supported language,
    the highest-q match wins (earliest entry breaks ties). Falsy, malformed, or
    fully-unsupported headers fall back to English. No external dependency.
    """
    if not accept_language:
        return DEFAULT

    best_code: str | None = None
    best_q = -1.0
    for entry in accept_language.split(","):
        parts = entry.split(";")
        tag = parts[0].strip()
        q = 1.0
        for param in parts[1:]:
            param = param.strip()
            if param.lower().startswith("q="):
                try:
                    q = float(param[2:])
                except ValueError:
                    # Malformed quality — this entry cannot win.
                    q = 0.0
        code = _match(tag)
        if code is None:
            continue
        # Strict `>` keeps the earliest entry on a q tie (stable tiebreak).
        if q > best_q:
            best_q = q
            best_code = code

    return best_code if best_code is not None else DEFAULT


def t(code: str, lang: str) -> str:
    """Look up a localized message by code, falling back to English then the raw code."""
    entry = MESSAGES.get(code, {})
    return entry.get(lang) or entry.get(DEFAULT) or code


def get_lang(accept_language: str | None = Header(default=None)) -> str:
    """FastAPI dependency: resolve the request's response language from Accept-Language."""
    return resolve_lang(accept_language)
