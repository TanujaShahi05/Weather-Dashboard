from flask import Flask, render_template, request, jsonify
import sqlite3
import requests
from dotenv import load_dotenv
import os


load_dotenv()


app = Flask(__name__)


DATABASE = "weather.db"

API_KEY = os.getenv("OPENWEATHER_API_KEY")


# ==========================
# Create Database
# ==========================

def create_database():

    conn = sqlite3.connect(DATABASE)

    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS history(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            city TEXT NOT NULL,
            search_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()

    conn.close()


create_database()



# ==========================
# Home Page
# ==========================

@app.route("/")
def home():

    return render_template("index.html")



# ==========================
# Weather Data
# ==========================

@app.route("/weather")
def weather():

    city = request.args.get("city")


    if not city:

        return jsonify({
            "message":"Please enter city name"
        }),400



    url = (
        "https://api.openweathermap.org/data/2.5/weather?"
        f"q={city}&appid={API_KEY}&units=metric"
    )



    forecast_url = (

        "https://api.openweathermap.org/data/2.5/forecast?"
        f"q={city}&appid={API_KEY}&units=metric"

    )



    current_response = requests.get(url)


    if current_response.status_code != 200:

        return jsonify({

            "message":"City not found"

        }),404



    current_data = current_response.json()



    forecast_response = requests.get(forecast_url)


    forecast_data = forecast_response.json()



    # Save history

    conn = sqlite3.connect(DATABASE)

    cursor = conn.cursor()


    cursor.execute(
        "INSERT INTO history(city) VALUES(?)",
        (current_data["name"],)
    )


    conn.commit()

    conn.close()



    forecast=[]


    for item in forecast_data["list"][::8]:

        forecast.append({

            "date":
            item["dt_txt"].split(" ")[0],


            "temp":
            round(item["main"]["temp"]),


            "condition":
            item["weather"][0]["main"],


            "icon":
            item["weather"][0]["icon"]

        })



    return jsonify({

        "current":{


            "city":
            current_data["name"],



            "temperature":
            round(current_data["main"]["temp"]),



            "feelsLike":
            round(current_data["main"]["feels_like"]),



            "humidity":
            current_data["main"]["humidity"],



            "wind":
            round(current_data["wind"]["speed"]*3.6),



            "visibility":
            current_data.get("visibility",0)//1000,



            "condition":
            current_data["weather"][0]["main"],



            "icon":
            current_data["weather"][0]["icon"]

        },


        "forecast":forecast

    })





# ==========================
# Location To City
# ==========================

@app.route("/location")
def location():


    lat = request.args.get("lat")

    lon = request.args.get("lon")



    url = (

        "https://api.openweathermap.org/geo/1.0/reverse?"
        f"lat={lat}&lon={lon}&limit=1&appid={API_KEY}"

    )



    response = requests.get(url)



    if response.status_code != 200:

        return jsonify({

            "message":"Location error"

        }),400



    data=response.json()



    return jsonify({

        "city":data[0]["name"]

    })





# ==========================
# History
# ==========================

@app.route("/history")
def history():


    conn=sqlite3.connect(DATABASE)

    cursor=conn.cursor()



    cursor.execute("""

        SELECT city 
        FROM history
        ORDER BY id DESC
        LIMIT 10

    """)



    rows=cursor.fetchall()


    conn.close()



    return jsonify([

        {
            "city":row[0]
        }

        for row in rows

    ])





# ==========================
# Clear History
# ==========================

@app.route("/clear-history",methods=["POST"])
def clear_history():


    conn=sqlite3.connect(DATABASE)

    cursor=conn.cursor()


    cursor.execute(
        "DELETE FROM history"
    )


    conn.commit()

    conn.close()



    return jsonify({

        "message":"History cleared"

    })





# ==========================
# Run Application
# ==========================

if __name__=="__main__":

    app.run(debug=True)