import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "conciertos.db")

def conectar():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    iniciar_bd(con)
    return con

def iniciar_bd(con):
    cursor = con.cursor()
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS conciertos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        artista TEXT NOT NULL,
        recinto TEXT NOT NULL,
        ciudad TEXT NOT NULL,
        fecha TEXT NOT NULL,
        precio_entrada REAL,
        estado TEXT DEFAULT 'Programado',
        notas TEXT
    );
    ''')
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS concierto_imagenes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        concierto_id INTEGER NOT NULL,
        ruta_imagen TEXT NOT NULL,
        FOREIGN KEY (concierto_id) REFERENCES conciertos(id) ON DELETE CASCADE
    );
    ''')
    con.commit()
