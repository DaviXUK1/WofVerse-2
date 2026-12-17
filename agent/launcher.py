
import subprocess
import os
import time
import psutil
import win32gui
import win32process


def abrir_jogo_steam(app_id):
    """Solicita à Steam que abra um jogo."""

    comando = f"steam://run/{app_id}"

    try:
        os.startfile(comando)
        return {
            "sucesso": True,
            "mensagem": "Solicitação enviada à Steam."
        }

    except Exception as erro:
        return {
            "sucesso": False,
            "mensagem": str(erro)
        }
    
def jogo_tem_janela_visivel(nome_processo):
    """Verifica se o jogo possui uma janela visível."""

    janelas = []

    def verificar_janela(hwnd, resultado):
        if not win32gui.IsWindowVisible(hwnd):
            return

        if not win32gui.GetWindowText(hwnd).strip():
            return

        _, pid = win32process.GetWindowThreadProcessId(hwnd)

        try:
            processo = psutil.Process(pid)

            if processo.name().lower() == nome_processo.lower():
                resultado.append(hwnd)

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            pass

    win32gui.EnumWindows(verificar_janela, janelas)

    return len(janelas) > 0

def aguardar_janela_jogo(nome_processo):
    """Aguarda até o jogo apresentar uma janela visível."""

    print(f"Aguardando abertura de {nome_processo}...")

    while True:
        if jogo_tem_janela_visivel(nome_processo):
            print("Jogo aberto e janela detectada!")
            return True

        time.sleep(1)

def iniciar_jogo_steam(app_id, nome_processo, timeout=120):
    """Abre um jogo e aguarda sua janela aparecer."""

    resultado = abrir_jogo_steam(app_id)

    if not resultado["sucesso"]:
        return resultado

    print(resultado["mensagem"])
    print("Aguardando o jogo...")

    inicio = time.time()

    while time.time() - inicio < timeout:
        if jogo_tem_janela_visivel(nome_processo):
            return {
                "sucesso": True,
                "mensagem": "Jogo iniciado e janela detectada!"
            }

        time.sleep(1)

    return {
        "sucesso": False,
        "mensagem": "O jogo não apresentou uma janela visível em 120 segundos."
    }
