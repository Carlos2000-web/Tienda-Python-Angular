from . import conexion

def obtener_conciertos():
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute("SELECT * FROM conciertos ORDER BY fecha ASC")
    filas = cursor.fetchall()
    conciertos = []
    for fila in filas:
        c = dict(fila)
        cursor.execute(
            "SELECT id, ruta_imagen FROM concierto_imagenes WHERE concierto_id = ? ORDER BY id ASC",
            (c["id"],)
        )
        c["imagenes"] = [dict(img) for img in cursor.fetchall()]
        conciertos.append(c)
    con.close()
    return conciertos

def obtener_concierto_por_id(concierto_id):
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute("SELECT * FROM conciertos WHERE id = ?", (concierto_id,))
    fila = cursor.fetchone()
    if not fila:
        con.close()
        return None
    concierto = dict(fila)
    cursor.execute(
        "SELECT id, ruta_imagen FROM concierto_imagenes WHERE concierto_id = ? ORDER BY id ASC",
        (concierto_id,)
    )
    concierto["imagenes"] = [dict(img) for img in cursor.fetchall()]
    con.close()
    return concierto

def crear_concierto(artista, recinto, ciudad, fecha, precio_entrada, estado, notas, rutas_imagenes):
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute('''
        INSERT INTO conciertos (artista, recinto, ciudad, fecha, precio_entrada, estado, notas)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (artista, recinto, ciudad, fecha, precio_entrada, estado, notas))
    concierto_id = cursor.lastrowid
    for ruta in rutas_imagenes:
        cursor.execute(
            "INSERT INTO concierto_imagenes (concierto_id, ruta_imagen) VALUES (?, ?)",
            (concierto_id, ruta)
        )
    con.commit()
    con.close()
    return concierto_id

def actualizar_concierto(concierto_id, artista, recinto, ciudad, fecha, precio_entrada, estado, notas, nuevas_rutas):
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute('''
        UPDATE conciertos
        SET artista = ?, recinto = ?, ciudad = ?, fecha = ?, precio_entrada = ?, estado = ?, notas = ?
        WHERE id = ?
    ''', (artista, recinto, ciudad, fecha, precio_entrada, estado, notas, concierto_id))
    for ruta in nuevas_rutas:
        cursor.execute(
            "INSERT INTO concierto_imagenes (concierto_id, ruta_imagen) VALUES (?, ?)",
            (concierto_id, ruta)
        )
    con.commit()
    con.close()

def eliminar_imagen(imagen_id):
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute("SELECT ruta_imagen FROM concierto_imagenes WHERE id = ?", (imagen_id,))
    fila = cursor.fetchone()
    ruta = fila["ruta_imagen"] if fila else None
    cursor.execute("DELETE FROM concierto_imagenes WHERE id = ?", (imagen_id,))
    con.commit()
    con.close()
    return ruta

def eliminar_concierto(concierto_id):
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute("SELECT ruta_imagen FROM concierto_imagenes WHERE concierto_id = ?", (concierto_id,))
    rutas = [row["ruta_imagen"] for row in cursor.fetchall()]
    cursor.execute("DELETE FROM concierto_imagenes WHERE concierto_id = ?", (concierto_id,))
    cursor.execute("DELETE FROM conciertos WHERE id = ?", (concierto_id,))
    con.commit()
    con.close()
    return rutas

# --- NUEVAS FUNCIONES PARA EL REGISTRO DE ENTRADAS / RESERVAS ---

def crear_tabla_reservas():
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reservas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            concierto_id INTEGER NOT NULL,
            nombre TEXT NOT NULL,
            apellidos TEXT NOT NULL,
            dni TEXT NOT NULL,
            telefono TEXT NOT NULL,
            correo TEXT NOT NULL,
            num_entradas INTEGER NOT NULL,
            total REAL NOT NULL,
            fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (concierto_id) REFERENCES conciertos (id)
        )
    ''')
    con.commit()
    con.close()

def guardar_reserva(concierto_id, nombre, apellidos, dni, telefono, correo, num_entradas, total):
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute('''
        INSERT INTO reservas (concierto_id, nombre, apellidos, dni, telefono, correo, num_entradas, total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (concierto_id, nombre, apellidos, dni, telefono, correo, num_entradas, total))
    reserva_id = cursor.lastrowid
    con.commit()
    con.close()
    return reserva_id

def obtener_reservas():
    con = conexion.conectar()
    cursor = con.cursor()
    cursor.execute('''
        SELECT r.id, r.concierto_id, c.artista, c.recinto, r.nombre, r.apellidos,
               r.dni, r.telefono, r.correo, r.num_entradas, r.total, r.fecha_compra
        FROM reservas r
        LEFT JOIN conciertos c ON r.concierto_id = c.id
        ORDER BY r.fecha_compra DESC
    ''')
    filas = [dict(fila) for fila in cursor.fetchall()]
    con.close()
    return filas