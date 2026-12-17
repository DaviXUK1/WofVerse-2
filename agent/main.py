
import time
import logging
import win32gui
import win32process

from config import AGENT_NAME, VERSION
from database import criar_tabela, salvar_jogo, listar_jogos
from scanner import buscar_jogos


def iniciar_agente():
    print("=" * 40)
    print(f"{AGENT_NAME} v{VERSION}")
    print("WOLFVERSE GAMES AGENT")
    print("Status: ONLINE")
    print("=" * 40)

    # Preparar banco de dados
    criar_tabela()

    print("\nBanco de dados conectado!")

    # Procurar jogos instalados
    print("\nProcurando jogos instalados...")

    jogos = buscar_jogos()

    for jogo in jogos:
        salvar_jogo(jogo)

    print(f"\nJogos encontrados: {len(jogos)}")

    # Mostrar biblioteca
    biblioteca = listar_jogos()

    print("\n--- BIBLIOTECA DE JOGOS ---")

    for jogo in biblioteca:
        print(f"- {jogo[0]} ({jogo[1]})")

    print("\nAgente iniciado com sucesso!")

    while True:
        try:
            time.sleep(5)

        except KeyboardInterrupt:
            print("\nEncerrando o agente...")
            break


if __name__ == "__main__":
    iniciar_agente()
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