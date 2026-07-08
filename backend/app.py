from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

import os

ENCODING_KEY = os.environ.get("PET_TOUR_API_KEY")
BASE_URL = "http://apis.data.go.kr/B551011/KorPetTourService2"


@app.route("/api/pet-tour", methods=["GET"])
def get_pet_tour():
    region = request.args.get("region", "").strip()

    url = (
        f"{BASE_URL}/areaBasedList2"
        f"?serviceKey={ENCODING_KEY}"
        "&numOfRows=100"
        "&pageNo=1"
        "&MobileOS=ETC"
        "&MobileApp=PetTourWeb"
        "&_type=json"
        "&arrange=C"
    )

    res = requests.get(url, timeout=30)
    data = res.json()

    items = (
        data.get("response", {})
        .get("body", {})
        .get("items", {})
        .get("item", [])
    )

    if isinstance(items, dict):
        items = [items]

    results = []

    for item in items:
        title = item.get("title", "")
        addr = item.get("addr1", "")

        if not region or region in addr or region in title:
            results.append({
                "title": title,
                "addr1": addr,
                "addr2": item.get("addr2", ""),
                "tel": item.get("tel", ""),
                "mapx": item.get("mapx", ""),
                "mapy": item.get("mapy", ""),
                "contentid": item.get("contentid", ""),
                "contenttypeid": item.get("contenttypeid", ""),
                "firstimage": item.get("firstimage", ""),
            })

    return jsonify({
        "count": len(results),
        "items": results
    })


@app.route("/api/pet-detail/<content_id>", methods=["GET"])
def get_pet_detail(content_id):
    url = (
        f"{BASE_URL}/detailPetTour2"
        f"?serviceKey={ENCODING_KEY}"
        "&MobileOS=ETC"
        "&MobileApp=PetTourWeb"
        "&_type=json"
        f"&contentId={content_id}"
    )

    res = requests.get(url, timeout=30)
    return jsonify(res.json())


if __name__ == "__main__":
    app.run(debug=True, port=5000)