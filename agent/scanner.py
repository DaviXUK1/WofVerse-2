
import os
import winreg


def buscar_steam():
    jogos = []

    try:
        chave = winreg.OpenKey(
            winreg.HKEY_LOCAL_MACHINE,
            r"SOFTWARE\WOW6432Node\Valve\Steam"
        )

        caminho, _ = winreg.QueryValueEx(
            chave, "InstallPath"
        )

        pasta = os.path.join(caminho, "steamapps", "common")

        if os.path.exists(pasta):
            for nome in os.listdir(pasta):
                local = os.path.join(pasta, nome)

                if os.path.isdir(local) and nome.lower() not in [
    "steamworks shared",
    "steamworks sdk"
]:
                    jogos.append({
                        "nome": nome,
                        "plataforma": "Steam",
                        "caminho": local
                    })

    except OSError:
        pass

    return jogos


def buscar_jogos():
    jogos = []

    jogos.extend(buscar_steam())

    return jogos

def buscar_executaveis(caminho):
    executaveis = []

    for raiz, pastas, arquivos in os.walk(caminho):
        # Evita procurar em pastas desnecessárias.
        pastas[:] = [
            pasta for pasta in pastas
            if pasta.lower() not in [
                "redist", "redistributables",
                "easyanticheat", "_commonredist"
            ]
        ]

        for arquivo in arquivos:
            if arquivo.lower().endswith(".exe"):
                executaveis.append(
                    os.path.join(raiz, arquivo)
                )

    return executaveis
