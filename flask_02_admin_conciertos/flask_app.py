import os
import uuid
from flask import Flask, render_template, request, redirect, url_for, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import model.repositorio_conciertos as repositorio

app = Flask(__name__)
CORS(app)

# Asegura que la tabla de reservas exista al arrancar
repositorio.crear_tabla_reservas()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}

def archivo_permitido(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def guardar_imagenes(archivos):
    rutas = []
    for archivo in archivos:
        if archivo and archivo.filename != "" and archivo_permitido(archivo.filename):
            ext = os.path.splitext(secure_filename(archivo.filename))[1].lower()
            nombre_unico = f"{uuid.uuid4().hex}{ext}"
            destino = os.path.join(app.config["UPLOAD_FOLDER"], nombre_unico)
            archivo.save(destino)
            rutas.append(f"/static/uploads/{nombre_unico}")
    return rutas

def borrar_archivo_fisico(ruta_relativa):
    if ruta_relativa and ruta_relativa.startswith("/static/uploads/"):
        ruta_fisica = os.path.join(BASE_DIR, ruta_relativa.lstrip("/").replace("/", os.sep))
        if os.path.exists(ruta_fisica):
            try:
                os.remove(ruta_fisica)
            except OSError:
                pass

# --- RUTAS ADMINISTRACIÓN (Mantiene compatibilidad con tu proyecto) ---

@app.route("/")
def inicio():
    return render_template("index.html")

@app.route("/listar-conciertos")
def listar_conciertos():
    conciertos = repositorio.obtener_conciertos()
    return render_template("listar_conciertos.html", conciertos=conciertos)

@app.route("/listar-reservas")
def listar_reservas():
    reservas = repositorio.obtener_reservas()
    return render_template("listar_reservas.html", reservas=reservas)

@app.route("/nuevo-concierto", methods=["GET", "POST"])
def nuevo_concierto():
    if request.method == "POST":
        archivos = request.files.getlist("imagenes")
        rutas = guardar_imagenes(archivos)
        precio_raw = request.form.get("precio_entrada", "").strip()
        precio = float(precio_raw) if precio_raw else 0.0
        repositorio.crear_concierto(
            artista=request.form["artista"].strip(),
            recinto=request.form["recinto"].strip(),
            ciudad=request.form["ciudad"].strip(),
            fecha=request.form["fecha"].strip(),
            precio_entrada=precio,
            estado=request.form.get("estado", "Programado"),
            notas=request.form.get("notas", "").strip(),
            rutas_imagenes=rutas
        )
        return redirect(url_for("listar_conciertos"))
    return render_template("form_concierto.html", concierto=None)

@app.route("/editar-concierto/<int:id>", methods=["GET", "POST"])
def editar_concierto(id):
    concierto = repositorio.obtener_concierto_por_id(id)
    if not concierto:
        return redirect(url_for("listar_conciertos"))
    if request.method == "POST":
        archivos = request.files.getlist("imagenes")
        nuevas_rutas = guardar_imagenes(archivos)
        precio_raw = request.form.get("precio_entrada", "").strip()
        precio = float(precio_raw) if precio_raw else 0.0
        repositorio.actualizar_concierto(
            concierto_id=id,
            artista=request.form["artista"].strip(),
            recinto=request.form["recinto"].strip(),
            ciudad=request.form["ciudad"].strip(),
            fecha=request.form["fecha"].strip(),
            precio_entrada=precio,
            estado=request.form.get("estado", "Programado"),
            notas=request.form.get("notas", "").strip(),
            nuevas_rutas=nuevas_rutas
        )
        return redirect(url_for("listar_conciertos"))
    return render_template("form_concierto.html", concierto=concierto)

@app.route("/borrar-concierto/<int:id>", methods=["POST"])
def borrar_concierto(id):
    rutas = repositorio.eliminar_concierto(id)
    for r in rutas:
        borrar_archivo_fisico(r)
    return redirect(url_for("listar_conciertos"))

@app.route("/borrar-imagen/<int:concierto_id>/<int:imagen_id>", methods=["POST"])
def borrar_imagen(concierto_id, imagen_id):
    ruta = repositorio.eliminar_imagen(imagen_id)
    borrar_archivo_fisico(ruta)
    return redirect(url_for("editar_concierto", id=concierto_id))

# --- API REST JSON PARA ANGULAR (PARTE PÚBLICA) ---

@app.route("/api/conciertos", methods=["GET"])
def api_listar_conciertos():
    conciertos = repositorio.obtener_conciertos()
    base_url = request.host_url.rstrip("/")
    for c in conciertos:
        for img in c["imagenes"]:
            img["url"] = base_url + img["ruta_imagen"]
    return jsonify(conciertos)

@app.route("/api/conciertos/<int:id>", methods=["GET"])
def api_detalle_concierto(id):
    concierto = repositorio.obtener_concierto_por_id(id)
    if not concierto:
        return jsonify({"error": "Concierto no encontrado"}), 404
    base_url = request.host_url.rstrip("/")
    for img in concierto["imagenes"]:
        img["url"] = base_url + img["ruta_imagen"]
    return jsonify(concierto)

@app.route("/api/reservas", methods=["POST"])
def api_crear_reserva():
    datos = request.get_json() or {}
    try:
        reserva_id = repositorio.guardar_reserva(
            concierto_id=datos["concierto_id"],
            nombre=datos["nombre"].strip(),
            apellidos=datos["apellidos"].strip(),
            dni=datos["dni"].strip(),
            telefono=datos["telefono"].strip(),
            correo=datos["correo"].strip(),
            num_entradas=int(datos["num_entradas"]),
            total=float(datos["total"])
        )
        return jsonify({"mensaje": "Reserva guardada correctamente", "id": reserva_id}), 201
    except KeyError as e:
        return jsonify({"error": f"Falta el campo obligatorio: {e}"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.config["DEBUG"] = True
    app.run(host="0.0.0.0", port=5000)