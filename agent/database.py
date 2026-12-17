
import sqlite3
import os
from datetime import datetime

CAMINHO_BANCO = os.path.join(
    os.path.dirname(__file__),
    "games.db"
)


def conectar():
    return sqlite3.connect(CAMINHO_BANCO)


def criar_tabela():
    with conectar() as banco:
        # Tabela principal dos jogos
        banco.execute("""
            CREATE TABLE IF NOT EXISTS jogos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                plataforma TEXT NOT NULL,
                caminho TEXT UNIQUE NOT NULL,
                tempo_total INTEGER DEFAULT 0,
                ultima_sessao INTEGER DEFAULT 0
            )
        """)

        # Histórico individual de cada partida
        banco.execute("""
            CREATE TABLE IF NOT EXISTS sessoes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                jogo_caminho TEXT NOT NULL,
                inicio TEXT NOT NULL,
                fim TEXT NOT NULL,
                duracao_segundos INTEGER NOT NULL
            )
        """)


def salvar_jogo(jogo):
    with conectar() as banco:
        banco.execute("""
            INSERT OR IGNORE INTO jogos
            (nome, plataforma, caminho)
            VALUES (?, ?, ?)
        """, (
            jogo["nome"],
            jogo["plataforma"],
            jogo["caminho"]
        ))



def listar_jogos():
    with conectar() as banco:
        cursor = banco.execute("""
            SELECT nome, plataforma, caminho
            FROM jogos
            ORDER BY nome
        """)

        return cursor.fetchall()


def registrar_sessao(jogo_caminho, inicio, fim):
    inicio_data = datetime.fromisoformat(inicio)
    fim_data = datetime.fromisoformat(fim)

    duracao = max(
        0,
        int((fim_data - inicio_data).total_seconds())
    )

    with conectar() as banco:
        jogo = banco.execute("""
            SELECT id FROM jogos
            WHERE caminho = ?
        """, (jogo_caminho,)).fetchone()

        if jogo is None:
            return False

        banco.execute("""
            INSERT INTO sessoes (
                jogo_caminho,
                inicio,
                fim,
                duracao_segundos
            )
            VALUES (?, ?, ?, ?)
        """, (jogo_caminho, inicio, fim, duracao))

        banco.execute("""
            UPDATE jogos
            SET tempo_total = tempo_total + ?,
                ultima_sessao = ?
            WHERE caminho = ?
        """, (duracao, duracao, jogo_caminho))

    return True
def listar_sessoes(jogo_caminho):
    with conectar() as banco:
        cursor = banco.execute("""
            SELECT inicio, fim, duracao_segundos
            FROM sessoes
            WHERE jogo_caminho = ?
            ORDER BY inicio DESC
        """, (jogo_caminho,))

        return cursor.fetchall()