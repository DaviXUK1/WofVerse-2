
import psutil
import time
import win32gui
import win32process

from datetime import datetime
from database import registrar_sessao


def jogo_esta_rodando(nome_processo):
    """
    Verifica se um processo de jogo está em execução.
    """
    for processo in psutil.process_iter(["name"]):
        try:
            nome = processo.info["name"]

            if nome and nome.lower() == nome_processo.lower():
                return True

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    return False
def encontrar_processo(nome_processo):
    """
    Retorna o processo do jogo quando ele está em execução.
    """
    for processo in psutil.process_iter(["pid", "name"]):
        try:
            nome = processo.info["name"]

            if nome and nome.lower() == nome_processo.lower():
                return processo

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    return None

def monitorar_jogo(jogo_caminho, nome_processo):
    """
    Conta somente o tempo em que o jogo está em primeiro plano.
    Registra uma nova sessão quando o jogo encerra.
    """

    print(f"Aguardando {nome_processo}...")

    processo = None

    while processo is None:
        processo = encontrar_processo(nome_processo)
        time.sleep(1)

    inicio = datetime.now().isoformat(timespec="seconds")
    tempo_contabilizado = 0
    ultimo_registro = time.monotonic()

    print("Jogo detectado! Monitorando tempo em primeiro plano...")

    while processo.is_running():
        agora = time.monotonic()

        try:
            ativo = (
                processo.status() != psutil.STATUS_ZOMBIE
                and jogo_em_primeiro_plano(nome_processo)
            )

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            break

        if ativo:
            tempo_contabilizado += agora - ultimo_registro

        ultimo_registro = agora
        time.sleep(1)

    fim = datetime.now().isoformat(timespec="seconds")

    duracao = int(tempo_contabilizado)

    # Ajustar o horário final para refletir o tempo efetivamente jogado.
    fim_calculado = datetime.fromisoformat(inicio) + __import__("datetime").timedelta(seconds=duracao)

    registrar_sessao(
        jogo_caminho,
        inicio,
        fim_calculado.isoformat(timespec="seconds")
    )

    print(f"Sessão encerrada! Tempo contabilizado: {duracao} segundos.")


def jogo_em_primeiro_plano(nome_processo):
    """
    Verifica se o jogo está na janela ativa do Windows.
    """
    janela = win32gui.GetForegroundWindow()

    if not janela:
        return False

    _, pid = win32process.GetWindowThreadProcessId(janela)

    try:
        processo = psutil.Process(pid)

        return processo.name().lower() == nome_processo.lower()

    except (psutil.NoSuchProcess, psutil.AccessDenied):
        return False
