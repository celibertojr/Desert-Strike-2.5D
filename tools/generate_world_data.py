"""
Baixa ne_110m_land.geojson do Natural Earth e gera src/data/worldLand.js
com os polígonos prontos para uso no MapScreen.js.

Uso:
    python tools/generate_world_data.py
"""

import json
import urllib.request
import pathlib
import sys

URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson"

OUT = pathlib.Path(__file__).parent.parent / "src" / "data" / "worldLand.js"
OUT.parent.mkdir(parents=True, exist_ok=True)

def fetch(url):
    print(f"Baixando {url} ...")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    print(f"  {len(data)//1024} KB recebidos.")
    return json.loads(data)

def extract_rings(geom):
    """Retorna lista de anéis (list of [lon, lat]) a partir de Polygon ou MultiPolygon."""
    rings = []
    if geom["type"] == "Polygon":
        rings.append(geom["coordinates"][0])   # só anel exterior
    elif geom["type"] == "MultiPolygon":
        for poly in geom["coordinates"]:
            rings.append(poly[0])
    return rings

def simplify(ring, tolerance=0.15):
    """Ramer-Douglas-Peucker simplificado para reduzir pontos."""
    if len(ring) <= 2:
        return ring
    # Encontra o ponto mais distante da linha start-end
    start, end = ring[0], ring[-1]
    dx = end[0] - start[0]
    dy = end[1] - start[1]
    dist_line = (dx*dx + dy*dy) ** 0.5 or 1e-9

    max_dist = 0.0
    max_idx  = 0
    for i, pt in enumerate(ring[1:-1], 1):
        # distância do ponto à linha
        d = abs(dy*pt[0] - dx*pt[1] + end[0]*start[1] - end[1]*start[0]) / dist_line
        if d > max_dist:
            max_dist = d
            max_idx  = i

    if max_dist > tolerance:
        left  = simplify(ring[:max_idx+1], tolerance)
        right = simplify(ring[max_idx:],   tolerance)
        return left[:-1] + right
    else:
        return [start, end]

def fmt_ring(ring):
    pts = ",".join(f"[{round(p[0],2)},{round(p[1],2)}]" for p in ring)
    return f"[{pts}]"

def main():
    try:
        geo = fetch(URL)
    except Exception as e:
        print(f"ERRO ao baixar: {e}")
        sys.exit(1)

    all_rings = []
    for feat in geo.get("features", []):
        geom = feat.get("geometry")
        if not geom:
            continue
        for ring in extract_rings(geom):
            # Natural Earth 110m já é simplificado — usar direto
            if len(ring) >= 3:
                all_rings.append(ring)

    print(f"  {len(all_rings)} polígonos extraídos.")

    lines = [
        "// Gerado automaticamente por tools/generate_world_data.py",
        "// Natural Earth 110m land — não editar manualmente",
        "export const WORLD_LAND = [",
    ]
    for ring in all_rings:
        lines.append(f"  {fmt_ring(ring)},")
    lines.append("];")

    OUT.write_text("\n".join(lines), encoding="utf-8")
    size = OUT.stat().st_size
    print(f"  Salvo em {OUT}  ({size//1024} KB, {len(all_rings)} polígonos)")

if __name__ == "__main__":
    main()
